import "server-only";
import { serverEnv } from "@/server/env";
import { sendEmail } from "@/server/messaging/email";
import { escapeHtml } from "@/server/messaging/html";
import { sendTelegram } from "@/server/messaging/telegram";

/** `driver_count` -> `Driver count` */
const humanize = (key: string) => {
  const words = key.replace(/_/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

const asText = (value: unknown) => (typeof value === "string" ? value.trim() : "");

// Consent evidence is in the email and in Supabase; the chat summary stays short.
const SUMMARY_SKIP = new Set(["sms_consent_version", "sms_consent_at", "consent_ip", "consent_user_agent"]);
const SUMMARY_VALUE_CHARS = 200;

function summaryValue(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (Array.isArray(value)) return value.map(String).join(", ");
  if (typeof value === "object") {
    return Object.entries(value)
      .filter(([, on]) => on === true)
      .map(([key]) => key)
      .join(", ");
  }
  return String(value).trim();
}

/** Plain-text lead summary for the team chat: one `Field: value` line per non-empty field. */
export function leadSummary(label: string, row: Record<string, unknown>): string {
  const lines = Object.entries(row)
    .filter(([key]) => !SUMMARY_SKIP.has(key))
    .map(([key, value]) => [humanize(key), summaryValue(value)] as const)
    .filter(([, value]) => value !== "")
    .map(([key, value]) => {
      const short = value.length > SUMMARY_VALUE_CHARS ? `${value.slice(0, SUMMARY_VALUE_CHARS)}…` : value;
      return `${key}: ${short}`;
    });
  return [`New lead: ${label}`, ...lines].join("\n");
}

async function emailTeam(label: string, row: Record<string, unknown>): Promise<void> {
  const recipients = (serverEnv().LEADS_NOTIFY_TO ?? "")
    .split(",")
    .map((address) => address.trim())
    .filter(Boolean);
  if (recipients.length === 0) {
    console.log(`[lead-alert] skipped (LEADS_NOTIFY_TO not set): label="${label}"`);
    return;
  }

  const who = [asText(row.name), asText(row.company)].filter(Boolean).join(", ");
  const subject = who ? `New lead: ${label} (${who})` : `New lead: ${label}`;
  const rows = Object.entries(row)
    .map(
      ([key, value]) =>
        `<tr><th align="left">${escapeHtml(humanize(key))}</th><td>${escapeHtml(String(value ?? ""))}</td></tr>`,
    )
    .join("");
  const html = `<table border="1" cellpadding="6" cellspacing="0">${rows}</table>`;

  const email = asText(row.email);
  try {
    await sendEmail(recipients, subject, html, email ? { replyTo: email } : {});
  } catch {
    console.error(`[lead-alert] failed: label="${label}"`);
  }
}

/**
 * Tells the team about a saved lead: an email with the full row (needs LEADS_NOTIFY_TO)
 * and a short Telegram message (needs TELEGRAM_*). Never throws; each channel no-ops
 * when it is not configured.
 */
export async function sendLeadAlert(label: string, row: Record<string, unknown>): Promise<void> {
  await Promise.all([emailTeam(label, row), sendTelegram(leadSummary(label, row))]);
}
