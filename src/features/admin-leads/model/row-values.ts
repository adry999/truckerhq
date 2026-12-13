/** A row as read from Supabase: untyped JSON, so every read is defensive. */
export type LeadRow = Record<string, unknown>;

/** A string or number column as trimmed text; anything else is empty. */
export function text(row: LeadRow, key: string): string {
  const value = row[key];
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return "";
}

/** An array column as a comma-separated list. */
export function list(row: LeadRow, key: string): string {
  const value = row[key];
  return Array.isArray(value) ? value.filter((v) => v !== "" && v != null).join(", ") : "";
}

/** Joins the non-empty parts. */
export function join(parts: readonly string[], separator = " · "): string {
  return parts.filter(Boolean).join(separator);
}

export function clip(value: string, max = 120): string {
  const flat = value.replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max - 1).trimEnd()}…` : flat;
}

/** The numeric row id, or null for anything that is not a positive integer. */
export function rowId(row: LeadRow): number | null {
  const id = row["id"];
  return typeof id === "number" && Number.isSafeInteger(id) && id > 0 ? id : null;
}

const prefixed = (prefix: string, value: string) => (value ? `${prefix} ${value}` : "");
export const mc = (value: string) => prefixed("MC", value);
export const dot = (value: string) => prefixed("DOT", value);
