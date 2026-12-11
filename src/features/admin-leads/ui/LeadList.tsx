import Link from "next/link";
import { Badge } from "@/shared/ui/Badge";
import { Card } from "@/shared/ui/Card";
import { EmptyState } from "@/shared/ui/EmptyState";
import { Notice } from "@/shared/ui/Notice";
import { formatTimestamp } from "@/features/admin-leads/model/format";
import { leadPath } from "@/features/admin-leads/model/paths";
import type { LeadListItem, LeadListResult } from "@/features/admin-leads/server/leads";

function LeadCard({ lead }: { lead: LeadListItem }) {
  return (
    <Card className="flex flex-col gap-2 p-4">
      <div className="flex flex-wrap items-center gap-2 text-sm text-ink-2">
        <time dateTime={lead.createdAt}>{formatTimestamp(lead.createdAt)}</time>
        <Badge variant="muted" className="text-[13px]">{lead.typeLabel}</Badge>
        {lead.repeatMc && <Badge variant="amber" className="text-[13px]">REPEAT MC</Badge>}
        {lead.details && (
          <Link href={leadPath(lead.details)} className="font-semibold text-green underline underline-offset-4">
            Details received
          </Link>
        )}
      </div>
      <Link href={leadPath(lead)} className="w-fit text-lg font-semibold text-asphalt underline-offset-4 hover:underline">
        {lead.who || `${lead.typeLabel} #${lead.id}`}
      </Link>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {lead.phone && (
          <a href={`tel:${lead.phone}`} className="font-semibold text-green underline underline-offset-4">
            {lead.phone}
          </a>
        )}
        {lead.authority && <span className="font-semibold text-ink-3">{lead.authority}</span>}
      </div>
      {lead.summary && <p className="text-sm text-ink-2">{lead.summary}</p>}
    </Card>
  );
}

export function LeadList({ result }: { result: LeadListResult }) {
  return (
    <div className="flex flex-col gap-3">
      {result.notConfigured && (
        <Notice>Supabase is not configured (SUPABASE_URL and SUPABASE_SECRET_KEY), so there are no leads to show.</Notice>
      )}
      {result.failed.length > 0 && <Notice>Could not load: {result.failed.join(", ")}. Reload to try again.</Notice>}
      {result.items.length === 0 ? (
        !result.notConfigured && <EmptyState>No leads yet.</EmptyState>
      ) : (
        <ol className="flex flex-col gap-3">
          {result.items.map((lead) => (
            <li key={`${lead.table}-${lead.id}`}>
              <LeadCard lead={lead} />
            </li>
          ))}
        </ol>
      )}
      {result.capped && <p className="text-sm text-grey">Showing the latest {result.items.length} leads.</p>}
    </div>
  );
}
