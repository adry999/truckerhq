"use client";

import { useSearchParams } from "next/navigation";
import type { Locale } from "@/shared/i18n/locale";
import { parseClaimRef } from "@/features/free-week/model/claim-url";
import { FreeWeekDetailsForm } from "./FreeWeekDetailsForm";

/** Reads the claim `ref` from the offer email link. Render inside Suspense. */
export function FreeWeekDetailsFormFromUrl({ lang = "EN" }: { lang?: Locale }) {
  const claimRef = parseClaimRef(useSearchParams().get("ref"));
  return <FreeWeekDetailsForm key={claimRef ?? ""} lang={lang} claimRef={claimRef} />;
}
