import { SMS_CONSENT_TEXT } from "@/shared/config/sms-consent";
import type { Locale } from "@/shared/i18n/locale";

/**
 * Unchecked by default. Optional unless the form's whole purpose is SMS (`required`).
 * `text` replaces the default wording, e.g. for marketing texts.
 */
export function SmsConsent({
  checked,
  onChange,
  required,
  locale = "EN",
  text,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  required?: boolean;
  locale?: Locale;
  text?: string;
}) {
  return (
    <label className="flex items-start gap-2.5 text-meta leading-relaxed text-grey">
      <input
        type="checkbox"
        name="smsConsent"
        required={required}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-5 w-5 shrink-0 accent-green"
      />
      {text ?? SMS_CONSENT_TEXT[locale]}
    </label>
  );
}
