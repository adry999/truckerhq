import Link from "next/link";
import { healthColor } from "@/shared/lib/health-score";
import { STATUS_COLORS } from "@/features/carriers/ui/status-colors";
import { isNewMc } from "@/features/carriers/model/profile";
import type { Carrier } from "@/features/carriers/model/carriers.types";
import { Eyebrow } from "@/shared/ui/Eyebrow";

export function ProfileHeader({ carrier: c }: { carrier: Carrier }) {
  const sc = STATUS_COLORS[c.status];

  return (
    <section className="bg-asphalt text-offwhite">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-6 sm:px-6 md:pb-10">
        <Link
          href="/tools/carrier-lookup"
          className="flex min-h-11 w-fit items-center font-display text-[17px] font-bold uppercase tracking-[.04em] text-amber"
        >
          ← Carrier Lookup
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-7">
          <div className="flex min-w-0 flex-1 basis-[420px] flex-col gap-3">
            <div className="flex flex-wrap gap-2">
              <span className="flex h-[30px] items-center rounded-lg bg-offwhite px-3 font-display text-base font-extrabold tracking-[.08em] text-asphalt">
                SAMPLE
              </span>
              <span
                className="flex h-[30px] items-center gap-1.5 rounded-lg px-3 font-display text-base font-extrabold tracking-[.08em]"
                style={{ background: sc.bg, color: sc.fg }}
              >
                <span className="h-2 w-2 rounded-full" style={{ background: sc.dot }} />
                {c.status}
              </span>
              <span className="flex h-[30px] items-center rounded-lg border border-white/35 px-3 font-display text-base font-bold tracking-[.08em]">
                INTERSTATE · FOR-HIRE
              </span>
              {isNewMc(c) && (
                <span className="flex h-[30px] items-center rounded-lg bg-amber px-3 font-display text-base font-extrabold tracking-[.08em] text-asphalt">
                  NEW MC
                </span>
              )}
            </div>
            <h1 className="font-display text-5xl font-extrabold uppercase leading-[0.92] sm:text-6xl md:text-7xl">
              {c.name}
            </h1>
            <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-base tabular-nums text-on-dark">
              <span>
                DOT <b className="text-offwhite">{c.dot}</b>
              </span>
              <span>
                <b className="text-offwhite">{c.mc}</b>
              </span>
              <span>
                {c.city}, {c.st}
              </span>
            </div>
          </div>
          <div className="flex w-full items-center gap-[18px] rounded-[10px] bg-surface-dark p-[22px] sm:w-auto shadow-[inset_0_0_0_1.5px_rgba(247,247,245,.14)]">
            <div
              className="flex h-28 w-28 shrink-0 items-center justify-center rounded-full"
              style={{ background: `conic-gradient(${healthColor(c.score)} ${c.score}%, var(--color-track-dark) 0)` }}
            >
              <div className="flex h-[90px] w-[90px] flex-col items-center justify-center rounded-full bg-surface-dark">
                <span className="font-display text-4xl font-extrabold">{c.score}</span>
                <span className="text-[11px] font-semibold tracking-[.08em] text-on-dark-muted">/100</span>
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <Eyebrow tone="onDarkMuted" as="span">
                HEALTH SCORE
              </Eyebrow>
              <span
                className="font-display text-[30px] font-extrabold leading-none"
                style={{ color: c.score >= 80 ? "var(--color-good-on-dark)" : c.score >= 60 ? "var(--color-amber)" : "var(--color-bad-on-dark)" }}
              >
                {c.score >= 80 ? "GOOD" : c.score >= 60 ? "WATCH" : "RISK"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
