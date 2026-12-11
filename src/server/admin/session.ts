import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_SESSION_COOKIE = "thq_admin";
/** The cookie is only sent to /admin pages and routes. */
export const ADMIN_COOKIE_PATH = "/admin";
export const ADMIN_LOGIN_PATH = "/admin/login";
export const ADMIN_SESSION_TTL_MS = 12 * 60 * 60 * 1000;

// The context string keeps this MAC from being valid for anything else keyed with the same secret.
const mac = (secret: string, expiresAt: number) =>
  createHmac("sha256", secret).update(`admin-session:${expiresAt}`).digest("base64url");

/** A session token: `<expiry ms>.<HMAC-SHA256 of the expiry>`. Holds no user data. */
export function signSession(secret: string, now = Date.now()): string {
  const expiresAt = now + ADMIN_SESSION_TTL_MS;
  return `${expiresAt}.${mac(secret, expiresAt)}`;
}

/** True only for an untampered, unexpired token signed with `secret`. */
export function verifySession(token: string | undefined, secret: string, now = Date.now()): boolean {
  if (!token) return false;
  const match = /^(\d{1,15})\.([\w-]{43})$/.exec(token);
  if (!match) return false;
  const expiresAt = Number(match[1]);
  // A token that claims to outlive the TTL was not issued by signSession.
  if (expiresAt <= now || expiresAt > now + ADMIN_SESSION_TTL_MS) return false;
  const sent = Buffer.from(match[2]!);
  const expected = Buffer.from(mac(secret, expiresAt));
  return sent.length === expected.length && timingSafeEqual(sent, expected);
}

type CookieOptions = {
  httpOnly: true;
  secure: boolean;
  sameSite: "strict";
  path: string;
  maxAge: number;
};

export function sessionCookieOptions(maxAgeSeconds = ADMIN_SESSION_TTL_MS / 1000): CookieOptions {
  return {
    httpOnly: true,
    // Browsers drop Secure cookies on plain http, so only require it in production.
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: ADMIN_COOKIE_PATH,
    maxAge: maxAgeSeconds,
  };
}
