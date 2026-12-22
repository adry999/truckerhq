import type { Metadata } from "next";
import { Suspense } from "react";
import { buildMetadata } from "@/shared/seo/metadata";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import {
  DETAILS_PATH,
  FREE_WEEK_DETAILS_COPY,
  FreeWeekDetailsForm,
  FreeWeekDetailsFormFromUrl,
  FreeWeekDetailsHero,
} from "@/features/free-week";

const t = FREE_WEEK_DETAILS_COPY.RU;

// Reached from the offer email; personal, so never indexed and kept out of the sitemap.
export const metadata: Metadata = buildMetadata({
  title: t.metaTitle,
  description: t.metaDescription,
  path: DETAILS_PATH.RU,
  ogImage: false,
  locale: "ru_RU",
  robots: { index: false, follow: false },
  languages: { en: DETAILS_PATH.EN, ru: DETAILS_PATH.RU, "x-default": DETAILS_PATH.EN },
});

export default function FreeWeekRuPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader lang="RU" enHref={DETAILS_PATH.EN} ruHref={DETAILS_PATH.RU} />
      <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col">
        <FreeWeekDetailsHero lang="RU" />
        <section className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6 md:py-14">
          <Suspense fallback={<FreeWeekDetailsForm lang="RU" claimRef={null} />}>
            <FreeWeekDetailsFormFromUrl lang="RU" />
          </Suspense>
        </section>
      </main>
      <SiteFooter lang="RU" />
    </div>
  );
}
