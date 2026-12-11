"use client";

import { getCopy, type Locale } from "@/shared/i18n/locale";
import { JOBS_COPY } from "@/features/jobs/data/jobs-copy";
import { useSearchParam } from "@/shared/hooks/useSearchParam";

type JobsSearchFormViewProps = { lang: Locale; q: string; type?: string; equip?: string };

export function JobsSearchFormView({ lang, q, type = "All", equip = "All" }: JobsSearchFormViewProps) {
  const c = getCopy(JOBS_COPY, lang);

  return (
    <form
      action={c.basePath}
      className="flex max-w-3xl flex-col gap-1.5 rounded-lg border-[3px] border-amber bg-white p-1.5 sm:flex-row"
    >
      {type !== "All" && <input type="hidden" name="type" value={type} />}
      {equip !== "All" && <input type="hidden" name="equip" value={equip} />}
      <input
        name="q"
        type="search"
        enterKeyHint="search"
        defaultValue={q}
        aria-label={c.searchAriaLabel}
        placeholder={c.searchPlaceholder}
        className="min-h-[58px] flex-1 border-0 bg-transparent px-3.5 font-sans text-lg text-asphalt outline-none"
      />
      <button
        type="submit"
        className="min-h-[58px] rounded bg-amber px-8 font-display text-xl font-extrabold uppercase tracking-[.05em] text-asphalt"
      >
        {c.searchButton}
      </button>
    </form>
  );
}

export default function JobsSearchForm({ lang }: { lang: Locale }) {
  return (
    <JobsSearchFormView
      lang={lang}
      q={useSearchParam("q", "").trim()}
      type={useSearchParam("type", "All")}
      equip={useSearchParam("equip", "All")}
    />
  );
}
