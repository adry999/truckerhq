"use client";

import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { trackEvent } from "@/shared/client/analytics";
import { PHONE_HREF, PHONE_IS_PLACEHOLDER } from "@/shared/config/contact";
import type { Locale } from "@/shared/i18n/locale";

const REQUEST = {
  EN: { label: "Request a call", href: "/dispatch/start" },
  RU: { label: "Заказать звонок", href: "/ru/dispatch/start" },
} as const;

type CallLinkProps = Omit<ComponentProps<"a">, "href"> & {
  placement: string;
  lang?: Locale;
  /** Placeholder mode: what to show instead of the children. Defaults to "Request a call". */
  requestLabel?: ReactNode;
  requestAriaLabel?: string;
  /** Placeholder mode: where the visitor goes instead. Defaults to the dispatch start wizard. */
  requestHref?: string;
  /** Pass the flag explicitly in tests; the site reads it from `shared/config/contact`. */
  placeholder?: boolean;
};

/**
 * Click-to-call anchor that reports a `call_click` conversion with where it was clicked.
 * While the dispatch number is still a placeholder it renders a "Request a call" link
 * to a form instead, so nobody dials a fake number.
 */
export function CallLink({
  placement,
  lang = "EN",
  requestLabel,
  requestAriaLabel,
  requestHref,
  placeholder = PHONE_IS_PLACEHOLDER,
  onClick,
  children,
  ...props
}: CallLinkProps) {
  if (placeholder) {
    const request = REQUEST[lang];
    return (
      <Link
        className={props.className}
        href={requestHref ?? request.href}
        aria-label={requestAriaLabel}
        onClick={() => trackEvent("call_request_click", { placement })}
      >
        {requestLabel ?? request.label}
      </Link>
    );
  }
  return (
    <a
      {...props}
      href={PHONE_HREF}
      onClick={(e) => {
        trackEvent("call_click", { placement });
        onClick?.(e);
      }}
    >
      {children}
    </a>
  );
}
