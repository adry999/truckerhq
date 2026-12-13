import { describe, it, expect } from "vitest";
import { passwordMatches } from "./password";

describe("passwordMatches", () => {
  it("accepts the exact password", () => {
    expect(passwordMatches("correct horse battery", "correct horse battery")).toBe(true);
  });

  it.each(["", "correct horse batter", "correct horse battery ", "Correct horse battery", "x".repeat(500)])(
    "rejects %j, whatever its length",
    (input) => {
      expect(passwordMatches(input, "correct horse battery")).toBe(false);
    },
  );
});
