import Link from "next/link";
import type { ProfileCta } from "@/features/carriers/model/profile";
import { buttonClass } from "@/shared/ui/Button";
import { Eyebrow } from "@/shared/ui/Eyebrow";

export function ProfileSidebar({ cta, dot }: { cta: ProfileCta; dot: string }) {
  return (
    <aside className="flex flex-col gap-4">
      <div className="overflow-hidden rounded-lg bg-green">
        <div className="flex flex-col gap-3.5 p-6 text-offwhite">
          <Eyebrow tone="amberOnGreen">
            {cta.eyebrow}
          </Eyebrow>
          <div className="font-display text-4xl font-extrabold uppercase leading-[0.95]">
            {cta.title}
          </div>
          <div className="text-data leading-relaxed text-on-green">{cta.body}</div>
          <Link
            href={cta.href}
            className={buttonClass({ size: "lg", wrap: true })}
          >
            {cta.btn}
          </Link>
        </div>
      </div>
      <div className="flex flex-col gap-3 rounded-lg border-[1.5px] border-border bg-white p-5">
        <div className="font-display text-xl font-extrabold uppercase">
          Watch this carrier
        </div>
        <div className="text-sm leading-relaxed text-ink-2">
          Alerts are coming soon: a text if authority, insurance or safety status changes.
        </div>
        <Link
          href={`/tools/compliance-alerts?dot=${encodeURIComponent(dot)}`}
          className={buttonClass({ variant: "outline", wrap: true })}
        >
          Join the waitlist
        </Link>
      </div>
    </aside>
  );
}
