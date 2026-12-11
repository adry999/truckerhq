// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Button, buttonClass } from "./Button";

describe("Button", () => {
  it("renders a link when given an href", () => {
    render(<Button href="/jobs">Find jobs</Button>);
    expect(screen.getByRole("link", { name: "Find jobs" })).toHaveAttribute("href", "/jobs");
  });

  it("renders a non-submitting button by default", () => {
    render(<Button>Go</Button>);
    expect(screen.getByRole("button", { name: "Go" })).toHaveAttribute("type", "button");
  });

  it("allows submit type and appends className", () => {
    render(
      <Button type="submit" className="w-full">
        Send
      </Button>,
    );
    const btn = screen.getByRole("button", { name: "Send" });
    expect(btn).toHaveAttribute("type", "submit");
    expect(btn).toHaveClass("w-full");
  });

  it("shares its classes with anchors through buttonClass", () => {
    render(
      <a href="tel:+1" className={buttonClass({ variant: "outline", size: "lg", className: "w-full" })}>
        Call
      </a>,
    );
    render(<Button variant="outline" size="lg">Same</Button>);
    const link = screen.getByRole("link", { name: "Call" });
    const btn = screen.getByRole("button", { name: "Same" });
    expect(link).toHaveClass("h-14", "border-asphalt", "w-full");
    expect(btn.className).toBe(buttonClass({ variant: "outline", size: "lg" }));
  });

  it("is uppercase with a 10px radius and a pressed state", () => {
    const cls = buttonClass();
    expect(cls).toContain("uppercase");
    expect(cls).toContain("tracking-[.04em]");
    expect(cls).toContain("rounded-control");
    expect(cls).toContain("active:translate-y-px");
  });

  it("offers an xl size 60px tall", () => {
    render(<Button size="xl">Big</Button>);
    expect(screen.getByRole("button", { name: "Big" })).toHaveClass("h-[60px]", "text-2xl");
  });

  it("uses min-height instead of a fixed height when wrapping", () => {
    const cls = buttonClass({ size: "lg", wrap: true });
    expect(cls).toContain("min-h-14");
    expect(cls).not.toMatch(/(^| )h-14( |$)/);
  });

  it("goes full width with block and passes it through Button", () => {
    expect(buttonClass()).not.toContain("w-full");
    render(<Button block>Wide</Button>);
    expect(screen.getByRole("button", { name: "Wide" })).toHaveClass("w-full");
  });

  it("shows a solid muted look when disabled instead of fading", () => {
    render(<Button disabled>Off</Button>);
    const btn = screen.getByRole("button", { name: "Off" });
    expect(btn).toBeDisabled();
    expect(btn).toHaveClass(
      "disabled:bg-surface-muted",
      "disabled:text-grey",
      "disabled:border-border",
      "disabled:hover:bg-surface-muted",
    );
    expect(btn.className).not.toContain("opacity");
  });
});
