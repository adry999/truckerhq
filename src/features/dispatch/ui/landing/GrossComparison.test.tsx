// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { GrossComparison } from "./GrossComparison";

describe("GrossComparison", () => {
  it("compares 8% and 6% dispatchers with our 3% on the default $8,000 week", () => {
    render(<GrossComparison />);
    expect(screen.getByText("8% dispatcher").nextElementSibling).toHaveTextContent("$640");
    expect(screen.getByText("6% dispatcher").nextElementSibling).toHaveTextContent("$480");
    const ours = screen.getByText("Trucker HQ, 3%");
    expect(ours.nextElementSibling).toHaveTextContent("$240");
    expect(ours.nextElementSibling?.nextElementSibling).toHaveTextContent("$12,000");
  });
});
