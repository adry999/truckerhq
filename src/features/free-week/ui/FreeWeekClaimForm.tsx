"use client";

import { useEffect, useRef, useState } from "react";
import { useFormSubmit } from "@/shared/hooks/useFormSubmit";
import { useTurnstile } from "@/shared/hooks/useTurnstile";
import { MARKETING_SMS_CONSENT_TEXT, MARKETING_SMS_CONSENT_VERSION } from "@/shared/config/sms-consent";
import type { Locale } from "@/shared/i18n/locale";
import { Button } from "@/shared/ui/Button";
import { Field, TextInput } from "@/shared/ui/Field";
import { FormError, Honeypot } from "@/shared/ui/form-bits";
import { SmsConsent } from "@/shared/ui/SmsConsent";
import { CheckIcon } from "@/shared/ui/icons";
import { Turnstile } from "@/shared/ui/Turnstile";
import { FREE_WEEK_BANNER_COPY } from "@/features/free-week/data/free-week-copy";
import { Disclosure } from "./Disclosure";

const FIELDS = ["mcNumber", "phone", "email"] as const;

export function FreeWeekClaimForm({
  locale,
  pagePath,
  onClaimed,
}: {
  locale: Locale;
  pagePath: string;
  onClaimed: () => void;
}) {
  const t = FREE_WEEK_BANNER_COPY[locale];
  const [mcNumber, setMcNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [marketingSms, setMarketingSms] = useState(false);
  const mcRef = useRef<HTMLInputElement>(null);
  const turnstile = useTurnstile();

  const { status, error, fieldErrors, clearFieldError, onSubmit, successRef } = useFormSubmit({
    endpoint: "/api/free-week",
    buildBody: () => ({
      mcNumber,
      phone,
      email,
      language: locale,
      pagePath,
      smsConsent: marketingSms,
      smsConsentVersion: MARKETING_SMS_CONSENT_VERSION,
    }),
    onSuccess: onClaimed,
    turnstile,
    knownFields: FIELDS,
    genericError: t.genericError,
  });

  // The form opens on "Claim": start typing right away.
  useEffect(() => mcRef.current?.focus(), []);

  if (status === "sent") {
    return (
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green text-offwhite">
          <CheckIcon size={20} />
        </span>
        <div className="flex flex-col gap-1">
          <h3
            ref={successRef}
            tabIndex={-1}
            className="font-display text-2xl font-extrabold uppercase leading-tight text-green outline-none"
          >
            {t.sentTitle}
          </h3>
          <p className="text-sm leading-relaxed">{t.sentBody}</p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3" noValidate>
      <Honeypot />
      <p className="text-sm leading-relaxed text-ink-2">{t.terms}</p>
      <Field label={t.mcLabel} required requiredSuffix={t.requiredSuffix} error={fieldErrors.mcNumber && t.errors.mcNumber}>
        <TextInput
          ref={mcRef}
          required
          name="mcNumber"
          inputMode="numeric"
          autoComplete="off"
          maxLength={20}
          value={mcNumber}
          onChange={(e) => {
            setMcNumber(e.target.value);
            clearFieldError("mcNumber");
          }}
          placeholder={t.mcPlaceholder}
        />
      </Field>
      <Field label={t.phoneLabel} required requiredSuffix={t.requiredSuffix} error={fieldErrors.phone && t.errors.phone}>
        <TextInput
          required
          type="tel"
          name="phone"
          autoComplete="tel"
          inputMode="tel"
          maxLength={30}
          value={phone}
          onChange={(e) => {
            setPhone(e.target.value);
            clearFieldError("phone");
          }}
          placeholder={t.phonePlaceholder}
        />
      </Field>
      <Field label={t.emailLabel} hint={<span className="text-meta text-grey">{t.emailHint}</span>} error={fieldErrors.email && t.errors.email}>
        <TextInput
          type="email"
          name="email"
          autoComplete="email"
          maxLength={254}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            clearFieldError("email");
          }}
        />
      </Field>
      <SmsConsent
        checked={marketingSms}
        onChange={setMarketingSms}
        locale={locale}
        text={MARKETING_SMS_CONSENT_TEXT[locale]}
      />
      <Turnstile controller={turnstile} locale={locale} />
      <Button type="submit" block wrap disabled={status === "submitting"}>
        {status === "submitting" ? t.submitting : t.submit}
      </Button>
      <FormError message={error} />
      <Disclosure copy={t.disclosure} className="text-xs leading-relaxed text-grey" />
    </form>
  );
}
