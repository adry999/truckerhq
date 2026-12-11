"use client";

import { useEffect, useState } from "react";
import { hasScrolledPast } from "@/features/free-week/model/visibility";

/** Latches to true once the visitor has scrolled past the threshold of the page. */
export function useScrolledPast(enabled: boolean): boolean {
  const [reached, setReached] = useState(false);

  useEffect(() => {
    if (!enabled || reached) return;
    const check = () => {
      const past = hasScrolledPast({
        scrollY: window.scrollY,
        viewportHeight: window.innerHeight,
        pageHeight: document.documentElement.scrollHeight,
      });
      if (past) setReached(true);
    };
    // A restored scroll position counts too; checked after the first paint.
    const frame = requestAnimationFrame(check);
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [enabled, reached]);

  return reached;
}
