// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("@/shared/client/analytics", () => ({ trackEvent: vi.fn() }));

import { CallLink } from "./CallLink";

describe("CallLink", () => {
  it("dials the number when it is real", () => {
    render(
      <CallLink placement="test" placeholder={false}>
        Call us
      </CallLink>,
    );
    expect(screen.getByRole("link", { name: "Call us" }).getAttribute("href")).toMatch(/^tel:/);
  });

  it("asks for a call through the wizard while the number is a placeholder", () => {
    render(
      <CallLink placement="test" placeholder>
        Call us
      </CallLink>,
    );
    expect(screen.getByRole("link", { name: "Request a call" })).toHaveAttribute("href", "/dispatch/start");
    expect(screen.queryByText("Call us")).not.toBeInTheDocument();
  });

  it("uses the Russian label and wizard on RU pages", () => {
    render(<CallLink placement="test" lang="RU" placeholder />);
    expect(screen.getByRole("link", { name: "Заказать звонок" })).toHaveAttribute("href", "/ru/dispatch/start");
  });

  it("sends the visitor to a custom form when one is given", () => {
    render(<CallLink placement="test" placeholder requestHref="#post" />);
    expect(screen.getByRole("link", { name: "Request a call" })).toHaveAttribute("href", "#post");
  });
});
