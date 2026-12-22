import { describe, it, expect } from "vitest";
import { LEAD_TYPES, isLeadTable, leadTypeBySlug, leadTypeByTable } from "./lead-types";

describe("lead types", () => {
  it("lists every lead form in tab order", () => {
    expect(LEAD_TYPES.map((t) => t.label)).toEqual([
      "Free week",
      "Free week details",
      "Dispatch request",
      "Job application",
      "Contact message",
      "Hire driver request",
      "Compliance alerts",
      "Carrier claim",
    ]);
  });

  it("only accepts known tables, so a URL cannot name any other table", () => {
    expect(isLeadTable("dispatch_requests")).toBe(true);
    expect(isLeadTable("sms_sends")).toBe(false);
    expect(isLeadTable("constructor")).toBe(false);
    expect(isLeadTable("toString")).toBe(false);
  });

  it("finds a type by its ?type= slug", () => {
    expect(leadTypeBySlug("free-week")?.table).toBe("free_week_requests");
    expect(leadTypeBySlug("nope")).toBeUndefined();
    expect(leadTypeBySlug(["free-week"])).toBeUndefined();
  });

  it("summarizes a dispatch request row", () => {
    const type = leadTypeByTable("dispatch_requests");
    const row = {
      name: "Ivan P",
      phone: "+13125550123",
      mc_number: "123456",
      trucks: 2,
      trailer_type: "Dry van",
      driver_type: "Owner-operator",
      home_base: "Chicago, IL",
      lanes: ["Midwest", "Southeast"],
    };
    expect(type.who(row)).toBe("Ivan P");
    expect(type.phone(row)).toBe("+13125550123");
    expect(type.authority(row)).toBe("MC 123456");
    expect(type.summary(row)).toBe("2 × Dry van · Owner-operator · home Chicago, IL · Midwest, Southeast");
  });

  it("copes with missing or odd columns", () => {
    for (const type of LEAD_TYPES) {
      expect(() => [type.who({}), type.phone({}), type.authority({}), type.summary({ watch: [1], lanes: "x" })]).not.toThrow();
    }
  });
});
