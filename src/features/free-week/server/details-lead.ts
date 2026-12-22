import "server-only";
import { z } from "zod";
import { anyInput, language, optionalEmail, requiredText, text, usPhone, withChecks } from "@/server/leads/fields";
import { parseClaimRef } from "@/features/free-week/model/claim-url";
import { isContactMethod } from "@/features/free-week/model/contact-methods";

const MAX_TRUCKS = 500;

/** Optional: empty or nonsense -> null, otherwise a whole number from 1 to 500. */
const trucks = anyInput.transform((v) => {
  if (v === "" || v === null || v === undefined) return null;
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n >= 1 ? Math.min(n, MAX_TRUCKS) : null;
});

const schema = withChecks(
  z.object({
    ref: anyInput.transform(parseClaimRef),
    companyName: requiredText(150),
    dotOrMc: text(20),
    contactName: requiredText(100),
    phone: requiredText(30),
    email: text(254),
    contactMethod: anyInput.transform((v) => (isContactMethod(v) ? v : "")),
    bestTime: text(100),
    trucks,
    notes: text(2000),
    language: language(),
  }),
  { phone: usPhone(), email: optionalEmail() },
).superRefine((d, ctx) => {
  if (d.contactMethod === "email" && !d.email) {
    ctx.addIssue({ code: "custom", path: ["email"], message: "Enter your email so we can write to you" });
  }
});

/** `POST /api/free-week-details`: company details sent from the link in the offer email. */
export const freeWeekDetailsLead = {
  schema,
  table: "free_week_details" as const,
  toRow: (d: z.output<typeof schema>) => ({
    ref: d.ref,
    company_name: d.companyName,
    dot_or_mc: d.dotOrMc,
    contact_name: d.contactName,
    phone: d.phone,
    email: d.email,
    contact_method: d.contactMethod,
    best_time: d.bestTime,
    trucks: d.trucks,
    notes: d.notes,
    language: d.language,
  }),
  saveError: "Could not save details",
  alertLabel: "1 week free: company details",
};
