import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetServerEnvForTests } from "@/server/env";
import type { httpRequest } from "@/server/http/http-request";
import { sendTelegram } from "./telegram";

const request = vi.fn<typeof httpRequest>(async () => ({ ok: true, status: 200, text: "{}" }));

beforeEach(() => {
  request.mockClear();
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
  resetServerEnvForTests();
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  resetServerEnvForTests();
});

function configure() {
  vi.stubEnv("TELEGRAM_BOT_TOKEN", "123:abc");
  vi.stubEnv("TELEGRAM_CHAT_ID", "-1001");
  resetServerEnvForTests();
}

describe("sendTelegram", () => {
  it("does nothing without a bot token and chat id", async () => {
    vi.stubEnv("TELEGRAM_BOT_TOKEN", "123:abc");
    vi.stubEnv("TELEGRAM_CHAT_ID", "");
    resetServerEnvForTests();
    await sendTelegram("hello", request);
    expect(request).not.toHaveBeenCalled();
  });

  it("posts the text to the chat as plain text", async () => {
    configure();
    await sendTelegram("New lead", request);
    expect(request).toHaveBeenCalledTimes(1);
    const [service, url, init] = request.mock.calls[0];
    expect(service).toBe("telegram");
    expect(url).toBe("https://api.telegram.org/bot123:abc/sendMessage");
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body as string)).toEqual({
      chat_id: "-1001",
      text: "New lead",
      disable_web_page_preview: true,
    });
  });

  it("cuts the text to the Telegram limit", async () => {
    configure();
    await sendTelegram("x".repeat(5000), request);
    const body = JSON.parse(request.mock.calls[0][2].body as string);
    expect(body.text).toHaveLength(4096);
  });

  it("never throws when the request fails", async () => {
    configure();
    request.mockRejectedValueOnce(new Error("boom"));
    await expect(sendTelegram("hi", request)).resolves.toBeUndefined();
  });
});
