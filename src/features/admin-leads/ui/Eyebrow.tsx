import type { ReactNode } from "react";

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="font-display text-[15px] font-bold uppercase tracking-[.12em] text-green">{children}</p>;
}
