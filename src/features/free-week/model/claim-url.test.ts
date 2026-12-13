import { describe, expect, it } from "vitest";
import { detailsUrl, parseClaimRef } from "./claim-url";

const REF = "3f2c1a9e-8b7d-4c6e-9f10-2a3b4c5d6e7f";

describe("detailsUrl", () => {
  it("links EN and RU visitors to their own page", () => {
    expect(detailsUrl("https://truckerhq.us", "EN", REF)).toBe(`https://truckerhq.us/free-week?ref=${REF}`);
    expect(detailsUrl("https://truckerhq.us", "RU", REF)).toBe(`https://truckerhq.us/ru/free-week?ref=${REF}`);
  });
});

describe("parseClaimRef", () => {
  it("accepts a uuid and lowercases it", () => {
    expect(parseClaimRef(` ${REF.toUpperCase()} `)).toBe(REF);
  });

  it.each([undefined, null, "", "abc", "1; drop table", 42])("rejects %j", (value) =>
    expect(parseClaimRef(value)).toBeNull(),
  );
});
