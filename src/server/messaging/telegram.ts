import "server-only";
import { serverEnv } from "@/server/env";
import { httpRequest } from "@/server/http/http-request";

/** Telegram rejects longer messages. */
const MAX_TEXT = 4096;

/**
 * Posts a plain-text message to the team chat through the Telegram Bot API.
 * Never throws, and no-ops without TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID.
 */
export async function sendTelegram(text: string, request: typeof httpRequest = httpRequest): Promise<void> {
  const { TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID } = serverEnv();
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.log("[telegram] skipped (TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID not set)");
    return;
  }

  try {
    // The token is part of the URL; httpRequest never logs URLs.
    await request("telegram", `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: text.slice(0, MAX_TEXT),
        disable_web_page_preview: true,
      }),
    });
  } catch {
    console.error("[telegram] failed");
  }
}
