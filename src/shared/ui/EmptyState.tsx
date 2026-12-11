import type { ReactNode } from "react";
import { cx } from "./cx";

export function EmptyState({
  bordered = true,
  action,
  children,
}: {
  bordered?: boolean;
  /** Optional next step, such as a link or button, shown under the message. */
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      className={cx(
        "flex flex-col items-center gap-4 p-10 text-center text-base text-ink-2",
        bordered && "rounded-lg border-[1.5px] border-border bg-white",
      )}
    >
      <div>{children}</div>
      {action}
    </div>
  );
}
