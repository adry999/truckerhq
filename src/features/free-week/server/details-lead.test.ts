import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetServerEnvForTests } from "@/server/env";
import { resetRateLimitForTests } from "@/server/http/api-guard";
import { resetTurnstileWarningForTests } from "@/server/http/turnstile";
import { createLeadHandler } from "@/server/leads/create-lead-handler";
import { freeWeekDetailsLead } from "./details-lead";

const REF = "3f2c1a9e-8b7d-4c6e-9f10-2a3b4c5d6e7f";

function setup() {
  const insertRow = vi.fn(async () => true);
  const after = vi.fn((task: () => Promise<void>) => void task());
  const alert = vi.fn(async () => {});
  const handler = createLeadHandler(freeWeekDetailsLead, { insertRow, after, alert });
  return { handler, insertRow, alert };
}

let ip = 0;
function post(body: unknown) {
  return new Request("https://truckerhq.us/api/free-week-details", {
    method: "POST",
    headers: { origin: "http://localhost:3000", "cf-connecting-ip": `10.0.8.${++ip}` },
    body: JSON.stringify(body),
  });
}

const valid = {
  ref: REF,
  companyName: "Volga Freight LLC",
  dotOrMc: "MC-123456",
  contactName: "Ivan Petrov",
  phone: "(312) 555-0123",
  email: "",
  contactMethod: "whatsapp",
  bestTime: "After 5 pm",
  trucks: "3",
  notes: "Dry van, Midwest",
  language: "RU",
};

beforeEach(() => {
  resetRateLimitForTests();
  resetServerEnvForTests();
  resetTurnstileWarningForTests();
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  resetServerEnvForTests();
});

describe("POST /api/free-week-details", () => {
  it("saves the details and alerts the team with the claim ref", async () => {
    const { handler, insertRow, alert } = setup();
    const res = await handler(post(valid));
    expect(res.status).toBe(200);
    const row = {
      ref: REF,
      company_name: "Volga Freight LLC",
      dot_or_mc: "MC-123456",
      contact_name: "Ivan Petrov",
      phone: "+13125550123",
      email: "",
      contact_method: "whatsapp",
      best_time: "After 5 pm",
      trucks: 3,
      notes: "Dry van, Midwest",
      language: "RU",
    };
    expect(insertRow).toHaveBeenCalledWith("free_week_details", row);
    expect(alert).toHaveBeenCalledWith("1 week free: company details", row);
  });

  it("stores a missing or malformed ref as null", async () => {
    const { handler, insertRow } = setup();
    await handler(post({ ...valid, ref: "not-a-uuid" }));
    expect(insertRow).toHaveBeenCalledWith("free_week_details", expect.objectContaining({ ref: null }));
  });

  it("drops an unknown contact method and a nonsense truck count", async () => {
    const { handler, insertRow } = setup();
    await handler(post({ ...valid, contactMethod: "pigeon", trucks: "lots" }));
    expect(insertRow).toHaveBeenCalledWith(
      "free_week_details",
      expect.objectContaining({ contact_method: "", trucks: null }),
    );
  });

  it("caps the truck count at 500", async () => {
    const { handler, insertRow } = setup();
    await handler(post({ ...valid, trucks: 9999 }));
    expect(insertRow).toHaveBeenCalledWith("free_week_details", expect.objectContaining({ trucks: 500 }));
  });

  it("requires the company, the contact name and the phone", async () => {
    const { handler, insertRow } = setup();
    const res = await handler(post({ ...valid, companyName: "", contactName: " ", phone: "" }));
    expect(res.status).toBe(400);
    expect((await res.json()).fields).toEqual({
      companyName: "This field is required",
      contactName: "This field is required",
      phone: "This field is required",
    });
    expect(insertRow).not.toHaveBeenCalled();
  });

  it("asks for an email when email is the chosen contact method", async () => {
    const { handler, insertRow } = setup();
    const res = await handler(post({ ...valid, contactMethod: "email", email: "" }));
    expect(res.status).toBe(400);
    expect((await res.json()).fields).toEqual({ email: "Enter your email so we can write to you" });
    expect(insertRow).not.toHaveBeenCalled();
  });
});
