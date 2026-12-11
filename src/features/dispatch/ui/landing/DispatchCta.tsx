import type { Locale } from "@/shared/i18n/locale";
import { CallLink } from "@/shared/ui/CallLink";
import Link from "next/link";
import type { DispatchCopy } from "@/features/dispatch/data/dispatch-copy";

export function DispatchCta({ c, lang = "EN", placement = "dispatch_cta" }: { c: DispatchCopy; lang?: Locale; placement?: string }) {
  return (
    <section className="px-4 pb-14 sm:px-6 md:pb-24">
      <div className="mx-auto max-w-5xl rounded-[24px] bg-green p-2">
        <div className="flex flex-wrap items-center justify-between gap-7 rounded-xl border-2 border-white/75 px-6 py-10 text-offwhite sm:px-12 sm:py-14">
          <div className="flex max-w-xl flex-col gap-3">
            <div className="font-display text-[15px] font-bold tracking-[.16em] text-amber-on-green">{c.ctaEyebrow}</div>
            <h2 className="font-display text-5xl font-extrabold leading-[0.95] md:text-6xl">{c.ctaHeading}</h2>
            <p className="text-lg leading-relaxed text-on-green">{c.ctaBody}</p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:min-w-[280px]">
            <Link
              href={c.startHref}
              className="flex min-h-[60px] items-center justify-center rounded-xl bg-amber px-7 py-2 text-center font-display text-xl leading-tight sm:text-2xl font-extrabold uppercase tracking-[.05em] text-asphalt hover:bg-amber-hover"
            >
              {c.ctaStart}
            </Link>
            <CallLink
              placement={placement}
              lang={lang}
              className="flex min-h-[60px] items-center justify-center rounded-xl border-2 border-offwhite px-6 py-2 text-center font-display text-xl leading-tight sm:text-2xl font-extrabold uppercase tracking-[.05em] text-offwhite hover:bg-offwhite hover:text-asphalt"
            >
              {c.ctaCall}
            </CallLink>
          </div>
        </div>
      </div>
    </section>
  );
}
