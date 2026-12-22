import type { Locale } from "@/shared/i18n/locale";
import { CheckIcon } from "@/shared/ui/icons";
import { FREE_WEEK_DETAILS_COPY } from "@/features/free-week/data/free-week-copy";

export function FreeWeekDetailsHero({ lang = "EN" }: { lang?: Locale }) {
  const t = FREE_WEEK_DETAILS_COPY[lang];
  return (
    <section className="bg-asphalt text-offwhite">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-10 sm:px-6 md:py-14">
        <h1 className="font-display text-5xl font-extrabold uppercase leading-[0.9] sm:text-6xl md:text-7xl">
          {t.title}
        </h1>
        <p className="max-w-xl text-lg leading-relaxed text-on-dark">{t.intro}</p>
        <div className="flex flex-col gap-2">
          <h2 className="font-display text-xl font-extrabold uppercase tracking-[.04em] text-amber">
            {t.termsHeading}
          </h2>
          <ul className="flex flex-col gap-1.5">
            {t.terms.map((term) => (
              <li key={term} className="flex items-center gap-2 text-base">
                <CheckIcon className="shrink-0 text-amber" />
                {term}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="road-line h-1.5" />
    </section>
  );
}
