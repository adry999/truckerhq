import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { resetServerEnvForTests } from "@/server/env";
import { resetAdminConfigWarningForTests } from "@/server/admin/config";
import { signSession } from "@/server/admin/session";

const cookieJar = vi.hoisted(() => new Map<string, string>());
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: (name: string) => (cookieJar.has(name) ? { name, value: cookieJar.get(name) } : undefined) }),
}));

const fetchMock = vi.fn();
const SECRET = "s".repeat(40);

// The pages under test: rendering stops at the gate by throwing Next's redirect / 404 errors.
const pages = {
  list: async () => (await import("./page")).default({ searchParams: Promise.resolve({}), params: Promise.resolve({}) } as never),
  detail: async () =>
    (await import("./[table]/[id]/page")).default({
      params: Promise.resolve({ table: "free_week_requests", id: "1" }),
      searchParams: Promise.resolve({}),
    } as never),
};

async function outcome(render: () => Promise<unknown>): Promise<string> {
  try {
    await render();
    return "rendered";
  } catch (err) {
    return String((err as { digest?: string }).digest ?? err);
  }
}

beforeEach(() => {
  cookieJar.clear();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  resetAdminConfigWarningForTests();
  vi.stubEnv("ADMIN_PASSWORD", "correct horse battery");
  vi.stubEnv("ADMIN_SESSION_SECRET", SECRET);
  vi.stubEnv("SUPABASE_URL", "https://proj.supabase.co");
  vi.stubEnv("SUPABASE_SECRET_KEY", "sb_secret_abc");
  resetServerEnvForTests();
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  resetServerEnvForTests();
});

describe.each(Object.entries(pages))("/admin %s page", (_name, render) => {
  it("redirects to the login page without a session and reads no data", async () => {
    expect(await outcome(render)).toMatch(/^NEXT_REDIRECT;.*;\/admin\/login;/);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("redirects with a tampered session", async () => {
    cookieJar.set("thq_admin", signSession("o".repeat(40)));
    expect(await outcome(render)).toMatch(/^NEXT_REDIRECT;.*;\/admin\/login;/);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("answers 404 when the admin env is missing, session or not", async () => {
    cookieJar.set("thq_admin", signSession(SECRET));
    vi.stubEnv("ADMIN_PASSWORD", "");
    resetServerEnvForTests();
    expect(await outcome(render)).toBe("NEXT_HTTP_ERROR_FALLBACK;404");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("renders with a valid session", async () => {
    cookieJar.set("thq_admin", signSession(SECRET));
    fetchMock.mockImplementation(async () => new Response(JSON.stringify([{ id: 1, created_at: "2026-12-11T10:00:00Z", mc_number: "1" }])));
    expect(await outcome(render)).toBe("rendered");
    expect(fetchMock).toHaveBeenCalled();
  });
});
