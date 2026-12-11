"use client";

import { useState } from "react";
import { trackEvent } from "@/shared/client/analytics";
import { useFormSubmit } from "@/shared/hooks/useFormSubmit";
import { useTurnstile } from "@/shared/hooks/useTurnstile";
import type { Locale } from "@/shared/i18n/locale";
import { Button } from "@/shared/ui/Button";
import { Field, TextArea, TextInput } from "@/shared/ui/Field";
import { FormError, Honeypot } from "@/shared/ui/form-bits";
import { CheckIcon } from "@/shared/ui/icons";
import { Segmented } from "@/shared/ui/Segmented";
import { Turnstile } from "@/shared/ui/Turnstile";
import { FREE_WEEK_DETAILS_COPY } from "@/features/free-week/data/free-week-copy";
import { CONTACT_METHODS, type ContactMethod } from "@/features/free-week/model/contact-methods";
import { Disclosure } from "./Disclosure";

const FIELDS = ["companyName", "contactName", "phone", "email"] as const;

type TextFields = {
  companyName: string;
  dotOrMc: string;
  contactName: string;
  phone: string;
  email: string;
  bestTime: string;
  trucks: string;
  notes: string;
};

const EMPTY: TextFields = {
  companyName: "",
  dotOrMc: "",
  contactName: "",
  phone: "",
  email: "",
  bestTime: "",
  trucks: "",
  notes: "",
};

/** Company details for the free week. `claimRef` links them to the claim from the offer email. */
export function FreeWeekDetailsForm({ lang = "EN", claimRef }: { lang?: Locale; claimRef: string | null }) {
  const t = FREE_WEEK_DETAILS_COPY[lang];
  const [values, setValues] = useState<TextFields>(EMPTY);
  const [contactMethod, setContactMethod] = useState<ContactMethod>("call");
  const turnstile = useTurnstile();

  const { status, error, fieldErrors, clearFieldError, onSubmit, successRef } = useFormSubmit({
    endpoint: "/api/free-week-details",
    buildBody: () => ({ ...values, contactMethod, ref: claimRef ?? "", language: lang }),
    onSuccess: () => trackEvent("free_week_details", { contact_method: contactMethod }),
    turnstile,
    knownFields: FIELDS,
    genericError: t.genericError,
  });

  const input = (key: keyof TextFields) => ({
    name: key,
    value: values[key],
    onChange: (e: { target: { value: string } }) => {
      const value = e.target.value;
      setValues((current) => ({ ...current, [key]: value }));
      clearFieldError(key);
    },
  });

  if (status === "sent") {
    return (
      <div className="flex flex-col items-start gap-3 rounded-lg border-[1.5px] border-green bg-green-tint p-7">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-green text-offwhite">
          <CheckIcon size={24} />
        </span>
        <h2
          ref={successRef}
          tabIndex={-1}
          className="font-display text-3xl font-extrabold uppercase leading-tight text-green outline-none"
        >
          {t.sentTitle}
        </h2>
        <p className="text-base leading-relaxed">{t.sentBody}</p>
      </div>
    );
  }

  const required = { required: true, requiredSuffix: t.requiredSuffix };

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="flex flex-col gap-[18px] rounded-lg border-[1.5px] border-border bg-offwhite p-6"
    >
      <Honeypot />
      <h2 className="font-display text-3xl font-extrabold uppercase">{t.formTitle}</h2>

      <Field label={t.companyName} {...required} error={fieldErrors.companyName && t.errors.companyName}>
        <TextInput {...input("companyName")} required autoComplete="organization" maxLength={150} />
      </Field>
      <Field label={t.dotOrMc}>
        <TextInput {...input("dotOrMc")} maxLength={20} placeholder={t.dotOrMcPlaceholder} />
      </Field>
      <Field label={t.contactName} {...required} error={fieldErrors.contactName && t.errors.contactName}>
        <TextInput {...input("contactName")} required autoComplete="name" maxLength={100} />
      </Field>
      <Field label={t.phone} {...required} error={fieldErrors.phone && t.errors.phone}>
        <TextInput
          {...input("phone")}
          required
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          maxLength={30}
          placeholder={t.phonePlaceholder}
        />
      </Field>
      <Field
        label={t.email}
        required={contactMethod === "email"}
        requiredSuffix={t.requiredSuffix}
        error={fieldErrors.email && t.errors.email}
      >
        <TextInput {...input("email")} type="email" autoComplete="email" maxLength={254} />
      </Field>

      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">{t.contactMethod}</span>
        <Segmented
          options={CONTACT_METHODS}
          labels={t.methods}
          value={contactMethod}
          onChange={(v) => {
            setContactMethod(v as ContactMethod);
            clearFieldError("email");
          }}
          label={t.contactMethod}
        />
      </div>

      <Field label={t.bestTime}>
        <TextInput {...input("bestTime")} maxLength={100} placeholder={t.bestTimePlaceholder} />
      </Field>
      <Field label={t.trucks}>
        <TextInput {...input("trucks")} type="number" inputMode="numeric" min={1} max={500} />
      </Field>
      <Field label={t.notes}>
        <TextArea {...input("notes")} rows={3} maxLength={2000} placeholder={t.notesPlaceholder} />
      </Field>

      <Turnstile controller={turnstile} locale={lang} />
      <Button type="submit" size="lg" block wrap disabled={status === "submitting"}>
        {status === "submitting" ? t.submitting : t.submit}
      </Button>
      <FormError message={error} />
      <Disclosure copy={t.disclosure} className="text-[13px] text-grey" />
    </form>
  );
}
