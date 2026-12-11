import { describe, expect, it } from "vitest";
import { hasScrolledPast, showsFreeWeekBanner } from "./visibility";

describe("free week banner routes", () => {
  it.each([
    "/",
    "/ru",
    "/dispatch",
    "/ru/dispatch",
    "/dispatch/box-truck",
    "/pricing",
    "/ru/pricing",
    "/carriers",
    "/carriers/texas",
    "/tools",
    "/ru/tools",
    "/tools/profit-per-mile",
    "/ru/tools/new-mc-checklist",
    "/tools/carrier-lookup/123",
  ])("shows on %s", (path) => expect(showsFreeWeekBanner(path)).toBe(true));

  it.each([
    "/dispatch/start",
    "/ru/dispatch/start",
    "/free-week",
    "/ru/free-week",
    "/hire-drivers",
    "/jobs",
    "/ru/jobs",
    "/guides",
    "/about",
    "/privacy",
    "/toolshed",
  ])("stays hidden on %s", (path) => expect(showsFreeWeekBanner(path)).toBe(false));
});

describe("hasScrolledPast", () => {
  const page = { viewportHeight: 800, pageHeight: 2800 };

  it("is false before half of the scrollable distance", () => {
    expect(hasScrolledPast({ ...page, scrollY: 0 })).toBe(false);
    expect(hasScrolledPast({ ...page, scrollY: 999 })).toBe(false);
  });

  it("is true from half of the scrollable distance on", () => {
    expect(hasScrolledPast({ ...page, scrollY: 1000 })).toBe(true);
    expect(hasScrolledPast({ ...page, scrollY: 2000 })).toBe(true);
  });

  it("honours a custom threshold", () => {
    expect(hasScrolledPast({ ...page, scrollY: 500 }, 0.25)).toBe(true);
  });

  it("never fires on a page that cannot scroll", () => {
    expect(hasScrolledPast({ scrollY: 0, viewportHeight: 800, pageHeight: 600 })).toBe(false);
  });
});
