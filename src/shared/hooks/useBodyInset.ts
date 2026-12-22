"use client";

import { useEffect, type RefObject } from "react";

/** Height of the fixed bottom bar on screen, for elements that float above it. */
export const BOTTOM_BAR_HEIGHT_VAR = "--bottom-bar-height";

/**
 * Pads the bottom of <body> by the height of a fixed bar while it is on screen, so the bar
 * never hides the end of the page (submit buttons, footer). A hidden bar measures 0.
 * Also publishes the height as `--bottom-bar-height` on <html>, so floating elements can sit
 * above the bar: `bottom: calc(var(--bottom-bar-height, 0px) + 0.75rem)`.
 */
export function useBodyInset(ref: RefObject<HTMLElement | null>, active: boolean) {
  useEffect(() => {
    const el = ref.current;
    if (!active || !el) return;
    const root = document.documentElement;
    const apply = () => {
      const height = `${el.getBoundingClientRect().height}px`;
      document.body.style.paddingBottom = height;
      root.style.setProperty(BOTTOM_BAR_HEIGHT_VAR, height);
    };
    const clear = () => {
      document.body.style.paddingBottom = "";
      root.style.removeProperty(BOTTOM_BAR_HEIGHT_VAR);
    };
    apply();
    if (typeof ResizeObserver === "undefined") return clear;
    const observer = new ResizeObserver(apply);
    observer.observe(el);
    return () => {
      observer.disconnect();
      clear();
    };
  }, [ref, active]);
}
