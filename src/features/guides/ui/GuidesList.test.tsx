// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams() }));

import { GUIDES } from "@/features/guides/data/guides";
import { FEATURED_SLUG, hasGuideBody } from "@/features/guides/model/guides";
import { GuidesListView } from "./GuidesList";

describe("GuidesListView", () => {
  it("links only published guides and lists drafts as Coming soon", () => {
    render(<GuidesListView cat="All" />);
    const listed = GUIDES.filter((g) => g.slug !== FEATURED_SLUG);
    const drafts = listed.filter((g) => !hasGuideBody(g));
    expect(screen.getAllByText("COMING SOON")).toHaveLength(drafts.length);
    for (const g of drafts) {
      expect(screen.getByText(g.title).closest("a")).toBeNull();
    }
    for (const g of listed.filter(hasGuideBody)) {
      expect(screen.getByText(g.title).closest("a")).toHaveAttribute("href", `/guides/${g.slug}`);
    }
  });
});
