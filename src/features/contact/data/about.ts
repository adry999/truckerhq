import { PHONE_DISPLAY, PHONE_HREF } from "@/shared/config/contact";
import { SITE_HOST } from "@/shared/config/site";

export const CONTACT_EMAIL = `hello@${SITE_HOST}`;

export const FACTS = [
  { label: "Languages", value: "English · Русский" },
];

export const TEAM: { name: string; role: string; note: string }[] = [];

export const CONTACTS = [
  {
    label: "Dispatch, 24/7",
    value: PHONE_DISPLAY,
    note: "Call or text",
    href: PHONE_HREF,
  },
  {
    label: "Office",
    value: PHONE_DISPLAY,
    note: "Mon–Fri 9–6 CT",
    href: PHONE_HREF,
  },
  {
    label: "Email",
    value: CONTACT_EMAIL,
    note: "Reply same day",
    href: `mailto:${CONTACT_EMAIL}`,
  },
  {
    label: "Telegram / WhatsApp",
    value: "@truckerhq",
    note: "EN · RU",
    href: "#",
  },
];
