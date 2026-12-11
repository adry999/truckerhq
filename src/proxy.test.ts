import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";
import { resetServerEnvForTests } from "@/server/env";
import { resetAdminConfigWarningForTests } from "@/server/admin/config";
import { signSession } from "@/server/admin/session";
import { proxy } from "./proxy";

const SECRET = "s".repeat(40);

const request = (path: string, cookie?: string) =>
  new NextRequest(`http://localhost:3000${path}`, cookie ? { headers: { cookie: `thq_admin=${cookie}` } } : {});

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

describe("proxy", () => {
  it("rewrites every /admin URL to the 404 page when admin is not configured", () => {
    vi.stubEnv("ADMIN_SESSION_SECRET", "");
    resetServerEnvForTests();
    for (const path of ["/admin", "/admin/login", "/admin/session"]) {
      expect(proxy(request(path, signSession(SECRET))).headers.get("x-middleware-rewrite")).toMatch(/\/_admin-disabled$/);
    }
  });

  it("sends a request without a valid session to the login page", () => {
    for (const cookie of [undefined, "1.x", signSession("o".repeat(40))]) {
      const res = proxy(request("/admin/free_week_requests/1", cookie));
      expect(res.headers.get("location")).toBe("http://localhost:3000/admin/login");
    }
  });

  it("lets the login page and auth routes through without a session", () => {
    for (const path of ["/admin/login", "/admin/session", "/admin/logout"]) {
      expect(proxy(request(path)).headers.get("x-middleware-next")).toBe("1");
    }
  });

  it("lets a valid session through", () => {
    expect(proxy(request("/admin", signSession(SECRET))).headers.get("x-middleware-next")).toBe("1");
  });
});
