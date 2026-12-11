import { describe, expect, it } from "vitest";
import { showsMobileCtaBar } from "./MobileCtaBar";

describe("mobile CTA bar routes", () => {
  it.each(["/", "/ru", "/dispatch", "/ru/dispatch", "/dispatch/box-truck", "/pricing", "/ru/pricing", "/carriers/texas", "/tools/carrier-lookup/123"])(
    "shows on %s",
    (path) => expect(showsMobileCtaBar(path)).toBe(true),
  );

  it.each(["/dispatch/start", "/ru/dispatch/start", "/hire-drivers", "/jobs", "/guides", "/about"])(
    "stays hidden on %s",
    (path) => expect(showsMobileCtaBar(path)).toBe(false),
  );
});
