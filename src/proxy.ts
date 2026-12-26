import { NextResponse, type NextRequest } from "next/server";
import { adminAuthConfig } from "@/server/admin/config";
import { ADMIN_LOGIN_PATH, ADMIN_SESSION_COOKIE, verifySession } from "@/server/admin/session";

// Reachable without a session: the login page and the login/logout POST routes.
const OPEN_ADMIN_PATHS = new Set([ADMIN_LOGIN_PATH, "/admin/session", "/admin/logout"]);

/**
 * First gate for /admin. Every admin page and route checks again on the server
 * (requireAdmin, the auth route handlers), so this is defence in depth, not the only check.
 */
export function proxy(req: NextRequest) {
  const config = adminAuthConfig();
  // Fail closed: a missing or weak config makes /admin the site's ordinary 404.
  if (!config.ok) return NextResponse.rewrite(new URL("/_admin-disabled", req.url));

  const { pathname } = req.nextUrl;
  if (OPEN_ADMIN_PATHS.has(pathname)) return NextResponse.next();
  if (verifySession(req.cookies.get(ADMIN_SESSION_COOKIE)?.value, config.secret)) return NextResponse.next();
  // Relative Location: behind Cloudflare the request URL can carry the internal host.
  return new NextResponse(null, { status: 307, headers: { Location: ADMIN_LOGIN_PATH, "Cache-Control": "no-store" } });
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
