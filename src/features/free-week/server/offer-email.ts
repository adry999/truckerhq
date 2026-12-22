import "server-only";
import { escapeHtml } from "@/server/messaging/html";
import type { Locale } from "@/shared/i18n/locale";
import { OFFER_EMAIL_COPY } from "@/features/free-week/data/offer-email-copy";

// Email clients ignore CSS variables and classes: brand colours (globals.css) are inlined.
type OfferEmailInput = { locale: Locale; mcNumber: string; detailsUrl: string };

const paragraph = (text: string) => `<p style="margin:0 0 16px">${escapeHtml(text)}</p>`;

/** Subject and HTML body of the automatic free-week offer email. Every dynamic value is escaped. */
export function renderOfferEmail({ locale, mcNumber, detailsUrl }: OfferEmailInput): {
  subject: string;
  html: string;
} {
  const c = OFFER_EMAIL_COPY[locale];
  const url = escapeHtml(detailsUrl);
  const terms = c.terms.map((term) => `<li>${escapeHtml(term)}</li>`).join("");
  const html = [
    `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#16181b;max-width:560px">`,
    paragraph(c.greeting),
    paragraph(c.thanks.replace("{mc}", mcNumber)),
    paragraph(c.termsHeading),
    `<ul style="margin:0 0 16px;padding-left:20px">${terms}</ul>`,
    paragraph(c.ask),
    `<p style="margin:0 0 16px"><a href="${url}" style="display:inline-block;background:#f2a900;color:#16181b;font-weight:bold;padding:12px 20px;border-radius:8px;text-decoration:none">${escapeHtml(c.button)}</a></p>`,
    `<p style="margin:0 0 16px;font-size:14px">${escapeHtml(c.fallback)}<br><a href="${url}">${url}</a></p>`,
    paragraph(c.closing),
    `<p style="margin:0">${escapeHtml(c.signature)}</p>`,
    `</div>`,
  ].join("");
  return { subject: c.subject, html };
}
