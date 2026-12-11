"use client";

import { useCallback, useRef, useState } from "react";
import { TURNSTILE_SITE_KEY } from "@/shared/config/turnstile";

/** How long a submit waits for the widget before the check counts as failed. */
const WAIT_MS = 15_000;

export type TurnstileController = {
  /** Current token, or null until the widget solves (and always null without a site key). */
  token: string | null;
  /** True when a site key is configured, so submits need a token. */
  required: boolean;
  /** True while a submit waits for the widget to return a token. */
  waiting: boolean;
  /** True after the widget errored or timed out; cleared by `retry`. */
  failed: boolean;
  /** Bumped by `reset`; the widget re-runs its challenge when it changes. */
  resetNonce: number;
  setToken: (token: string | null) => void;
  /** The widget errored: drops the token, shows the retry prompt and releases any waiting submit. */
  fail: () => void;
  /** Clears the error and re-runs the challenge. */
  retry: () => void;
  /** Tokens are single-use: call after any submit attempt that reached the server. */
  reset: () => void;
  /**
   * Call before posting. Resolves at once without a site key or with a token; otherwise waits
   * for the widget. `null` means the check failed and the submit must not go out.
   */
  gate: () => Promise<{ token: string | null } | null>;
};

export function useTurnstile(): TurnstileController {
  const [token, setTokenState] = useState<string | null>(null);
  const [resetNonce, setResetNonce] = useState(0);
  const [failed, setFailed] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const tokenRef = useRef<string | null>(null);
  const failedRef = useRef(false);
  const waiters = useRef<((token: string | null) => void)[]>([]);

  const release = useCallback((value: string | null) => {
    const pending = waiters.current;
    waiters.current = [];
    pending.forEach((resolve) => resolve(value));
    setWaiting(false);
  }, []);

  const setToken = useCallback(
    (next: string | null) => {
      tokenRef.current = next;
      setTokenState(next);
      if (next) {
        failedRef.current = false;
        setFailed(false);
        release(next);
      }
    },
    [release],
  );

  const fail = useCallback(() => {
    tokenRef.current = null;
    failedRef.current = true;
    setTokenState(null);
    setFailed(true);
    release(null);
  }, [release]);

  const reset = useCallback(() => {
    tokenRef.current = null;
    setTokenState(null);
    setResetNonce((n) => n + 1);
  }, []);

  const retry = useCallback(() => {
    failedRef.current = false;
    setFailed(false);
    reset();
  }, [reset]);

  const gate = useCallback(async () => {
    if (!TURNSTILE_SITE_KEY) return { token: null };
    if (tokenRef.current) return { token: tokenRef.current };
    if (failedRef.current) return null;
    setWaiting(true);
    const solved = await new Promise<string | null>((resolve) => {
      const timer = setTimeout(fail, WAIT_MS);
      waiters.current.push((value) => {
        clearTimeout(timer);
        resolve(value);
      });
    });
    return solved ? { token: solved } : null;
  }, [fail]);

  return {
    token,
    required: Boolean(TURNSTILE_SITE_KEY),
    waiting,
    failed,
    resetNonce,
    setToken,
    fail,
    retry,
    reset,
    gate,
  };
}
