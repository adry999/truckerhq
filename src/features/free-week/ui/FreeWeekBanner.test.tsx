// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FreeWeekBanner } from "./FreeWeekBanner";

const nav = vi.hoisted(() => ({ pathname: "/pricing" }));
vi.mock("next/navigation", () => ({ usePathname: () => nav.pathname }));

const trackEvent = vi.hoisted(() => vi.fn());
vi.mock("@/shared/client/analytics", () => ({ trackEvent, GA_ID: undefined, META_PIXEL_ID: undefined }));

const VIEWPORT = 800;
const PAGE = 2800; // 2000px of scrollable distance: 50% is 1000px.

function scrollTo(y: number) {
  act(() => {
    window.scrollY = y;
    fireEvent.scroll(window);
  });
}

function region() {
  return screen.queryByRole("complementary", { name: "First week free" });
}

beforeEach(() => {
  localStorage.clear();
  nav.pathname = "/pricing";
  trackEvent.mockClear();
  window.innerHeight = VIEWPORT;
  window.scrollY = 0;
  Object.defineProperty(document.documentElement, "scrollHeight", { configurable: true, value: PAGE });
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe("FreeWeekBanner", () => {
  it("stays hidden until half the page is scrolled, then shows", () => {
    render(<FreeWeekBanner locale="EN" />);
    expect(region()).toBeNull();
    scrollTo(999);
    expect(region()).toBeNull();
    scrollTo(1000);
    expect(region()).toBeInTheDocument();
    expect(screen.getByText(/0% dispatch fee for 7 days/)).toBeInTheDocument();
    expect(trackEvent).toHaveBeenCalledWith("free_week_banner_shown", { locale: "EN" });
  });

  it("stays shown when the visitor scrolls back up", () => {
    render(<FreeWeekBanner locale="EN" />);
    scrollTo(1500);
    scrollTo(0);
    expect(region()).toBeInTheDocument();
  });

  it("never shows on pages outside the carrier funnel", () => {
    nav.pathname = "/free-week";
    render(<FreeWeekBanner locale="EN" />);
    scrollTo(2000);
    expect(region()).toBeNull();
  });

  it("remembers the dismissal across page loads", async () => {
    const { unmount } = render(<FreeWeekBanner locale="EN" />);
    scrollTo(1500);
    await userEvent.click(screen.getByRole("button", { name: "Close the free week offer" }));
    expect(region()).toBeNull();
    expect(localStorage.getItem("chq_free_week")).toBe("dismissed");

    unmount();
    window.scrollY = 0;
    render(<FreeWeekBanner locale="EN" />);
    scrollTo(1500);
    expect(region()).toBeNull();
  });

  it("opens the claim form, submits it and is not offered again", async () => {
    const fetchMock = vi.fn(async () => new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const { unmount } = render(<FreeWeekBanner locale="EN" />);
    scrollTo(1500);

    await userEvent.click(screen.getByRole("button", { name: "Claim my free week" }));
    expect(trackEvent).toHaveBeenCalledWith("free_week_banner_opened", { locale: "EN" });
    expect(screen.getByLabelText(/^MC number/)).toHaveFocus();

    await userEvent.type(screen.getByLabelText(/^MC number/), "MC-123456");
    await userEvent.type(screen.getByLabelText(/^Phone/), "3125550123");
    const marketingSms = screen.getByRole("checkbox", { name: /offers and news/ });
    expect(marketingSms).not.toBeChecked();
    await userEvent.click(marketingSms);
    await userEvent.click(screen.getByRole("button", { name: "Claim my free week" }));

    expect(await screen.findByText("Your free week is reserved")).toBeInTheDocument();
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("/api/free-week");
    expect(JSON.parse(init.body as string)).toEqual({
      mcNumber: "MC-123456",
      phone: "3125550123",
      email: "",
      language: "EN",
      pagePath: "/pricing",
      smsConsent: true,
      smsConsentVersion: "marketing-2026-12-13",
      website: "",
    });
    expect(trackEvent).toHaveBeenCalledWith("free_week_claim", { locale: "EN" });
    expect(localStorage.getItem("chq_free_week")).toBe("claimed");

    unmount();
    render(<FreeWeekBanner locale="EN" />);
    scrollTo(1500);
    expect(region()).toBeNull();
  });

  it("shows the Russian offer on /ru pages", () => {
    nav.pathname = "/ru/pricing";
    render(<FreeWeekBanner locale="RU" />);
    scrollTo(1500);
    expect(screen.getByRole("complementary", { name: "Первая неделя бесплатно" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Получить неделю" })).toBeInTheDocument();
  });
});
