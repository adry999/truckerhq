import { describe, expect, it } from "vitest";
import { normalizeMcNumber } from "./mc-number";

describe("normalizeMcNumber", () => {
  it.each([
    ["123456", "123456"],
    ["MC-123456", "123456"],
    ["mc 0123456", "123456"],
    [" MC#1 234 567 ", "1234567"],
  ])("normalizes %j to %j", (input, expected) => expect(normalizeMcNumber(input)).toBe(expected));

  it.each(["", "MC", "0000", "123456789"])("rejects %j", (input) =>
    expect(normalizeMcNumber(input)).toBe(""),
  );
});
