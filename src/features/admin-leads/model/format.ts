const TIMESTAMP = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** "Dec 11, 2026, 14:03 UTC", or the raw value when it is not a date. */
export function formatTimestamp(value: unknown): string {
  if (typeof value !== "string") return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : `${TIMESTAMP.format(date)} UTC`;
}

const TIMESTAMP_KEYS = new Set(["created_at", "sms_consent_at"]);

/** Any column value as display text for the detail view. */
export function formatFieldValue(key: string, value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (TIMESTAMP_KEYS.has(key)) return formatTimestamp(value);
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.length ? value.map(String).join(", ") : "—";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

/** "sms_consent_at" → "Sms consent at". */
export function fieldLabel(key: string): string {
  const words = key.replace(/_/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}
