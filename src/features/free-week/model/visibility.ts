// Carrier-facing pages, EN and /ru: home, dispatch and its service pages (not the wizard),
// pricing, carriers, tools. Never the free-week details page itself.
const SHOWN_ON =
  /^(\/ru)?(\/?|\/dispatch(\/(?!start$)[^/]+)?|\/pricing|\/carriers(\/[^/]+)*|\/tools(\/[^/]+)*)$/;

export function showsFreeWeekBanner(pathname: string): boolean {
  return SHOWN_ON.test(pathname);
}

/** Share of the scrollable distance the visitor must cover before the banner appears. */
export const SCROLL_THRESHOLD = 0.5;

/**
 * True once the visitor has scrolled `threshold` of the page's scrollable distance.
 * A page that cannot scroll never counts: the banner is a reward for reading, not a pop-up.
 */
export function hasScrolledPast(
  { scrollY, viewportHeight, pageHeight }: { scrollY: number; viewportHeight: number; pageHeight: number },
  threshold = SCROLL_THRESHOLD,
): boolean {
  const scrollable = pageHeight - viewportHeight;
  if (scrollable <= 0) return false;
  return scrollY / scrollable >= threshold;
}
