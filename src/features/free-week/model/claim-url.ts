import type { Locale } from "@/shared/i18n/locale";

export const DETAILS_PATH: Record<Locale, string> = { EN: "/free-week", RU: "/ru/free-week" };

/** Absolute link to the details form, carrying the claim's reference. */
export function detailsUrl(siteUrl: string, locale: Locale, ref: string): string {
  return `${siteUrl}${DETAILS_PATH[locale]}?ref=${encodeURIComponent(ref)}`;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The `ref` from the URL when it is a claim id, otherwise null. */
export function parseClaimRef(value: unknown): string | null {
  return typeof value === "string" && UUID.test(value.trim()) ? value.trim().toLowerCase() : null;
}
