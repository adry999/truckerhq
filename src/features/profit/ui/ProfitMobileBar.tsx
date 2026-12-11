"use client";

import { useRef } from "react";
import { useBodyInset } from "@/shared/hooks/useBodyInset";
import { getCopy, type Locale } from "@/shared/i18n/locale";
import { PROFIT_COPY } from "../data/profit-copy";
import type { ProfitResult } from "../model/profit";

/** Phone-only bottom bar: the live profit per mile, linking down to the full result. */
export function ProfitMobileBar({ result, lang = "EN" }: { result: ProfitResult; lang?: Locale }) {
  const { bar } = getCopy(PROFIT_COPY, lang);
  const ref = useRef<HTMLDivElement>(null);
  useBodyInset(ref, true);

  const known = result.totalMiles > 0 && result.missing.length === 0;
  const value = known
    ? (result.perMile < 0 ? "−$" : "$") + Math.abs(result.perMile).toFixed(2)
    : "—";

  return (
    <div
      ref={ref}
      className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-white/15 bg-asphalt px-4 py-2.5 text-offwhite lg:hidden"
    >
      <div className="flex flex-col">
        <span className="font-display text-[13px] font-bold tracking-[.14em] text-on-dark-muted">{bar.label}</span>
        <span className="font-display text-3xl font-extrabold tabular-nums">{value}</span>
      </div>
      <a
        href="#result"
        className="flex h-12 items-center justify-center rounded-[10px] bg-amber px-5 font-display text-xl font-extrabold text-asphalt hover:bg-amber-hover"
      >
        {bar.view}
      </a>
    </div>
  );
}
