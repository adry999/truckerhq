import type { Metadata } from "next";
import { languageAlternates } from "@/shared/i18n/alternates";
import { buildMetadata } from "@/shared/seo/metadata";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { Suspense } from "react";
import { ComplianceAlertsForm, ComplianceAlertsFormFromUrl } from "@/features/compliance";

export const metadata: Metadata = buildMetadata({
  title: "FMCSA Compliance Alerts: Join the Waitlist",
  description:
    "Coming soon: a text when your authority, insurance filing, UCR or safety status changes. Join the free waitlist.",
  path: "/tools/compliance-alerts",
  ogImage: false,
  languages: languageAlternates("/tools/compliance-alerts"),
});

export default function ComplianceAlertsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col">

        <section className="bg-asphalt text-offwhite">
          <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 sm:px-6 md:py-16">
            <div className="flex flex-wrap gap-2 text-sm text-on-dark-muted">
              <a href="/tools" className="text-offwhite">Tools</a>
              <span>/</span>
              <span>Compliance Alerts</span>
            </div>
            <h1 className="font-display text-5xl font-extrabold uppercase leading-[0.9] sm:text-6xl md:text-7xl">
              Know before the broker does
            </h1>
            <p className="max-w-xl text-lg leading-relaxed text-on-dark">
              Alerts are launching soon. Join the list and we&apos;ll text you
              when they go live, so you hear about changes to your authority,
              insurance filing or safety status. Free, in English or Russian.
            </p>
          </div>
          <div className="road-line h-1.5" />
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 md:py-14">
          <Suspense fallback={<ComplianceAlertsForm />}>
            <ComplianceAlertsFormFromUrl />
          </Suspense>
        </section>

      </main>
      <SiteFooter />
    </div>
  );
}
