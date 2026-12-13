import type { Metadata } from "next";
import { AdminShell, LeadList, LeadTypeTabs, leadTypeBySlug, loadLeadList } from "@/features/admin-leads";
import { requireAdmin } from "@/server/admin/guard";

export const metadata: Metadata = { title: "Leads" };

export default async function AdminLeadsPage({ searchParams }: PageProps<"/admin">) {
  await requireAdmin();
  const { type } = await searchParams;
  const active = leadTypeBySlug(type);
  const result = await loadLeadList(active?.slug);

  return (
    <AdminShell signedIn>
      <div className="flex flex-col gap-5">
        <h1 className="font-display text-3xl font-extrabold uppercase leading-none">
          {active ? active.label : "All leads"}
        </h1>
        <LeadTypeTabs active={active?.slug} />
        <LeadList result={result} />
      </div>
    </AdminShell>
  );
}
