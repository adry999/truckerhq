import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { resetServerEnvForTests } from "@/server/env";
import type { httpRequest } from "@/server/http/http-request";
import { selectRows } from "./select-rows";

const fakeRequest = vi.fn<typeof httpRequest>();

function lastCall() {
  const [service, url, init] = fakeRequest.mock.calls.at(-1)!;
  return { service, url: new URL(url), init };
}

beforeEach(() => {
  fakeRequest.mockReset();
  vi.stubEnv("SUPABASE_URL", "https://proj.supabase.co");
  vi.stubEnv("SUPABASE_SECRET_KEY", "sb_secret_abc");
  vi.stubEnv("SUPABASE_ANON_KEY", "anon-key");
  resetServerEnvForTests();
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  resetServerEnvForTests();
});

describe("selectRows", () => {
  it("reads newest first, capped at 200, with the secret key and no caching", async () => {
    fakeRequest.mockResolvedValue({ ok: true, status: 200, text: '[{"id":2},{"id":1}]' });

    const result = await selectRows("free_week_requests", {}, fakeRequest);

    expect(result).toEqual({ ok: true, rows: [{ id: 2 }, { id: 1 }] });
    const { service, url, init } = lastCall();
    expect(service).toBe("supabase");
    expect(url.origin + url.pathname).toBe("https://proj.supabase.co/rest/v1/free_week_requests");
    expect(url.searchParams.get("select")).toBe("*");
    expect(url.searchParams.get("order")).toBe("created_at.desc,id.desc");
    expect(url.searchParams.get("limit")).toBe("200");
    expect(init.method).toBe("GET");
    expect(init.cache).toBe("no-store");
    expect(init.headers).toMatchObject({ apikey: "sb_secret_abc" });
  });

  it("passes columns, filters, order and a clamped limit to PostgREST", async () => {
    fakeRequest.mockResolvedValue({ ok: true, status: 200, text: "[]" });

    await selectRows(
      "free_week_details",
      {
        columns: ["id", "ref"],
        filters: { ref: { in: ["a-1", 'b"2'] }, id: { eq: 7 } },
        order: { column: "id", ascending: true },
        limit: 999_999,
      },
      fakeRequest,
    );

    const { url } = lastCall();
    expect(url.searchParams.get("select")).toBe("id,ref");
    expect(url.searchParams.get("ref")).toBe('in.("a-1","b\\"2")');
    expect(url.searchParams.get("id")).toBe("eq.7");
    expect(url.searchParams.get("order")).toBe("id.asc");
    expect(url.searchParams.get("limit")).toBe("5000");
  });

  it("refuses to read with only the anon key", async () => {
    vi.stubEnv("SUPABASE_SECRET_KEY", "");
    resetServerEnvForTests();

    expect(await selectRows("claims", {}, fakeRequest)).toEqual({ ok: false, reason: "not-configured" });
    expect(fakeRequest).not.toHaveBeenCalled();
  });

  it("reports a failed request", async () => {
    fakeRequest.mockResolvedValue({ ok: false, kind: "http", status: 401 });
    expect(await selectRows("claims", {}, fakeRequest)).toEqual({ ok: false, reason: "failed" });
  });

  it("reports a body that is not a JSON array", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    fakeRequest.mockResolvedValue({ ok: true, status: 200, text: '{"message":"x"}' });
    expect(await selectRows("claims", {}, fakeRequest)).toEqual({ ok: false, reason: "failed" });
  });
});
