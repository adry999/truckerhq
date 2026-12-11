import { describe, it, expect } from "vitest";
import { JOBS } from "@/features/jobs";
import { findCarrier } from "@/features/carriers";

describe("jobs and carriers integrity", () => {
  it("a job's carrierSlug resolves to the carrier named in the job", () => {
    for (const job of JOBS) {
      if (!job.carrierSlug) continue;
      const carrier = findCarrier(job.carrierSlug);
      expect(carrier, `job ${job.slug} -> carrier ${job.carrierSlug}`).toBeDefined();
      expect(carrier?.name, `job ${job.slug}`).toBe(job.company);
    }
  });
});
