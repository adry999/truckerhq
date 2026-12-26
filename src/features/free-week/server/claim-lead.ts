import "server-only";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { selectRows } from "@/server/db/select-rows";
import { serverEnv } from "@/server/env";
import { language, optionalEmail, requiredText, text, usPhone, withChecks } from "@/server/leads/fields";
import { sendEmail } from "@/server/messaging/email";
import { SITE_URL } from "@/shared/config/site";
import { detailsUrl } from "@/features/free-week/model/claim-url";
import { normalizeMcNumber } from "@/features/free-week/model/mc-number";
import { renderOfferEmail } from "./offer-email";

const mcNumber = () =>
  z.string().transform((v, ctx) => {
    const digits = normalizeMcNumber(v);
    if (!digits) {
      ctx.issues.push({ code: "custom", message: "Enter a valid MC number", input: v });
      return z.NEVER;
    }
    return digits;
  });

const pagePath = text(200).transform((v) => (v.startsWith("/") ? v : ""));

/** Replies to the offer email go to the team inbox, not the no-reply sender. */
function teamReplyTo(): string | undefined {
  return serverEnv().LEADS_NOTIFY_TO?.split(",")[0]?.trim() || undefined;
}

type ClaimDeps = {
  send?: typeof sendEmail;
  select?: typeof selectRows;
  newRef?: () => string;
  siteUrl?: string;
};

/**
 * `POST /api/free-week`: the banner's claim form. The offer is once per MC, but a repeat claim is
 * still saved and the visitor sees the same success screen; only the offer email is held back and
 * the team alert is marked. The optional marketing SMS consent is stored as evidence on the row;
 * the offer email does not depend on it.
 */
export function freeWeekClaimLead({
  send = sendEmail,
  select = selectRows,
  newRef = randomUUID,
  siteUrl = SITE_URL,
}: ClaimDeps = {}) {
  // The ref is made here, so the saved row, the team alert and the visitor's email share it.
  const schema = withChecks(
    z.object({
      mcNumber: requiredText(20),
      phone: requiredText(30),
      email: text(254),
      language: language(),
      pagePath,
      smsConsent: z.boolean().optional(),
      smsConsentVersion: z.string().max(32).optional(),
    }),
    { mcNumber: mcNumber(), phone: usPhone(), email: optionalEmail() },
  ).transform((claim) => ({ ...claim, ref: newRef() }));

  type Claim = z.output<typeof schema>;

  return {
    schema,
    table: "free_week_requests" as const,
    toRow: (c: Claim) => ({
      mc_number: c.mcNumber,
      phone: c.phone,
      email: c.email,
      language: c.language,
      page_path: c.pagePath,
      ref: c.ref,
    }),
    // shortcut: two claims for one MC sent at the same moment both pass; a unique index would close it.
    isRepeat: async (c: Claim) => {
      const found = await select("free_week_requests", {
        columns: ["id"],
        filters: { mc_number: { eq: c.mcNumber } },
        limit: 1,
      });
      if (!found.ok) {
        // Fail open: a real first claim must not lose its offer email.
        console.error(`[free-week] repeat MC check failed: ${found.reason}`);
        return false;
      }
      return found.rows.length > 0;
    },
    notify: async (c: Claim) => {
      if (!c.email) return;
      const { subject, html } = renderOfferEmail({
        locale: c.language,
        mcNumber: c.mcNumber,
        detailsUrl: detailsUrl(siteUrl, c.language, c.ref),
      });
      const replyTo = teamReplyTo();
      await send(c.email, subject, html, replyTo ? { replyTo } : {});
    },
    saveError: "Could not save request",
    alertLabel: "1 week free",
    smsConsent: true,
    notifyWithoutSmsConsent: true,
  };
}
