import "server-only";
import { serverEnv } from "@/server/env";

export const ADMIN_PASSWORD_MIN_LENGTH = 12;
export const ADMIN_SESSION_SECRET_MIN_LENGTH = 32;

export type AdminAuthConfig =
  | { ok: true; password: string; secret: string }
  | { ok: false; problems: string[] };

type AdminEnv = { ADMIN_PASSWORD?: string; ADMIN_SESSION_SECRET?: string };

/** Why /admin is disabled, by variable name only; empty when it is usable. */
export function adminConfigProblems({ ADMIN_PASSWORD, ADMIN_SESSION_SECRET }: AdminEnv): string[] {
  const problems: string[] = [];
  if (!ADMIN_PASSWORD) problems.push("ADMIN_PASSWORD is not set");
  else if (ADMIN_PASSWORD.length < ADMIN_PASSWORD_MIN_LENGTH) {
    problems.push(`ADMIN_PASSWORD is shorter than ${ADMIN_PASSWORD_MIN_LENGTH} characters`);
  }
  if (!ADMIN_SESSION_SECRET) problems.push("ADMIN_SESSION_SECRET is not set");
  else if (ADMIN_SESSION_SECRET.length < ADMIN_SESSION_SECRET_MIN_LENGTH) {
    problems.push(`ADMIN_SESSION_SECRET is shorter than ${ADMIN_SESSION_SECRET_MIN_LENGTH} characters`);
  }
  return problems;
}

let warned = false;

/**
 * The admin password and session secret, or why /admin is off. Fails closed: callers
 * answer 404 for anything but `ok: true`, so a missing or weak config never opens the page.
 * The reason is logged once per process, without values.
 */
export function adminAuthConfig(): AdminAuthConfig {
  const env = serverEnv();
  const problems = adminConfigProblems(env);
  if (problems.length > 0) {
    if (!warned) {
      warned = true;
      console.warn(`[admin] /admin is disabled (404): ${problems.join("; ")}`);
    }
    return { ok: false, problems };
  }
  return { ok: true, password: env.ADMIN_PASSWORD!, secret: env.ADMIN_SESSION_SECRET! };
}

export function resetAdminConfigWarningForTests(): void {
  warned = false;
}
