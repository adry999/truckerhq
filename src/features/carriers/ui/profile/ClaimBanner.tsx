import Link from "next/link";
import { buttonClass } from "@/shared/ui/Button";

export function ClaimBanner() {
  return (
    <section className="bg-amber">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3.5 px-4 py-4 sm:px-6 sm:py-[18px]">
        <div className="flex flex-col gap-0.5">
          <span className="font-display text-2xl font-extrabold uppercase leading-tight text-asphalt">
            Is this your company? Claim your profile.
          </span>
          <span className="text-data text-asphalt">
            Add your phone and lanes, join the compliance alerts waitlist, and show
            brokers you are real. Free.
          </span>
        </div>
        <Link
          href="/claim"
          className={buttonClass({ variant: "dark", size: "lg", block: true, className: "sm:w-auto" })}
        >
          Claim profile
        </Link>
      </div>
    </section>
  );
}
