import { describe, it, expect } from "vitest";
import { fieldLabel, formatFieldValue, formatTimestamp } from "./format";

describe("format", () => {
  it("shows timestamps in UTC", () => {
    expect(formatTimestamp("2026-12-11T14:03:59.123+00:00")).toBe("Dec 11, 2026, 14:03 UTC");
    expect(formatTimestamp("not a date")).toBe("not a date");
  });

  it("formats any column value as text", () => {
    expect(formatFieldValue("sms_consent", true)).toBe("Yes");
    expect(formatFieldValue("lanes", ["A", "B"])).toBe("A, B");
    expect(formatFieldValue("lanes", [])).toBe("—");
    expect(formatFieldValue("watch", { oos: true })).toBe('{"oos":true}');
    expect(formatFieldValue("email", "")).toBe("—");
    expect(formatFieldValue("trucks", null)).toBe("—");
    expect(formatFieldValue("created_at", "2026-01-02T03:04:00Z")).toBe("Jan 2, 2026, 03:04 UTC");
  });

  it("turns column names into labels", () => {
    expect(fieldLabel("sms_consent_at")).toBe("Sms consent at");
  });
});
