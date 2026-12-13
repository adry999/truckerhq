import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { resetServerEnvForTests } from "@/server/env";
import { resetAdminConfigWarningForTests } from "./config";
import { adminAccess, requireAdmin } from "./guard";
import { ADMIN_SESSION_TTL_MS, signSession } from "./session";

const SECRET = "s".repeat(40);
const token = (value: string | undefined) => async () => value;

// notFound() and redirect() throw errors whose digest names the outcome.
async function outcome(promise: Promise<unknown>): Promise<string> {
  try {
    await promise;
    return "allowed";
  } catch (err) {
    return String((err as { digest?: string }).digest ?? err);
  }
}

beforeEach(() => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
  resetAdminConfigWarningForTests();
  vi.stubEnv("ADMIN_PASSWORD", "correct horse battery");
  vi.stubEnv("ADMIN_SESSION_SECRET", SECRET);
  resetServerEnvForTests();
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  resetServerEnvForTests();
});

describe("requireAdmin", () => {
  it("lets a valid session through", async () => {
    expect(await outcome(requireAdmin(token(signSession(SECRET))))).toBe("allowed");
  });

  it.each([
    ["no cookie", undefined],
    ["a garbage cookie", "1.abc"],
    ["a session signed with another secret", signSession("o".repeat(40))],
    ["an expired session", signSession(SECRET, Date.now() - ADMIN_SESSION_TTL_MS - 1)],
  ])("sends %s to the login page", async (_name, value) => {
    expect(await outcome(requireAdmin(token(value)))).toMatch(/^NEXT_REDIRECT;.*;\/admin\/login;/);
  });

  it("answers 404 when admin is not configured, even with a once-valid session", async () => {
    const valid = signSession(SECRET);
    vi.stubEnv("ADMIN_SESSION_SECRET", "");
    resetServerEnvForTests();
    expect(await outcome(requireAdmin(token(valid)))).toBe("NEXT_HTTP_ERROR_FALLBACK;404");
    expect(await adminAccess(token(valid))).toBe("disabled");
  });
});
