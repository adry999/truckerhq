import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { resetServerEnvForTests } from "@/server/env";
import { createRateLimiter } from "@/server/http/rate-limit";
import { createLoginHandler, createLogoutHandler } from "./auth-routes";
import { resetAdminConfigWarningForTests } from "./config";
import { verifySession } from "./session";

const PASSWORD = "correct horse battery";
const SECRET = "s".repeat(40);
const ORIGIN = "http://localhost:3000";

function post(path: string, body = "", headers: Record<string, string> = {}) {
  return new Request(`${ORIGIN}${path}`, {
    method: "POST",
    headers: {
      origin: ORIGIN,
      "cf-connecting-ip": "203.0.113.9",
      "content-type": "application/x-www-form-urlencoded",
      ...headers,
    },
    body,
  });
}

const login = (password: string, headers?: Record<string, string>) =>
  post("/admin/session", new URLSearchParams({ password }).toString(), headers);

const sessionCookie = (res: Response) => res.headers.get("set-cookie") ?? "";

let handler: ReturnType<typeof createLoginHandler>;

beforeEach(() => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
  resetAdminConfigWarningForTests();
  vi.stubEnv("ADMIN_PASSWORD", PASSWORD);
  vi.stubEnv("ADMIN_SESSION_SECRET", SECRET);
  resetServerEnvForTests();
  handler = createLoginHandler(createRateLimiter({ windowMs: 15 * 60_000, max: 5 }));
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  resetServerEnvForTests();
});

describe("admin login", () => {
  it("sets a signed, httpOnly, SameSite=Strict session cookie for the right password", async () => {
    const res = await handler(login(PASSWORD));

    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe("/admin");
    const cookie = sessionCookie(res);
    expect(cookie).toMatch(/^thq_admin=/);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Strict/i);
    expect(cookie).toMatch(/Path=\/admin/);
    expect(cookie).toMatch(/Max-Age=43200/);
    const token = /^thq_admin=([^;]+)/.exec(cookie)![1];
    expect(verifySession(token, SECRET)).toBe(true);
  });

  it("marks the cookie Secure in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const res = await handler(login(PASSWORD));
    expect(sessionCookie(res)).toMatch(/Secure/);
  });

  it("sends a wrong password back to the login page without a cookie", async () => {
    const res = await handler(login("wrong password!"));
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe("/admin/login?error=invalid");
    expect(sessionCookie(res)).toBe("");
  });

  it("treats a missing password field as wrong", async () => {
    const res = await handler(post("/admin/session", "other=1"));
    expect(res.headers.get("location")).toBe("/admin/login?error=invalid");
  });

  it("allows 5 attempts per IP, then refuses even the right password", async () => {
    for (let i = 0; i < 5; i++) {
      expect((await handler(login("wrong password!"))).headers.get("location")).toBe("/admin/login?error=invalid");
    }
    const blocked = await handler(login(PASSWORD));
    expect(blocked.headers.get("location")).toBe("/admin/login?error=rate-limited");
    expect(sessionCookie(blocked)).toBe("");

    const otherIp = await handler(login(PASSWORD, { "cf-connecting-ip": "198.51.100.1" }));
    expect(otherIp.headers.get("location")).toBe("/admin");
  });

  it("rejects a cross-site or Origin-less POST (CSRF)", async () => {
    expect((await handler(login(PASSWORD, { origin: "https://evil.example" }))).status).toBe(403);
    const noOrigin = login(PASSWORD);
    noOrigin.headers.delete("origin");
    expect((await handler(noOrigin)).status).toBe(403);
  });

  it("answers 404 without setting a cookie when admin is not configured", async () => {
    vi.stubEnv("ADMIN_PASSWORD", "");
    resetServerEnvForTests();
    const res = await handler(login(""));
    expect(res.status).toBe(404);
    expect(sessionCookie(res)).toBe("");
  });

  it("answers 404 when the session secret is too short", async () => {
    vi.stubEnv("ADMIN_SESSION_SECRET", "short");
    resetServerEnvForTests();
    expect((await handler(login(PASSWORD))).status).toBe(404);
  });
});

describe("admin logout", () => {
  const logout = createLogoutHandler();

  it("clears the session cookie and returns to the login page", async () => {
    const res = await logout(post("/admin/logout"));
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe("/admin/login");
    const cookie = sessionCookie(res);
    expect(cookie).toMatch(/^thq_admin=;/);
    expect(cookie).toMatch(/Max-Age=0/);
    expect(cookie).toMatch(/Path=\/admin/);
  });

  it("rejects a cross-site POST", async () => {
    expect((await logout(post("/admin/logout", "", { origin: "https://evil.example" }))).status).toBe(403);
  });
});
