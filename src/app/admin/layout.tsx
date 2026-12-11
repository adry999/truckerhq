import type { Metadata } from "next";
import RootDocument from "@/components/RootDocument";
import { SITE_URL } from "@/shared/config/site";

// Every admin page depends on the request (session cookie, live lead data): never prerender.
export const dynamic = "force-dynamic";

// Private: never indexed or followed. Headers (no-store, X-Robots-Tag) are in next.config.ts.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Trucker HQ", template: "%s | Trucker HQ" },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  referrer: "no-referrer",
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <RootDocument lang="en" publicSite={false}>
      {children}
    </RootDocument>
  );
}
