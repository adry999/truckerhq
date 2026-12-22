export const CONTACT_METHODS = ["call", "text", "email", "whatsapp", "telegram"] as const;
export type ContactMethod = (typeof CONTACT_METHODS)[number];

export function isContactMethod(value: unknown): value is ContactMethod {
  return typeof value === "string" && (CONTACT_METHODS as readonly string[]).includes(value);
}
