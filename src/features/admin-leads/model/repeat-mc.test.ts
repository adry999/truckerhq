import { describe, it, expect } from "vitest";
import { normalizeMc, repeatedMcNumbers } from "./repeat-mc";

describe("repeatedMcNumbers", () => {
  it("returns only MC numbers seen more than once", () => {
    expect(repeatedMcNumbers(["123456", "777", "123456", "888", "777", "777"])).toEqual(new Set(["123456", "777"]));
  });

  it("is empty when every MC is unique", () => {
    expect(repeatedMcNumbers(["1", "2", "3"]).size).toBe(0);
  });

  it("matches the same MC written differently", () => {
    expect(repeatedMcNumbers(["MC-0123456", "123456"])).toEqual(new Set(["123456"]));
  });

  it("ignores blank and non-text values", () => {
    expect(repeatedMcNumbers(["", "", null, undefined, {}, "MC", "MC"]).size).toBe(0);
  });
});

describe("normalizeMc", () => {
  it("keeps digits without leading zeros", () => {
    expect(normalizeMc(" mc 00987 ")).toBe("987");
    expect(normalizeMc(42)).toBe("42");
    expect(normalizeMc(null)).toBe("");
  });
});
