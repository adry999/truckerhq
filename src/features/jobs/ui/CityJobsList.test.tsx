// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { CityJob } from "@/features/jobs/model/jobs.types";
import { CityJobsListView } from "./CityJobsList";

const JOBS: CityJob[] = [
  { title: "OTR Driver", company: "Acme", loc: "Marietta, GA", type: "OTR", equipment: "DRY VAN", pay: "$0.65/mi", home: "Weekly", posted: "Today", sample: true },
];

describe("CityJobsListView", () => {
  it("marks sample jobs and shows one match CTA instead of per-card links", () => {
    render(<CityJobsListView jobs={JOBS} cityName="Atlanta, GA" type="All" />);
    expect(screen.getByText("SAMPLE")).toBeTruthy();
    expect(screen.getByRole("note").textContent).toContain("sample jobs");
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0].textContent).toBe("Get matched in Atlanta, GA");
  });

  it("does not mention job alerts when empty", () => {
    render(<CityJobsListView jobs={JOBS} cityName="Atlanta, GA" type="LOCAL" />);
    expect(screen.queryByText(/alert/i)).toBeNull();
  });
});
