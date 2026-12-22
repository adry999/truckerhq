import Link from "next/link";
import type { ReactNode } from "react";
import { buttonClass } from "@/shared/ui/Button";
import { ADMIN_HOME } from "@/features/admin-leads/model/paths";

/** Admin page frame: a plain top bar (with sign-out when signed in) and the page content. */
export function AdminShell({ signedIn, children }: { signedIn: boolean; children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-asphalt text-offwhite">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link href={ADMIN_HOME} className="font-display text-xl font-extrabold uppercase tracking-[.04em]">
            Trucker HQ <span className="text-amber">Leads</span>
          </Link>
          {signedIn && (
            <form method="post" action="/admin/logout">
              <button type="submit" className={buttonClass({ variant: "outlineLight", className: "h-10! px-4 text-base" })}>
                Sign out
              </button>
            </form>
          )}
        </div>
      </header>
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}
