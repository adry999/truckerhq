import Link from "next/link";
import { Badge } from "@/shared/ui/Badge";
import { Card } from "@/shared/ui/Card";
import { Eyebrow } from "@/shared/ui/Eyebrow";
import { fieldLabel, formatFieldValue, formatTimestamp } from "@/features/admin-leads/model/format";
import { leadPath, listPath } from "@/features/admin-leads/model/paths";
import { rowId } from "@/features/admin-leads/model/row-values";
import type { LeadDetail } from "@/features/admin-leads/server/leads";

function FieldValue({ name, value }: { name: string; value: unknown }) {
  const shown = formatFieldValue(name, value);
  if (name === "phone" && typeof value === "string" && value) {
    return <a href={`tel:${value}`} className="text-green underline underline-offset-4">{shown}</a>;
  }
  if (name === "email" && typeof value === "string" && value) {
    return <a href={`mailto:${value}`} className="text-green underline underline-offset-4">{shown}</a>;
  }
  return <>{shown}</>;
}

export function LeadDetailView({ detail }: { detail: LeadDetail }) {
  const { type, row } = detail;
  return (
    <div className="flex flex-col gap-5">
      <Link href={listPath(type.slug)} className="w-fit text-sm font-semibold text-green underline underline-offset-4">
        ← All {type.label.toLowerCase()} leads
      </Link>
      <div className="flex flex-col gap-2">
        <Eyebrow as="p">{type.label}</Eyebrow>
        <h1 className="font-display text-3xl font-extrabold uppercase leading-none">
          {type.who(row) || `${type.label} #${rowId(row)}`}
        </h1>
        {detail.repeatMc && <Badge variant="amber" className="text-meta">REPEAT MC</Badge>}
      </div>

      {detail.related.length > 0 && (
        <Card className="flex flex-col gap-3 p-4">
          {detail.related.map((group) => (
            <div key={group.label} className="flex flex-col gap-1 text-sm">
              <span className="font-semibold">{group.label}</span>
              {group.links.length === 0 ? (
                <span className="text-grey">None</span>
              ) : (
                <ul className="flex flex-wrap gap-x-4 gap-y-1">
                  {group.links.map((link) => (
                    <li key={link.id}>
                      <Link href={leadPath(link)} className="text-green underline underline-offset-4">
                        #{link.id}, {formatTimestamp(link.createdAt)}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </Card>
      )}

      <Card className="p-4 sm:p-6">
        <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[minmax(10rem,auto)_1fr]">
          {Object.entries(row).map(([name, value]) => (
            <div key={name} className="contents">
              <dt className="text-sm font-semibold text-ink-2">{fieldLabel(name)}</dt>
              <dd className="mb-2 break-words whitespace-pre-wrap sm:mb-0">
                <FieldValue name={name} value={value} />
              </dd>
            </div>
          ))}
        </dl>
      </Card>
    </div>
  );
}
