import { PHONE_DISPLAY, PHONE_HREF, PHONE_IS_PLACEHOLDER } from "@/shared/config/contact";
import { SITE_HOST } from "@/shared/config/site";

export const CONTACT_EMAIL = `hello@${SITE_HOST}`;

export const FACTS = [
  { label: "Languages", value: "English · Русский" },
];

export const TEAM: { name: string; role: string; note: string }[] = [];

// Office (same number as dispatch) and Telegram/WhatsApp (no handle yet) come back
// once they have real values of their own.
export const CONTACTS = [
  ...(PHONE_IS_PLACEHOLDER
    ? []
    : [{ label: "Dispatch, 24/7", value: PHONE_DISPLAY, note: "Call or text", href: PHONE_HREF }]),
  {
    label: "Email",
    value: CONTACT_EMAIL,
    note: "Reply same day",
    href: `mailto:${CONTACT_EMAIL}`,
  },
];
