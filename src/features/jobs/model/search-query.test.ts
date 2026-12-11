import { describe, it, expect } from "vitest";
import { matchesQuery, stateCode } from "./search-query";

describe("stateCode", () => {
  it("maps full state names to codes, case-insensitively", () => {
    expect(stateCode("Texas")).toBe("TX");
    expect(stateCode("  NEW   york ")).toBe("NY");
    expect(stateCode("north carolina")).toBe("NC");
  });

  it("returns undefined for other input", () => {
    expect(stateCode("Dallas")).toBeUndefined();
    expect(stateCode("TX")).toBeUndefined();
  });
});

describe("matchesQuery", () => {
  it("finds a TX job when searching Texas", () => {
    expect(matchesQuery("Texas", "Lone Star Freightways", "Dallas, TX", "Reefer")).toBe(true);
    expect(matchesQuery("texas", "Iron Horse", "Phoenix, AZ", "Team")).toBe(false);
  });

  it("matches plain text and codes as before", () => {
    expect(matchesQuery("dallas", "Lone Star", "Dallas, TX")).toBe(true);
    expect(matchesQuery("tx", "Lone Star", "Dallas, TX")).toBe(true);
    expect(matchesQuery("Oregon", "Next Co", "Dallas, TX")).toBe(false);
  });

  it("matches everything for an empty query", () => {
    expect(matchesQuery("", "anything")).toBe(true);
  });
});
