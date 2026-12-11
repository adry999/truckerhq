"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { TURNSTILE_SITE_KEY } from "@/shared/config/turnstile";
import type { TurnstileController } from "@/shared/hooks/useTurnstile";
import type { Locale } from "@/shared/i18n/locale";

type TurnstileApi = {
  render: (container: HTMLElement, options: Record<string, unknown>) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const LABELS: Record<Locale, string> = { EN: "Spam protection check", RU: "Проверка от спама" };
const TEXT: Record<Locale, { checking: string; failed: string; retry: string }> = {
  EN: { checking: "Checking you are human…", failed: "The spam check did not load.", retry: "Try again" },
  RU: { checking: "Проверяем, что вы не робот…", failed: "Проверка от спама не загрузилась.", retry: "Повторить" },
};

/** Renders nothing when no site key is configured. */
export function Turnstile({ controller, locale = "EN" }: { controller: TurnstileController; locale?: Locale }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const seenNonce = useRef(controller.resetNonce);
  // Only a re-render trigger: onReady fires on every mount, and the effect reads window.turnstile itself.
  const [scriptReady, setScriptReady] = useState(false);
  const { setToken, fail, retry, failed, waiting, resetNonce } = controller;
  const [retryTick, setRetryTick] = useState(0);
  const text = TEXT[locale];

  useEffect(() => {
    const container = containerRef.current;
    if (!TURNSTILE_SITE_KEY || !container || !window.turnstile) return;
    const api = window.turnstile;
    const id = api.render(container, {
      sitekey: TURNSTILE_SITE_KEY,
      theme: "light",
      size: "flexible",
      language: locale === "RU" ? "ru" : "en",
      callback: (token: string) => setToken(token),
      "expired-callback": () => setToken(null),
      "error-callback": () => fail(),
    });
    widgetId.current = id;
    return () => {
      api.remove(id);
      widgetId.current = null;
      setToken(null);
    };
  }, [scriptReady, retryTick, locale, setToken, fail]);

  useEffect(() => {
    if (resetNonce === seenNonce.current) return;
    seenNonce.current = resetNonce;
    if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
    else setRetryTick((n) => n + 1); // no widget yet (script failed): render again
  }, [resetNonce]);

  if (!TURNSTILE_SITE_KEY) return null;

  return (
    <>
      <Script
        id="cf-turnstile"
        src={SCRIPT_SRC}
        strategy="lazyOnload"
        onReady={() => setScriptReady(true)}
        onError={fail}
      />
      <div ref={containerRef} role="group" aria-label={LABELS[locale]} className="min-h-[65px]" />
      {failed && (
        <p role="alert" className="flex flex-wrap items-center gap-3 text-sm text-red">
          {text.failed}
          <button type="button" onClick={retry} className="font-bold underline">
            {text.retry}
          </button>
        </p>
      )}
      {waiting && !failed && (
        <p role="status" className="text-sm text-ink-2">
          {text.checking}
        </p>
      )}
    </>
  );
}
