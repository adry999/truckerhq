"use client";

import { filterJobsByType } from "@/features/jobs/model/job-filters";
import type { CityJob } from "@/features/jobs/model/jobs.types";
import { useSearchParam } from "@/shared/hooks/useSearchParam";
import { Button } from "@/shared/ui/Button";
import { EmptyState } from "@/shared/ui/EmptyState";
import { Notice } from "@/shared/ui/Notice";
import JobCard from "./JobCard";

type CityJobsListProps = {
  jobs: CityJob[];
  cityName: string;
};

export function CityJobsListView({ jobs, cityName, type }: CityJobsListProps & { type: string }) {
  const filtered = filterJobsByType(jobs, type);

  return (
    <div className="flex flex-col gap-4">
      {filtered.some((j) => j.sample) && (
        <Notice>
          These are sample jobs. Employers and offers are illustrative. Get matched and a Trucker HQ recruiter will
          call you about real openings in {cityName}.
        </Notice>
      )}
      {filtered.map((j) => (
        <JobCard
          key={`${j.title}-${j.company}`}
          title={j.title}
          meta={`${j.company} · ${j.loc} · ${j.home}`}
          pay={j.pay}
          posted={j.posted}
          sampleLabel={j.sample ? "SAMPLE" : undefined}
          tags={[
            { label: j.type, variant: "green" },
            { label: j.equipment, variant: "muted" },
          ]}
        />
      ))}
      <Button href="/jobs" size="lg" className="sm:w-fit">
        Get matched in {cityName}
      </Button>
      {filtered.length === 0 && (
        <EmptyState>
          No {type} jobs in {cityName} right now. Try all jobs.
        </EmptyState>
      )}
    </div>
  );
}

export default function CityJobsList(props: CityJobsListProps) {
  return <CityJobsListView {...props} type={useSearchParam("type", "All")} />;
}
