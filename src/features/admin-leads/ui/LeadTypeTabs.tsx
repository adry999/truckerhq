import Link from "next/link";
import { cx } from "@/shared/ui/cx";
import { LEAD_TYPES } from "@/features/admin-leads/model/lead-types";
import { listPath } from "@/features/admin-leads/model/paths";

const TABS = [{ slug: undefined, label: "All" }, ...LEAD_TYPES.map((t) => ({ slug: t.slug, label: t.label }))];

export function LeadTypeTabs({ active }: { active?: string }) {
  return (
    <nav aria-label="Lead type" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <ul className="flex gap-2 pb-1 sm:flex-wrap">
        {TABS.map((tab) => {
          const current = tab.slug === active;
          return (
            <li key={tab.label} className="shrink-0">
              <Link
                href={listPath(tab.slug)}
                aria-current={current ? "page" : undefined}
                className={cx(
                  "flex min-h-11 items-center rounded-lg border-[1.5px] px-3.5 text-sm font-semibold",
                  current ? "border-asphalt bg-asphalt text-offwhite" : "border-border bg-white text-ink-2 hover:border-asphalt",
                )}
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
