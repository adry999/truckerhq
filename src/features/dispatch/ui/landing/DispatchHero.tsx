import { DISPATCH_PERCENT } from "@/shared/config/pricing";
import { buttonClass } from "@/shared/ui/Button";
import { ButtonRow } from "@/shared/ui/ButtonRow";
import Image from "next/image";
import Link from "next/link";
import heroImage from "@/assets/images/dispatch-hero.jpg";
import type { Locale } from "@/shared/i18n/locale";
import { CallLink } from "@/shared/ui/CallLink";
import type { DispatchCopy } from "@/features/dispatch/data/dispatch-copy";

export function DispatchHero({ c, lang = "EN" }: { c: DispatchCopy; lang?: Locale }) {
  return (
    <section className="relative overflow-hidden bg-asphalt text-offwhite">
      <div className="absolute inset-0">
        <Image
          src={heroImage}
          alt={c.heroAlt}
          fill
          loading="eager"
          fetchPriority="high"
          className="object-cover"
          sizes="100vw"
        />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[rgba(22,24,27,.94)] via-[rgba(22,24,27,.7)] to-[rgba(22,24,27,.35)]" />
      <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 md:items-center md:py-28 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="flex flex-col gap-5">
          <h1 className="font-display text-5xl font-extrabold uppercase leading-[0.9] sm:text-6xl lg:text-[80px]">
            {c.h1Line1}
            <br />
            <span className="text-amber lg:whitespace-nowrap">{c.h1Line2}</span>
          </h1>
          <p className="max-w-lg text-lg leading-relaxed text-on-dark md:text-xl">{c.heroBody}</p>
          <ButtonRow>
            <Link href={c.startHref} className={buttonClass({ size: "lg" })}>
              {c.ctaStart}
            </Link>
            <CallLink placement="dispatch_hero" lang={lang} className={buttonClass({ variant: "outlineLight", size: "lg" })}>
              {c.ctaCall}
            </CallLink>
          </ButtonRow>
        </div>
        <div className="justify-self-end w-full max-w-[420px] rounded-[10px] bg-green p-1.5">
          <div className="flex flex-col gap-3.5 rounded-md border-[1.5px] border-white/70 p-6">
            <div className="font-display text-[15px] font-bold tracking-[.14em] text-amber-on-green">
              {c.cardEyebrow}
            </div>
            <div className="h-1 bg-[repeating-linear-gradient(90deg,#F2A900_0_24px,transparent_24px_40px)]" />
            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <div className="font-display text-3xl font-extrabold">24/7</div>
                <div className="text-sm text-on-green-muted">{c.statTimezone}</div>
              </div>
              <div>
                <div className="font-display text-3xl font-extrabold">{DISPATCH_PERCENT}</div>
                <div className="text-sm text-on-green-muted">{c.statGross}</div>
              </div>
              <div>
                <div className="font-display text-3xl font-extrabold">EN · RU</div>
                <div className="text-sm text-on-green-muted">{c.statDispatchers}</div>
              </div>
              <div>
                <div className="font-display text-3xl font-extrabold">{c.statNoticeValue}</div>
                <div className="text-sm text-on-green-muted">{c.statNoticeLabel}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="road-line relative h-1.5" />
    </section>
  );
}
