import "server-only";
import { NextResponse } from "next/server";
import { adminAuthConfig } from "@/server/admin/config";
import { ADMIN_LOGIN_PATH } from "@/server/admin/guard";
import { passwordMatches } from "@/server/admin/password";
import { ADMIN_SESSION_COOKIE, sessionCookieOptions, signSession } from "@/server/admin/session";
import { getClientIp, guardOrigin, readBodyText } from "@/server/http/api-guard";
import { createRateLimiter, type RateLimiter } from "@/server/http/rate-limit";

const MAX_LOGIN_BODY_BYTES = 2048;

export type LoginError = "invalid" | "rate-limited";

// Five tries per client IP per 15 minutes, successful ones included.
const loginLimiter = createRateLimiter({ windowMs: 15 * 60_000, max: 5 });

export function resetLoginRateLimitForTests(): void {
  loginLimiter.reset();
}

// Relative Location: behind Cloudflare the request URL can carry the internal host.
function seeOther(location: string): NextResponse {
  return new NextResponse(null, {
    status: 303,
    headers: { Location: location, "Cache-Control": "no-store" },
  });
}

const notFound = () => new NextResponse("Not Found", { status: 404, headers: { "Cache-Control": "no-store" } });

const loginFailed = (error: LoginError) => seeOther(`${ADMIN_LOGIN_PATH}?error=${error}`);

/**
 * POST /admin/session, from the login form (urlencoded `password`). 404 while admin is
 * not configured; 403 without an allowed Origin (CSRF); then the per-IP limit; then a
 * constant-time password check. Success sets the signed session cookie and goes to /admin.
 */
export function createLoginHandler(limiter: RateLimiter = loginLimiter) {
  return async function login(req: Request): Promise<Response> {
    const config = adminAuthConfig();
    if (!config.ok) return notFound();

    const forbidden = guardOrigin(req);
    if (forbidden) return forbidden;

    if (limiter.hit(`admin-login:${getClientIp(req)}`)) {
      console.warn("[admin] login rate limit hit");
      return loginFailed("rate-limited");
    }

    const body = await readBodyText(req, MAX_LOGIN_BODY_BYTES);
    const password = body.ok ? new URLSearchParams(body.text).get("password") : null;
    if (!password || !passwordMatches(password, config.password)) {
      console.warn("[admin] failed login");
      return loginFailed("invalid");
    }

    const res = seeOther("/admin");
    res.cookies.set(ADMIN_SESSION_COOKIE, signSession(config.secret), sessionCookieOptions());
    return res;
  };
}

/** POST /admin/logout: clears the session cookie and returns to the login page. */
export function createLogoutHandler() {
  return async function logout(req: Request): Promise<Response> {
    if (!adminAuthConfig().ok) return notFound();
    const forbidden = guardOrigin(req);
    if (forbidden) return forbidden;

    const res = seeOther(ADMIN_LOGIN_PATH);
    res.cookies.set(ADMIN_SESSION_COOKIE, "", sessionCookieOptions(0));
    return res;
  };
}
