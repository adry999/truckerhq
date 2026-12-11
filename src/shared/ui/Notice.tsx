import type { ReactNode } from "react";

export function Notice({ action, children }: { action?: ReactNode; children: ReactNode }) {
  return (
    <div
      role="note"
      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border-[1.5px] border-amber bg-amber-tint px-4 py-3 text-sm text-ink-2"
    >
      <div>{children}</div>
      {action}
    </div>
  );
}
