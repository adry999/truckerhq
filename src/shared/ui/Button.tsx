import Link from "next/link";
import type { ComponentProps } from "react";
import { cx } from "./cx";

// Filled variants carry a transparent 2px border so every variant has the same box:
// a filled and an outlined button side by side wrap and size alike.
const VARIANTS = {
  primary: "border-2 border-transparent bg-amber text-asphalt hover:bg-amber-hover",
  outline: "border-2 border-asphalt text-asphalt hover:bg-asphalt hover:text-offwhite",
  outlineLight: "border-2 border-offwhite text-offwhite hover:bg-offwhite hover:text-asphalt",
  dark: "border-2 border-transparent bg-asphalt text-offwhite hover:bg-green",
  ghost: "text-green underline underline-offset-4",
} as const;

const SIZES = { md: "h-12 text-lg", lg: "h-14 text-xl", xl: "h-[60px] text-2xl" } as const;

/** Same sizes with `min-h`, for labels that can wrap (Russian is long). */
const WRAP_SIZES = {
  md: "min-h-12 text-lg",
  lg: "min-h-14 text-xl",
  xl: "min-h-[60px] text-2xl",
} as const;

const DISABLED =
  "disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-muted disabled:text-grey disabled:hover:bg-surface-muted disabled:hover:text-grey";

type Common = {
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
  /** Full width. */
  block?: boolean;
  /** Grow with the label instead of a fixed height. */
  wrap?: boolean;
  className?: string;
};

/** Button classes for elements that cannot be a `Button`, such as `CallLink` anchors. */
export function buttonClass({ variant = "primary", size = "md", block = false, wrap = false, className }: Common = {}) {
  return cx(
    "inline-flex items-center justify-center rounded-control px-6 font-display font-extrabold uppercase tracking-[.04em]",
    "active:translate-y-px",
    DISABLED,
    block && "w-full",
    wrap ? cx("py-2 text-center leading-tight", WRAP_SIZES[size]) : SIZES[size],
    VARIANTS[variant],
    className,
  );
}

type ButtonProps = Common & { href?: undefined } & Omit<ComponentProps<"button">, "className">;
type LinkProps = Common & { href: string } & Omit<ComponentProps<typeof Link>, "className" | "href">;

export function Button(props: ButtonProps | LinkProps) {
  const { variant, size, block, wrap, className, ...rest } = props;
  const classes = buttonClass({ variant, size, block, wrap, className });
  if (rest.href !== undefined) {
    return <Link {...(rest as Omit<LinkProps, keyof Common>)} className={classes} />;
  }
  const { type = "button", ...buttonRest } = rest as Omit<ButtonProps, keyof Common>;
  return <button {...buttonRest} type={type} className={classes} />;
}
