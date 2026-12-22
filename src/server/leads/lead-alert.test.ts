import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { resetServerEnvForTests } from "@/server/env";
import { leadSummary, sendLeadAlert } from "./lead-alert";

const fetchMock = vi.fn();
let logSpy: ReturnType<typeof vi.spyOn>;
let errorSpy: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockResolvedValue(new Response("{}", { status: 200 }));
  vi.stubGlobal("fetch", fetchMock);
  logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
  errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubEnv("RESEND_API_KEY", "re_test");
  resetServerEnvForTests();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  logSpy.mockRestore();
  errorSpy.mockRestore();
  resetServerEnvForTests();
});

describe("sendLeadAlert", () => {
  it("emails every recipient a table with escaped values and a reply-to", async () => {
    vi.stubEnv("LEADS_NOTIFY_TO", "a@x.com, b@x.com");
    resetServerEnvForTests();
    await sendLeadAlert("Contact message", {
      name: "Ivan",
      email: "ivan@example.com",
      driver_count: 3,
      message: '<script>alert("x")</script> & more',
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const body = JSON.parse((fetchMock.mock.calls[0][1] as RequestInit).body as string);
    expect(body.to).toEqual(["a@x.com", "b@x.com"]);
    expect(body.reply_to).toBe("ivan@example.com");
    expect(body.subject).toBe("New lead: Contact message (Ivan)");
    expect(body.html).toContain("<th align=\"left\">Driver count</th><td>3</td>");
    expect(body.html).toContain("&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; more");
    expect(body.html).not.toContain("<script>");
  });

  it("skips without calling Resend when LEADS_NOTIFY_TO is unset", async () => {
    await sendLeadAlert("Contact message", { name: "Ivan" });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining("skipped"));
  });
});

describe("sendLeadAlert on Telegram", () => {
  it("also posts a plain-text summary when the bot is configured", async () => {
    vi.stubEnv("TELEGRAM_BOT_TOKEN", "123:abc");
    vi.stubEnv("TELEGRAM_CHAT_ID", "42");
    resetServerEnvForTests();
    await sendLeadAlert("1 week free", { mc_number: "123456", phone: "+13125550123", email: "" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.telegram.org/bot123:abc/sendMessage");
    expect(JSON.parse(init.body as string).text).toBe(
      "New lead: 1 week free\nMc number: 123456\nPhone: +13125550123",
    );
  });

  it("sends both the email and the Telegram message when both are configured", async () => {
    vi.stubEnv("LEADS_NOTIFY_TO", "team@x.com");
    vi.stubEnv("TELEGRAM_BOT_TOKEN", "123:abc");
    vi.stubEnv("TELEGRAM_CHAT_ID", "42");
    resetServerEnvForTests();
    await sendLeadAlert("Contact message", { name: "Ivan" });
    const urls = fetchMock.mock.calls.map((call) => call[0]);
    expect(urls).toEqual(
      expect.arrayContaining(["https://api.resend.com/emails", "https://api.telegram.org/bot123:abc/sendMessage"]),
    );
  });
});

describe("leadSummary", () => {
  it("lists non-empty fields, flattens lists and skips consent evidence", () => {
    expect(
      leadSummary("Dispatch request", {
        name: "Ivan",
        lanes: ["TX", "OK"],
        watch: { auth: true, ins: false },
        best_time: "",
        sms_consent: true,
        consent_ip: "1.2.3.4",
        consent_user_agent: "Mozilla",
      }),
    ).toBe("New lead: Dispatch request\nName: Ivan\nLanes: TX, OK\nWatch: auth\nSms consent: true");
  });

  it("shortens long values", () => {
    const summary = leadSummary("Contact message", { message: "a".repeat(300) });
    expect(summary).toBe(`New lead: Contact message\nMessage: ${"a".repeat(200)}…`);
  });
});
