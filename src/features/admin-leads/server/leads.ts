import "server-only";
import { requireAdmin } from "@/server/admin/guard";
import { selectRows, type SelectResult } from "@/server/db/select-rows";
import {
  LEAD_TYPES,
  isLeadTable,
  leadTypeBySlug,
  leadTypeByTable,
  type LeadTable,
  type LeadType,
} from "@/features/admin-leads/model/lead-types";
import { normalizeMc, repeatedMcNumbers } from "@/features/admin-leads/model/repeat-mc";
import { rowId, text, type LeadRow } from "@/features/admin-leads/model/row-values";

/** Rows shown per table, and in the merged "all" list. */
export const LIST_LIMIT = 200;
// Enough to see every free-week claim when counting repeat MCs and matching details.
const LOOKUP_LIMIT = 5000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Select = (
  table: LeadTable,
  options: {
    columns?: readonly string[];
    filters?: Record<string, { eq: string | number }>;
    limit?: number;
  },
) => Promise<SelectResult<LeadRow>>;

export type LeadDeps = { requireAdmin: () => Promise<void>; select: Select };

const defaultDeps: LeadDeps = {
  requireAdmin: () => requireAdmin(),
  select: (table, options) => selectRows(table, options as never) as Promise<SelectResult<LeadRow>>,
};

export type LeadRef = { table: LeadTable; id: number; createdAt: string };

export type LeadListItem = LeadRef & {
  typeLabel: string;
  who: string;
  phone: string;
  authority: string;
  summary: string;
  repeatMc: boolean;
  /** Free-week claims: the details row sent for the same ref, if any. */
  details: LeadRef | null;
};

export type LeadListResult = {
  items: LeadListItem[];
  /** Labels of tables that could not be read. */
  failed: string[];
  notConfigured: boolean;
  /** True when some rows are left out by the limit. */
  capped: boolean;
};

const refOf = (table: LeadTable, row: LeadRow): LeadRef | null => {
  const id = rowId(row);
  return id === null ? null : { table, id, createdAt: text(row, "created_at") };
};

/** Free-week lookups: repeated MCs over every claim, and details rows by ref. */
async function freeWeekContext(select: Select) {
  const [claims, details] = await Promise.all([
    select("free_week_requests", { columns: ["mc_number"], limit: LOOKUP_LIMIT }),
    select("free_week_details", { columns: ["id", "ref", "created_at"], limit: LOOKUP_LIMIT }),
  ]);
  const repeated = repeatedMcNumbers(claims.ok ? claims.rows.map((r) => r["mc_number"]) : []);
  const detailsByRef = new Map<string, LeadRef>();
  // Newest first, so the first row seen for a ref is the latest one.
  for (const row of details.ok ? details.rows : []) {
    const ref = text(row, "ref");
    const link = refOf("free_week_details", row);
    if (ref && link && !detailsByRef.has(ref)) detailsByRef.set(ref, link);
  }
  return { repeated, detailsByRef };
}

function toItem(type: LeadType, row: LeadRow, context: Awaited<ReturnType<typeof freeWeekContext>> | null) {
  const ref = refOf(type.table, row);
  if (!ref) return null;
  const isClaim = type.table === "free_week_requests";
  return {
    ...ref,
    typeLabel: type.label,
    who: type.who(row),
    phone: type.phone(row),
    authority: type.authority(row),
    summary: type.summary(row),
    repeatMc: isClaim && Boolean(context?.repeated.has(normalizeMc(row["mc_number"]))),
    details: (isClaim && context?.detailsByRef.get(text(row, "ref"))) || null,
  } satisfies LeadListItem;
}

/**
 * Leads for the admin list, newest first: one type (`?type=` slug) or all of them merged.
 * Checks the admin session itself, so it never returns data to a caller that skipped it.
 */
export async function loadLeadList(slug: unknown, deps: LeadDeps = defaultDeps): Promise<LeadListResult> {
  await deps.requireAdmin();

  const only = leadTypeBySlug(slug);
  const types = only ? [only] : LEAD_TYPES;
  const needsFreeWeek = types.some((t) => t.table === "free_week_requests");
  const [results, context] = await Promise.all([
    Promise.all(types.map((t) => deps.select(t.table, { limit: LIST_LIMIT }))),
    needsFreeWeek ? freeWeekContext(deps.select) : Promise.resolve(null),
  ]);

  const items: LeadListItem[] = [];
  const failed: string[] = [];
  let notConfigured = false;
  let capped = false;
  results.forEach((result, i) => {
    const type = types[i]!;
    if (!result.ok) {
      if (result.reason === "not-configured") notConfigured = true;
      else failed.push(type.label);
      return;
    }
    if (result.rows.length >= LIST_LIMIT) capped = true;
    for (const row of result.rows) {
      const item = toItem(type, row, context);
      if (item) items.push(item);
    }
  });

  items.sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id);
  if (items.length > LIST_LIMIT) capped = true;
  return { items: items.slice(0, LIST_LIMIT), failed, notConfigured, capped };
}

export type LeadDetail = {
  type: LeadType;
  row: LeadRow;
  repeatMc: boolean;
  /** Linked rows: details for a claim, the claim for details, other claims for the same MC. */
  related: { label: string; links: LeadRef[] }[];
};

const ID = /^[1-9]\d{0,15}$/;

/** One lead with every column, or null for an unknown table, a bad id or a missing row. */
export async function loadLead(
  table: string,
  id: string,
  deps: LeadDeps = defaultDeps,
): Promise<LeadDetail | null> {
  await deps.requireAdmin();
  if (!isLeadTable(table) || !ID.test(id)) return null;

  const found = await deps.select(table, { filters: { id: { eq: Number(id) } }, limit: 1 });
  const row = found.ok ? found.rows[0] : undefined;
  if (!row) return null;

  const detail: LeadDetail = { type: leadTypeByTable(table), row, repeatMc: false, related: [] };
  const ref = text(row, "ref");
  const lookup = async (other: LeadTable, column: string, value: string) => {
    const result = await deps.select(other, {
      columns: ["id", "created_at"],
      filters: { [column]: { eq: value } },
      limit: LIST_LIMIT,
    });
    return result.ok ? result.rows.map((r) => refOf(other, r)).filter((r) => r !== null) : [];
  };

  if (table === "free_week_requests") {
    const mcNumber = normalizeMc(row["mc_number"]);
    const [details, sameMc] = await Promise.all([
      UUID.test(ref) ? lookup("free_week_details", "ref", ref) : [],
      mcNumber ? lookup("free_week_requests", "mc_number", mcNumber) : [],
    ]);
    const others = sameMc.filter((r) => r.id !== rowId(row));
    detail.repeatMc = others.length > 0;
    detail.related.push({ label: "Details received", links: details });
    detail.related.push({ label: "Other claims for this MC", links: others });
  } else if (table === "free_week_details" && UUID.test(ref)) {
    detail.related.push({ label: "Free week claim", links: await lookup("free_week_requests", "ref", ref) });
  }
  return detail;
}
