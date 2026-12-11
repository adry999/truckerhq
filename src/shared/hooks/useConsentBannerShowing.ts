"use client";

import { useSyncExternalStore } from "react";
import { GA_ID, META_PIXEL_ID } from "@/shared/client/analytics";
import { getConsentServerSnapshot, getConsentSnapshot, subscribeConsent } from "@/shared/client/consent";

/** True while the cookie consent banner is on screen: fixed bottom elements yield to it. */
export function useConsentBannerShowing(): boolean {
  const consent = useSyncExternalStore(subscribeConsent, getConsentSnapshot, getConsentServerSnapshot);
  return consent === null && Boolean(GA_ID || META_PIXEL_ID);
}
