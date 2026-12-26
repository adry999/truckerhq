import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetServerEnvForTests } from "@/server/env";
import { resetRateLimitForTests } from "@/server/http/api-guard";
import { resetTurnstileWarningForTests } from "@/server/http/turnstile";
import { createLeadHandler } from "@/server/leads/create-lead-handler";
import { freeWeekClaimLead } from "./claim-lead";

const REF = "3f2c1a9e-8b7d-4c6e-9f10-2a3b4c5d6e7f";

function setup(insertResult = true, found: unknown = { ok: true, rows: [] }) {
  const insertRow = vi.fn(async () => insertResult);
  const after = vi.fn((task: () => Promise<void>) => void task());
  const alert = vi.fn(async () => {});
  const send = vi.fn(async () => {});
  const select = vi.fn(async () => found);
  const handler = createLeadHandler(
    freeWeekClaimLead({ send, select: select as never, newRef: () => REF, siteUrl: "https://truckerhq.us" }),
    { insertRow, after, alert },
  );
  return { handler, insertRow, alert, send, select };
}

let ip = 0;
function post(body: unknown) {
  return new Request("https://truckerhq.us/api/free-week", {
    method: "POST",
    headers: { origin: "http://localhost:3000", "cf-connecting-ip": `10.0.9.${++ip}` },
    body: JSON.stringify(body),
  });
}

const valid = { mcNumber: "MC-0123456", phone: "(312) 555-0123", email: "", language: "EN", pagePath: "/pricing" };
const savedRow = {
  mc_number: "123456",
  phone: "+13125550123",
  email: "",
  language: "EN",
  page_path: "/pricing",
  ref: REF,
  sms_consent: false,
  sms_consent_version: null,
  sms_consent_at: null,
  consent_ip: null,
  consent_user_agent: null,
};

beforeEach(() => {
  resetRateLimitForTests();
  resetServerEnvForTests();
  resetTurnstileWarningForTests();
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  resetServerEnvForTests();
});

