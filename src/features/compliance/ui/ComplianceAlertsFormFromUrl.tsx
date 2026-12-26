"use client";

import { useSearchParams } from "next/navigation";
import type { Locale } from "@/shared/i18n/locale";
import ComplianceAlertsForm from "./ComplianceAlertsForm";

/** Prefills the DOT from `?dot=` (the "Join the waitlist" link on a carrier profile). Render inside Suspense. */
export function ComplianceAlertsFormFromUrl({ lang = "EN" }: { lang?: Locale }) {
  const dot = (useSearchParams().get("dot") ?? "").replace(/\D/g, "").slice(0, 8);
  return <ComplianceAlertsForm key={dot} lang={lang} initialDot={dot} />;
}
