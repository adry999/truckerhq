import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { resetServerEnvForTests } from "@/server/env";
import { adminAuthConfig, adminConfigProblems, resetAdminConfigWarningForTests } from "./config";

const PASSWORD = "correct horse battery";
const SECRET = "s".repeat(32);

let warn: ReturnType<typeof vi.spyOn>;

function setEnv(password: string, secret: string) {
  vi.stubEnv("ADMIN_PASSWORD", password);
  vi.stubEnv("ADMIN_SESSION_SECRET", secret);
  resetServerEnvForTests();
}

beforeEach(() => {
  resetAdminConfigWarningForTests();
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  resetServerEnvForTests();
});

describe("adminAuthConfig", () => {
  it("is usable with a 12+ character password and a 32+ character secret", () => {
    setEnv(PASSWORD, SECRET);
    expect(adminAuthConfig()).toEqual({ ok: true, password: PASSWORD, secret: SECRET });
    expect(warn).not.toHaveBeenCalled();
  });

  it.each([
    ["both missing", "", "", ["ADMIN_PASSWORD is not set", "ADMIN_SESSION_SECRET is not set"]],
    ["password missing", "", SECRET, ["ADMIN_PASSWORD is not set"]],
    ["secret missing", PASSWORD, "", ["ADMIN_SESSION_SECRET is not set"]],
    ["secret too short", PASSWORD, "s".repeat(31), ["ADMIN_SESSION_SECRET is shorter than 32 characters"]],
    ["password too short", "short", SECRET, ["ADMIN_PASSWORD is shorter than 12 characters"]],
  ])("fails closed with %s", (_name, password, secret, problems) => {
    setEnv(password, secret);
    expect(adminAuthConfig()).toEqual({ ok: false, problems });
  });

  it("logs why it is disabled once, by name and never by value", () => {
    setEnv("short-pass", "secret-value-too-short");
    adminAuthConfig();
    adminAuthConfig();
    expect(warn).toHaveBeenCalledTimes(1);
    const logged = String(warn.mock.calls[0]![0]);
    expect(logged).toContain("ADMIN_PASSWORD is shorter than 12 characters");
    expect(logged).toContain("ADMIN_SESSION_SECRET is shorter than 32 characters");
    expect(logged).not.toContain("short-pass");
    expect(logged).not.toContain("secret-value-too-short");
  });
});

describe("adminConfigProblems", () => {
  it("is empty for a valid config", () => {
    expect(adminConfigProblems({ ADMIN_PASSWORD: PASSWORD, ADMIN_SESSION_SECRET: SECRET })).toEqual([]);
  });
});
