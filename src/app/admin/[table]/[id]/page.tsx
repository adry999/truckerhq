import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminShell, LeadDetailView, loadLead } from "@/features/admin-leads";
import { requireAdmin } from "@/server/admin/guard";

export const metadata: Metadata = { title: "Lead" };

export default async function AdminLeadPage({ params }: PageProps<"/admin/[table]/[id]">) {
  await requireAdmin();
  const { table, id } = await params;
  const detail = await loadLead(table, id);
  if (!detail) notFound();

  return (
    <AdminShell signedIn>
      <LeadDetailView detail={detail} />
    </AdminShell>
  );
}
