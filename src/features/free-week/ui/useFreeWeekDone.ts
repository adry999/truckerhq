"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "chq_free_week";

function read(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

// Another tab closing or claiming the offer hides it here too.
function subscribe(listener: () => void): () => void {
  window.addEventListener("storage", listener);
  return () => window.removeEventListener("storage", listener);
}

/** True once the visitor closed or claimed the offer. True on the server, so it never renders there. */
export function useFreeWeekDone(): boolean {
  return useSyncExternalStore(subscribe, read, () => true);
}

/**
 * Remembers that the offer was closed or claimed, so it does not come back on later pages or
 * visits. The banner on screen tracks this in its own state; without localStorage (private
 * mode) the offer stays away for the current page only.
 */
export function rememberFreeWeek(outcome: "dismissed" | "claimed"): void {
  try {
    localStorage.setItem(STORAGE_KEY, outcome);
  } catch {
    // localStorage unavailable.
  }
}
