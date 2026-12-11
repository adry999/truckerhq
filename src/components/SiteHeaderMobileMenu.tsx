"use client";

import { PHONE_DISPLAY } from "@/shared/config/contact";
import type { Locale } from "@/shared/i18n/locale";
import { CallLink } from "@/shared/ui/CallLink";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useRef, useState, type RefObject } from "react";

// The toggle button sits in the header bar and the panel below it, so they
// share open state through a provider that renders no DOM of its own.
const MenuContext = createContext<{
  open: boolean;
  setOpen: (v: boolean | ((p: boolean) => boolean)) => void;
  buttonRef: RefObject<HTMLButtonElement | null>;
} | null>(null);

function useMenu() {
  const ctx = useContext(MenuContext);
  if (!ctx) throw new Error("SiteHeaderMobileMenu parts must be used inside SiteHeaderMobileMenuProvider");
  return ctx;
}

export function SiteHeaderMobileMenuProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const [openedOn, setOpenedOn] = useState(pathname);

  // Close when the route changes (link tap, back/forward).
  if (openedOn !== pathname) {
    setOpenedOn(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return <MenuContext.Provider value={{ open, setOpen, buttonRef }}>{children}</MenuContext.Provider>;
}

export function SiteHeaderMobileMenuButton({
  openLabel,
  closeLabel,
}: {
  openLabel: string;
  closeLabel: string;
}) {
  const { open, setOpen, buttonRef } = useMenu();
  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={() => setOpen((v) => !v)}
      aria-label={open ? closeLabel : openLabel}
      aria-expanded={open}
      aria-controls="mobile-menu"
      className="flex h-11 w-11 items-center justify-center rounded-[10px] border border-white/30 lg:hidden"
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#F7F7F5" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
        {open ? (
          <path d="M6 6l12 12M18 6 6 18" />
        ) : (
          <>
            <path d="M4 6h16" />
            <path d="M4 12h16" />
            <path d="M4 18h16" />
          </>
        )}
      </svg>
    </button>
  );
}

type SiteHeaderMobileMenuPanelProps = {
  items: { href: string; label: string }[];
  startHref: string;
  startLabel: string;
  callLabel: string;
  navLabel: string;
  lang: Locale;
};

export function SiteHeaderMobileMenuPanel({
  items,
  startHref,
  startLabel,
  callLabel,
  navLabel,
  lang,
}: SiteHeaderMobileMenuPanelProps) {
  const { open, setOpen } = useMenu();
  const pathname = usePathname();
  if (!open) return null;
  return (
    <nav
      id="mobile-menu"
      aria-label={navLabel}
      className="flex max-h-[calc(100dvh-60px)] flex-col gap-1 overflow-y-auto border-t border-white/10 px-4 pb-5 pt-2 lg:hidden"
    >
      {items.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={`flex h-[48px] items-center border-b border-white/8 px-2 font-display text-xl font-bold uppercase ${
              active ? "text-amber" : "text-offwhite"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
      <Link
        href={startHref}
        onClick={() => setOpen(false)}
        className="mt-3 flex min-h-14 items-center justify-center rounded-xl bg-amber py-2 text-center font-display text-xl leading-tight sm:text-[22px] font-extrabold uppercase tracking-[.05em] text-asphalt"
      >
        {startLabel}
      </Link>
      <CallLink
        placement="mobile_menu"
        lang={lang}
        className="flex min-h-14 items-center justify-center gap-2 rounded-xl border-2 border-offwhite py-2 text-center font-display text-xl leading-tight sm:text-[22px] font-extrabold uppercase tracking-[.05em] text-offwhite"
      >
        {callLabel} · {PHONE_DISPLAY}
      </CallLink>
    </nav>
  );
}
