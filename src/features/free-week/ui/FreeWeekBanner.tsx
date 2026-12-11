"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { trackEvent } from "@/shared/client/analytics";
import { useConsentBannerShowing } from "@/shared/hooks/useConsentBannerShowing";
import type { Locale } from "@/shared/i18n/locale";
import { Button } from "@/shared/ui/Button";
import { cx } from "@/shared/ui/cx";
import { CloseIcon } from "@/shared/ui/icons";
import { FREE_WEEK_BANNER_COPY } from "@/features/free-week/data/free-week-copy";
import { showsFreeWeekBanner } from "@/features/free-week/model/visibility";
import { FreeWeekClaimForm } from "./FreeWeekClaimForm";
import { rememberFreeWeek, useFreeWeekDone } from "./useFreeWeekDone";
import { useScrolledPast } from "./useScrolledPast";

// Floats above MobileCtaBar, which publishes its height through useBodyInset. z-10 keeps it
// under the sticky header (z-20), so the open mobile menu covers it.
const POSITION = {
  bottom: "calc(var(--bottom-bar-height, 0px) + 0.75rem)",
  maxHeight: "calc(100dvh - var(--bottom-bar-height, 0px) - 1.5rem)",
};

/**
 * "First week free" offer: a small card fixed near the bottom of carrier pages. Appears after
 * half the page is scrolled, never as a full-screen interstitial, and yields to the cookie banner.
 * Remounts per page, so the scroll threshold applies to each page.
 */
export function FreeWeekBanner({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  return <FreeWeekCard key={pathname} locale={locale} pathname={pathname} />;
}

function FreeWeekCard({ locale, pathname }: { locale: Locale; pathname: string }) {
  const t = FREE_WEEK_BANNER_COPY[locale];
  const consentShowing = useConsentBannerShowing();
  const done = useFreeWeekDone();
  const [open, setOpen] = useState(false);
  const [closed, setClosed] = useState(false);
  const [claimed, setClaimed] = useState(false);

  const eligible = showsFreeWeekBanner(pathname) && !consentShowing && !closed && (!done || claimed);
  const scrolled = useScrolledPast(eligible);
  const visible = eligible && (scrolled || open);

  useEffect(() => {
    if (visible) trackEvent("free_week_banner_shown", { locale });
  }, [visible, locale]);

  if (!visible) return null;

  const close = () => {
    if (!claimed) rememberFreeWeek("dismissed");
    setClosed(true);
  };

  const closeButton = (
    <button
      type="button"
      onClick={close}
      aria-label={t.close}
      className={cx(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-md outline-offset-2",
        open ? "text-asphalt hover:bg-surface-muted" : "text-offwhite hover:bg-white/10",
      )}
    >
      <CloseIcon />
    </button>
  );

  return (
    <aside
      aria-label={t.region}
      style={POSITION}
      className={cx(
        "fixed inset-x-3 z-10 mx-auto max-w-md overflow-y-auto rounded-lg border-[1.5px] p-3 shadow-xl sm:left-auto sm:right-4 sm:mx-0 sm:w-[26rem]",
        open ? "border-asphalt bg-offwhite text-asphalt" : "border-amber bg-asphalt text-offwhite",
      )}
    >
      {open ? (
        <div className="flex flex-col gap-2">
          <div className="flex items-start justify-between gap-2">
            <h2 className="pt-1.5 font-display text-2xl font-extrabold uppercase leading-tight">{t.formTitle}</h2>
            {closeButton}
          </div>
          <FreeWeekClaimForm
            locale={locale}
            pagePath={pathname}
            onClaimed={() => {
              setClaimed(true);
              rememberFreeWeek("claimed");
              trackEvent("free_week_claim", { locale });
            }}
          />
        </div>
      ) : (
        <div className="grid grid-cols-[1fr_auto] items-center gap-2">
          <p className="text-sm font-semibold leading-snug">{t.line}</p>
          {closeButton}
          <Button
            wrap
            block
            className="col-span-2"
            onClick={() => {
              setOpen(true);
              trackEvent("free_week_banner_opened", { locale });
            }}
          >
            {t.claim}
          </Button>
        </div>
      )}
    </aside>
  );
}
