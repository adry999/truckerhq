import "server-only";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { adminAuthConfig } from "@/server/admin/config";
import { ADMIN_LOGIN_PATH, ADMIN_SESSION_COOKIE, verifySession } from "@/server/admin/session";

export type AdminAccess = "ok" | "disabled" | "signed-out";

/** Reads the session token of the current request. Swapped for a fake in tests. */
export type SessionTokenReader = () => Promise<string | undefined>;

const tokenFromCookies: SessionTokenReader = async () =>
  (await cookies()).get(ADMIN_SESSION_COOKIE)?.value;

/** Whether this request may see admin data, without acting on it. */
export async function adminAccess(readToken: SessionTokenReader = tokenFromCookies): Promise<AdminAccess> {
  // Read the cookie first, even when admin is off: it makes every page that calls this
  // render per request, so a build without the admin env cannot prerender a static 404.
  const token = await readToken();
  const config = adminAuthConfig();
  if (!config.ok) return "disabled";
  return verifySession(token, config.secret) ? "ok" : "signed-out";
}

/**
 * The server-side gate for every admin page and data function: 404 while admin is
 * not configured, the login page without a valid session. Returns only for a signed-in admin.
 */
export async function requireAdmin(readToken: SessionTokenReader = tokenFromCookies): Promise<void> {
  const access = await adminAccess(readToken);
  if (access === "disabled") notFound();
  if (access === "signed-out") redirect(ADMIN_LOGIN_PATH);
}