describe("POST /api/free-week", () => {
  it("saves the claim with the MC as digits and a server-made ref", async () => {
    const { handler, insertRow, alert } = setup();
    const res = await handler(post(valid));
    expect(res.status).toBe(200);
    expect(insertRow).toHaveBeenCalledWith("free_week_requests", savedRow);
    expect(alert).toHaveBeenCalledWith("1 week free", savedRow);
  });

  it("ignores a ref sent by the client", async () => {
    const { handler, insertRow } = setup();
    await handler(post({ ...valid, ref: "attacker-chosen" }));
    expect(insertRow).toHaveBeenCalledWith("free_week_requests", expect.objectContaining({ ref: REF }));
  });

  it("sends no offer email without an email address", async () => {
    const { handler, send } = setup();
    await handler(post(valid));
    expect(send).not.toHaveBeenCalled();
  });

  it("emails the offer with a details link that carries the same ref", async () => {
    vi.stubEnv("LEADS_NOTIFY_TO", "team@truckerhq.us, other@truckerhq.us");
    resetServerEnvForTests();
    const { handler, send, insertRow } = setup();
    await handler(post({ ...valid, email: "Ivan@Example.com" }));
    expect(insertRow).toHaveBeenCalledWith(
      "free_week_requests",
      expect.objectContaining({ email: "ivan@example.com", ref: REF }),
    );
    expect(send).toHaveBeenCalledTimes(1);
    const [to, subject, html, options] = send.mock.calls[0] as unknown as [string, string, string, object];
    expect(to).toBe("ivan@example.com");
    expect(subject).toBe("Your first week of dispatch is free");
    expect(html).toContain(`href="https://truckerhq.us/free-week?ref=${REF}"`);
    expect(options).toEqual({ replyTo: "team@truckerhq.us" });
  });

  it("emails Russian visitors in Russian with the /ru link", async () => {
    const { handler, send } = setup();
    await handler(post({ ...valid, email: "ivan@example.com", language: "RU" }));
    const [, subject, html] = send.mock.calls[0] as unknown as [string, string, string];
    expect(subject).toBe("Первая неделя диспетчинга бесплатно");
    expect(html).toContain(`https://truckerhq.us/ru/free-week?ref=${REF}`);
  });

  it.each([
    [{ mcNumber: "" }, "mcNumber", "This field is required"],
    [{ mcNumber: "MC" }, "mcNumber", "Enter a valid MC number"],
    [{ phone: "555-0123" }, "phone", "Enter a valid US phone number"],
    [{ email: "ivan@" }, "email", "Enter a valid email address"],
  ])("rejects %j", async (change, field, message) => {
    const { handler, insertRow } = setup();
    const res = await handler(post({ ...valid, ...change }));
    expect(res.status).toBe(400);
    expect((await res.json()).fields).toEqual({ [field]: message });
    expect(insertRow).not.toHaveBeenCalled();
  });

  it("stores the optional marketing SMS consent with its evidence", async () => {
    const { handler, insertRow } = setup();
    await handler(post({ ...valid, smsConsent: true, smsConsentVersion: "marketing-2026-12-13" }));
    expect(insertRow).toHaveBeenCalledWith(
      "free_week_requests",
      expect.objectContaining({
        sms_consent: true,
        sms_consent_version: "marketing-2026-12-13",
        sms_consent_at: expect.any(String),
        consent_ip: expect.any(String),
      }),
    );
  });

  it("emails the offer without marketing SMS consent", async () => {
    const { handler, send } = setup();
    await handler(post({ ...valid, email: "ivan@example.com", smsConsent: false }));
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("drops a page path that is not a site path", async () => {
    const { handler, insertRow } = setup();
    await handler(post({ ...valid, pagePath: "https://evil.test/" }));
    expect(insertRow).toHaveBeenCalledWith("free_week_requests", expect.objectContaining({ page_path: "" }));
  });

  it("looks up the MC and emails the offer on the first claim", async () => {
    const { handler, send, select, alert } = setup();
    await handler(post({ ...valid, email: "ivan@example.com" }));
    expect(select).toHaveBeenCalledWith("free_week_requests", {
      columns: ["id"],
      filters: { mc_number: { eq: "123456" } },
      limit: 1,
    });
    expect(send).toHaveBeenCalledTimes(1);
    expect(alert).toHaveBeenCalledWith("1 week free", expect.anything());
  });

  it("saves a repeat MC without an offer email and marks the team alert", async () => {
    const { handler, insertRow, send, alert } = setup(true, { ok: true, rows: [{ id: 1 }] });
    const res = await handler(post({ ...valid, email: "ivan@example.com" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(insertRow).toHaveBeenCalledWith("free_week_requests", expect.objectContaining({ ref: REF }));
    expect(send).not.toHaveBeenCalled();
    expect(alert).toHaveBeenCalledWith("1 week free (REPEAT MC)", expect.objectContaining({ ref: REF }));
  });

  it("treats a failed MC lookup as a first claim", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { handler, send, alert } = setup(true, { ok: false, reason: "failed" });
    const res = await handler(post({ ...valid, email: "ivan@example.com" }));
    expect(res.status).toBe(200);
    expect(send).toHaveBeenCalledTimes(1);
    expect(alert).toHaveBeenCalledWith("1 week free", expect.anything());
    expect(error).toHaveBeenCalled();
  });

  it("returns 502 and sends no offer email when saving fails", async () => {
    const { handler, send, alert } = setup(false);
    const res = await handler(post({ ...valid, email: "ivan@example.com" }));
    expect(res.status).toBe(502);
    expect(send).not.toHaveBeenCalled();
    expect(alert).toHaveBeenCalledWith("1 week free (NOT SAVED)", expect.objectContaining({ ref: REF }));
  });
});
