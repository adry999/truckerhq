import type { ReactNode } from "react";
import { cx } from "./cx";

const TONES = {
  amber: "text-amber",
  amberOnGreen: "text-amber-on-green",
  grey: "text-grey",
  onDarkMuted: "text-on-dark-muted",
} as const;

export type EyebrowTone = keyof typeof TONES;

/** The small uppercase label above a heading or a card title. One size and spacing site-wide. */
export function Eyebrow({
  tone = "grey",
  as: Tag = "div",
  className,
  children,
}: {
  tone?: EyebrowTone;
  as?: "div" | "span" | "p";
  className?: string;
  children: ReactNode;
}) {
  return (
    <Tag className={cx("font-display text-sm font-bold uppercase tracking-[.14em]", TONES[tone], className)}>
      {children}
    </Tag>
  );
}
