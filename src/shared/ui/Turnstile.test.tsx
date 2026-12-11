// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { useTurnstile } from "@/shared/hooks/useTurnstile";
import { Turnstile } from "./Turnstile";

vi.mock("next/script", () => ({ default: () => null }));

const siteKey = vi.hoisted(() => ({ value: "" }));
vi.mock("@/shared/config/turnstile", () => ({
  get TURNSTILE_SITE_KEY() {
    return siteKey.value;
  },
}));

const gateResult: { current: unknown } = { current: undefined };

function Harness({ locale }: { locale?: "EN" | "RU" }) {
  const controller = useTurnstile();
  return (
    <>
      <Turnstile controller={controller} locale={locale} />
      <p data-testid="state">{controller.required ? "required" : "open"}:{controller.token ?? "none"}</p>
      <button type="button" onClick={() => void controller.gate().then((g) => (gateResult.current = g))}>
        gate
      </button>
      <button type="button" onClick={controller.reset}>
        reset
      </button>
    </>
  );
}

const render_ = vi.fn();
const reset_ = vi.fn();
const remove_ = vi.fn();

beforeEach(() => {
  render_.mockReturnValue("w1");
  vi.stubGlobal("turnstile", { render: render_, reset: reset_, remove: remove_ });
});

afterEach(() => {
  siteKey.value = "";
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("Turnstile", () => {
  it("renders nothing and never blocks submit without a site key", () => {
    render(<Harness />);
    expect(screen.queryByRole("group")).not.toBeInTheDocument();
    expect(render_).not.toHaveBeenCalled();
    expect(screen.getByTestId("state")).toHaveTextContent("open:none");
  });

  it("renders the widget, exposes the token and clears it on expiry", () => {
    siteKey.value = "site-key";
    render(<Harness locale="RU" />);
    expect(screen.getByRole("group", { name: "Проверка от спама" })).toBeInTheDocument();
    expect(screen.getByTestId("state")).toHaveTextContent("required:none");
    const options = render_.mock.calls[0][1];
    expect(options).toMatchObject({ sitekey: "site-key", theme: "light", size: "flexible", language: "ru" });

    act(() => options.callback("tok-1"));
    expect(screen.getByTestId("state")).toHaveTextContent("required:tok-1");
    act(() => options["expired-callback"]());
    expect(screen.getByTestId("state")).toHaveTextContent("required:none");
    act(() => options.callback("tok-2"));
    act(() => options["error-callback"]());
    expect(screen.getByTestId("state")).toHaveTextContent("required:none");
  });

  it("resets the widget when the controller resets and removes it on unmount", () => {
    siteKey.value = "site-key";
    const { unmount } = render(<Harness />);
    act(() => render_.mock.calls[0][1].callback("tok-1"));
    act(() => screen.getByRole("button", { name: "reset" }).click());
    expect(reset_).toHaveBeenCalledWith("w1");
    expect(screen.getByTestId("state")).toHaveTextContent("required:none");
    unmount();
    expect(remove_).toHaveBeenCalledWith("w1");
  });

  it("shows an inline error on widget failure and retry resets the widget", () => {
    siteKey.value = "site-key";
    render(<Harness />);
    act(() => render_.mock.calls[0][1].callback("tok-1"));
    act(() => render_.mock.calls[0][1]["error-callback"]());
    expect(screen.getByRole("alert")).toHaveTextContent("The spam check did not load.");
    expect(screen.getByTestId("state")).toHaveTextContent("required:none");
    act(() => screen.getByRole("button", { name: "Try again" }).click());
    expect(reset_).toHaveBeenCalledWith("w1");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("gate waits with a status message and resolves when the token arrives", async () => {
    siteKey.value = "site-key";
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "gate" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Checking you are human…");
    await act(async () => render_.mock.calls[0][1].callback("tok-7"));
    expect(gateResult.current).toEqual({ token: "tok-7" });
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("gate resolves null when the widget errors while waiting, and with no key it passes at once", async () => {
    siteKey.value = "site-key";
    const { unmount } = render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "gate" }));
    await screen.findByRole("status");
    await act(async () => render_.mock.calls[0][1]["error-callback"]());
    expect(gateResult.current).toBeNull();
    unmount();

    siteKey.value = "";
    render(<Harness />);
    await act(async () => screen.getByRole("button", { name: "gate" }).click());
    expect(gateResult.current).toEqual({ token: null });
  });
});
