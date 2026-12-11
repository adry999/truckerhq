import { DISPATCH_RATE, MARKET_RATE_HIGH, MARKET_RATE_LOW } from "@/shared/config/pricing";
import { ButtonRow } from "@/shared/ui/ButtonRow";
import { Button, buttonClass } from "@/shared/ui/Button";
import type { Locale } from "@/shared/i18n/locale";
import { CallLink } from "@/shared/ui/CallLink";
import type { HomeCopy } from "@/features/home/data/home-copy";

const EXAMPLE_GROSS = 8000;

function money(n: number) {
  return "$" + Math.round(n).toLocaleString("en-US");
}

export function HomePricing({ c, lang = "EN" }: { c: HomeCopy; lang?: Locale }) {
  return (
    <section className="bg-asphalt text-offwhite">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 md:py-24">
        <div className="flex flex-col gap-5">
          <div className="font-display text-[15px] font-bold tracking-[.16em] text-amber">{c.pricingEyebrow}</div>
          <h2 className="font-display text-4xl font-extrabold leading-[0.95] md:text-6xl">
            {c.pricingHeadingLine1}
            <br />
            {c.pricingHeadingLine2}
          </h2>
          <p className="max-w-lg text-lg leading-relaxed text-on-dark">{c.pricingBody}</p>
          <ButtonRow className="mt-2">
            <Button href={c.pricingCtaHref} size="lg">
              {c.pricingCtaLabel}
            </Button>
            <CallLink placement="home_pricing" lang={lang} className={buttonClass({ variant: "outlineLight", size: "lg" })}>
              {c.callLabel}
            </CallLink>
          </ButtonRow>
        </div>
        <div className="rounded-[10px] bg-green p-1.5 md:self-start">
          <div className="flex flex-col gap-[18px] rounded-md border-[1.5px] border-white/70 p-6">
            <div className="font-display text-[15px] font-bold tracking-[.14em] text-amber-on-green">{c.exampleEyebrow}</div>
            {[
              { label: c.exampleHighLabel, rate: MARKET_RATE_HIGH, ours: false },
              { label: c.exampleLowLabel, rate: MARKET_RATE_LOW, ours: false },
              { label: c.exampleOursLabel, rate: DISPATCH_RATE, ours: true },
            ].map((row) => (
              <div key={row.label} className="flex items-baseline justify-between gap-3 border-b border-white/25 pb-4">
                <span className={row.ours ? "text-base font-semibold text-amber-on-green" : "text-base"}>{row.label}</span>
                <span className={`font-display text-4xl font-extrabold tabular-nums ${row.ours ? "text-amber-on-green" : ""}`}>
                  {money(EXAMPLE_GROSS * row.rate)}
                </span>
              </div>
            ))}
            <div className="text-sm leading-relaxed text-on-green-muted">{c.exampleFooter}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
