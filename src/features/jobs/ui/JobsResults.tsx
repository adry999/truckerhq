"use client";

import { getCopy, type Locale } from "@/shared/i18n/locale";
import { filterJobsByType } from "@/features/jobs/model/job-filters";
import type { JobWithScore } from "@/features/jobs/model/jobs.types";
import { JOBS_COPY } from "@/features/jobs/data/jobs-copy";
import { useSearchParam } from "@/shared/hooks/useSearchParam";
import { matchesQuery } from "@/features/jobs/model/search-query";
import { Notice } from "@/shared/ui/Notice";
import { EmptyState } from "@/shared/ui/EmptyState";
import { FilterChips } from "@/shared/ui/FilterChips";
import JobCard from "./JobCard";

const TYPES = ["All", "OTR", "REGIONAL", "LOCAL", "TEAM", "OWNER-OP"] as const;
const EQUIPMENT = ["All", "Dry van", "Reefer", "Flatbed", "Power only"] as const;

type JobsResultsProps = {
  lang: Locale;
  jobs: JobWithScore[];
};

export function JobsResultsView({
  lang,
  jobs,
  type,
  equip,
  q,
}: JobsResultsProps & { type: string; equip: string; q: string }) {
  const c = getCopy(JOBS_COPY, lang);

  const filtered = filterJobsByType(jobs, type).filter((j) => {
    if (equip !== "All" && j.equipment !== equip) return false;
    if (!matchesQuery(q, j.company, j.loc, j.title)) return false;
    return true;
  });

  const current: Record<string, string> = {};
  if (type !== "All") current.type = type;
  if (equip !== "All") current.equip = equip;
  if (q) current.q = q;

  return (
    <>
      <div className="flex flex-col gap-3 [mask-image:linear-gradient(to_right,black_calc(100%-32px),transparent)] md:[mask-image:none]">
        <FilterChips
          param="type"
          options={TYPES}
          current={current}
          basePath={c.basePath}
          label={c.jobTypeLabel}
          showLabel
        />
        <FilterChips
          param="equip"
          options={EQUIPMENT}
          current={current}
          basePath={c.basePath}
          label={c.equipmentLabel}
          showLabel
        />
      </div>

      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="font-display text-3xl font-extrabold md:text-4xl">{c.countLabel(filtered.length)}</h2>
        <span className="text-sm text-grey">
          {c.newestFirst} · {lang === "RU" ? "примеры вакансий" : "sample listings"}
        </span>
      </div>

      <Notice>{c.sampleNotice}</Notice>

      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((j) => (
          <JobCard
            key={j.slug}
            href={`/jobs/${j.slug}`}
            title={j.title}
            meta={`${j.company} · ${j.loc}`}
            pay={j.pay}
            payNote={j.payNote}
            posted={`${j.posted} · ${j.experience}`}
            score={j.score}
            healthLabel="Health"
            ctaLabel={c.viewJobLabel}
            sampleLabel={c.sampleBadge}
            tags={[
              { label: j.type, variant: "green" },
              { label: j.equipment.toUpperCase(), variant: "muted" },
              { label: j.home.toUpperCase(), variant: "muted" },
              ...(j.russian ? [{ label: c.ruSpokenBadge, variant: "outline" as const }] : []),
            ]}
          />
        ))}
      </div>

      {filtered.length === 0 && <EmptyState>{c.noResultsText}</EmptyState>}
    </>
  );
}

export default function JobsResults(props: JobsResultsProps) {
  const type = useSearchParam("type", "All");
  const equip = useSearchParam("equip", "All");
  const q = useSearchParam("q", "").trim();
  return <JobsResultsView {...props} type={type} equip={equip} q={q} />;
}
