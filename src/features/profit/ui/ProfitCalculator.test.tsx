// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ProfitCalculator } from "./ProfitCalculator";

async function setField(label: string, value: string) {
  const input = screen.getByLabelText(new RegExp(`^${label}`));
  await userEvent.clear(input);
  await userEvent.type(input, value);
}

describe("ProfitCalculator", () => {
  it("renders every input with its label", () => {
    render(<ProfitCalculator />);
    for (const label of ["Load pay", "Loaded miles", "Deadhead miles", "Diesel price", "Fuel economy", "Miles per week"]) {
      expect(screen.getByLabelText(new RegExp(`^${label}`))).toBeInTheDocument();
    }
  });

  it("shows the example profit per mile by default", () => {
    render(<ProfitCalculator />);
    expect(screen.getAllByText("$0.78")).toHaveLength(2);
    expect(screen.getByText("GOOD LOAD")).toBeInTheDocument();
  });

  it("updates profit per mile when the rate changes", async () => {
    render(<ProfitCalculator />);
    await setField("Load pay", "4000");
    expect(screen.getAllByText("$2.21")).toHaveLength(2);
    expect(screen.queryAllByText("$0.78")).toHaveLength(0);
  });

  it("keeps a cleared field empty while typing and counts it as zero", async () => {
    render(<ProfitCalculator />);
    const input = screen.getByLabelText(/^Load pay/);
    await userEvent.clear(input);
    expect(input).toHaveValue(null);
    expect(screen.getAllByText("−$1.36")).toHaveLength(2);
  });

  it("links the field note to its input", () => {
    render(<ProfitCalculator />);
    expect(screen.getByLabelText(/^Deadhead miles/)).toHaveAccessibleDescription("Empty miles to pickup");
  });

  it("flags a losing load and resets to the example", async () => {
    render(<ProfitCalculator />);
    await setField("Load pay", "1000");
    expect(screen.getAllByText("−$0.47")).toHaveLength(2);
    expect(screen.getByText("LOSING MONEY")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Reset to example" }));
    expect(screen.getByText("GOOD LOAD")).toBeInTheDocument();
  });

  it("shows no verdict and a message at the field while mpg is empty", async () => {
    render(<ProfitCalculator />);
    await userEvent.clear(screen.getByLabelText(/^Fuel economy/));
    expect(screen.queryByText("GOOD LOAD")).not.toBeInTheDocument();
    expect(screen.getByText("Enter your mpg to get a verdict.")).toBeInTheDocument();
    expect(screen.getByLabelText(/^Fuel economy/)).toHaveAccessibleDescription(/Enter your mpg/);
  });

  it("links the phone bar to the result block", () => {
    render(<ProfitCalculator />);
    expect(screen.getByRole("link", { name: "See result" })).toHaveAttribute("href", "#result");
    expect(document.getElementById("result")).not.toBeNull();
  });
});
