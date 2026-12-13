import "server-only";
import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { SITE_URL } from "@/shared/config/site";
import { isLiveProduction, serverEnv } from "@/server/env";
import { createRateLimiter } from "@/server/http/rate-limit";

const MAX_BODY_BYTES = 16_000;

// Five lead POSTs per route and client IP per minute.
const leadLimiter = createRateLimiter({ windowMs: 60_000, max: 5 });

function getAllowedOrigins(): Set<string> {
  const { ALLOWED_ORIGINS } = serverEnv();
  const extra = (ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((o) => o.trim().replace(/\/+$/, ""))
    .filter(Boolean);
  const origins = new Set([new URL(SITE_URL).origin, ...extra]);
  if (process.env.NODE_ENV !== "production") origins.add("http://localhost:3000");
  return origins;
}

function hasValidOriginSecret(req: Request): boolean {
  const secret = serverEnv().CF_ORIGIN_SECRET;
  // Optional on dev / the temp domain; without it on the live site cf-connecting-ip can be spoofed.
  if (!secret) return !isLiveProduction();
  const sent = Buffer.from(req.headers.get("x-origin-secret") ?? "");
  const expected = Buffer.from(secret);
  return sent.length === expected.length && timingSafeEqual(sent, expected);
}

export function resetRateLimitForTests(): void {
  leadLimiter.reset();
}

export function rateLimitSizeForTests(): number {
  return leadLimiter.size();
}

// The app sits behind Cloudflare, which sets cf-connecting-ip itself. Other
// forwarding headers are client-controlled and would let anyone dodge the limit.
export function getClientIp(req: Request): string {
  return req.headers.get("cf-connecting-ip")?.trim() || "unknown";
}

export function isRateLimited(key: string): boolean {
  return leadLimiter.hit(key);
}

export function isAllowedOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false; // browsers always send Origin on a POST fetch
  return getAllowedOrigins().has(origin);
}

export function rejectResponse(status: number, error: string) {
  return NextResponse.json({ error }, { status });
}

export type BodyTextResult = { ok: true; text: string } | { ok: false; status: 413 };

/** Reads the body as text, enforcing the size cap on bytes actually received, not the header. */
export async function readBodyText(req: Request, maxBytes = MAX_BODY_BYTES): Promise<BodyTextResult> {
  const declared = Number(req.headers.get("content-length"));
  if (declared > maxBytes) return { ok: false, status: 413 };

  const chunks: Uint8Array[] = [];
  let total = 0;
  if (req.body) {
    const reader = req.body.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel().catch(() => {});
        return { ok: false, status: 413 };
      }
      chunks.push(value);
    }
  }

  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return { ok: true, text: new TextDecoder().decode(bytes) };
}

export type JsonBodyResult = { ok: true; body: unknown } | { ok: false; status: 400 | 413 };

/** Reads the body as JSON, enforcing the size cap on bytes actually received, not the header. */
export async function readJsonBody(
  req: Request,
  maxBytes = MAX_BODY_BYTES,
): Promise<JsonBodyResult> {
  const read = await readBodyText(req, maxBytes);
  if (!read.ok) return read;
  try {
    return { ok: true, body: JSON.parse(read.text) };
  } catch {
    return { ok: false, status: 400 };
  }
}

/**
 * CSRF and direct-to-origin checks for any state-changing POST: the Cloudflare origin
 * secret (when configured) and an allowed `Origin`. Returns a 403 or null to continue.
 */
export function guardOrigin(req: Request): Response | null {
  if (!hasValidOriginSecret(req)) return rejectResponse(403, "Forbidden");
  if (!isAllowedOrigin(req)) return rejectResponse(403, "Forbidden");
  return null;
}

/**
 * Runs the shared abuse checks (origin secret, origin, rate limit) for a POST lead-form
 * route. Returns a Response to short-circuit with, or null to continue.
 */
export function guardLeadRoute(req: Request): Response | null {
  const forbidden = guardOrigin(req);
  if (forbidden) return forbidden;
  const ip = getClientIp(req);
  if (isRateLimited(`${new URL(req.url).pathname}:${ip}`)) {
    return rejectResponse(429, "Too many requests, try again in a minute");
  }
  return null;
}

/** True if `value` is a non-empty honeypot field a bot filled in. */
export function isHoneypotTripped(body: Record<string, unknown> | null): boolean {
  const v = body?.["website"];
  return typeof v === "string" && v.trim().length > 0;
}
