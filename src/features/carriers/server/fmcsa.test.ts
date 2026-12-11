import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const env = { FMCSA_WEBKEY: "key" as string | undefined };
vi.mock("@/server/env", () => ({ serverEnv: () => env }));
const httpRequest = vi.fn();
vi.mock("@/server/http/http-request", () => ({ httpRequest: (...args: unknown[]) => httpRequest(...args) }));

import { searchFmcsaCarriers } from "./fmcsa";

const ok = (carrier: object) => ({ ok: true, status: 200, text: JSON.stringify({ content: { carrier } }) });
const requestedPaths = () => httpRequest.mock.calls.map(([, url]) => new URL(url as string).pathname);

describe("searchFmcsaCarriers", () => {
  beforeEach(() => {
    env.FMCSA_WEBKEY = "key";
    httpRequest.mockReset();
  });

  it("reports off when FMCSA is not configured", async () => {
    env.FMCSA_WEBKEY = undefined;
    expect(await searchFmcsaCarriers("1234567")).toEqual({ status: "off" });
    expect(httpRequest).not.toHaveBeenCalled();
  });

  it("looks up bare digits as both a DOT and an MC number and labels each match", async () => {
    httpRequest.mockImplementation(async (_service: string, url: string) =>
      url.includes("/docket-number/")
        ? ok({ dotNumber: 999, legalName: "Docket Match" })
        : ok({ dotNumber: 123456, legalName: "Dot Match" }),
    );
    const result = await searchFmcsaCarriers("123456");
    expect(requestedPaths()).toEqual(["/qc/services/carriers/123456", "/qc/services/carriers/docket-number/123456"]);
    expect(result).toMatchObject({
      status: "ok",
      carriers: [
        { name: "Dot Match", matchedBy: "DOT" },
        { name: "Docket Match", matchedBy: "MC" },
      ],
    });
  });

  it("searches only the docket when the query says MC", async () => {
    httpRequest.mockResolvedValue(ok({ dotNumber: 1, legalName: "A" }));
    await searchFmcsaCarriers("MC 123456");
    expect(requestedPaths()).toEqual(["/qc/services/carriers/docket-number/123456"]);
  });

  it("searches only the docket for bare digits in MC mode", async () => {
    httpRequest.mockResolvedValue(ok({ dotNumber: 1, legalName: "A" }));
    await searchFmcsaCarriers("123456", "MC");
    expect(requestedPaths()).toEqual(["/qc/services/carriers/docket-number/123456"]);
  });

  it("returns an error, not sample data, when FMCSA times out", async () => {
    httpRequest.mockResolvedValue({ ok: false, kind: "timeout" });
    expect(await searchFmcsaCarriers("Acme Freight")).toEqual({ status: "error" });
  });

  it("treats a 404 as no carrier found", async () => {
    httpRequest.mockResolvedValue({ ok: false, kind: "http", status: 404 });
    expect(await searchFmcsaCarriers("7654321", "DOT")).toEqual({ status: "ok", carriers: [] });
  });
});
