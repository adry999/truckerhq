import "server-only";
import { supabaseRest } from "@/server/db/supabase-rest";
import type { LeadTables } from "@/server/db/insert-row";
import { httpRequest } from "@/server/http/http-request";

/** A lead row as stored: the inserted columns plus what the database adds. */
export type StoredRow<T extends keyof LeadTables> = LeadTables[T] & { id: number; created_at: string };

type Filter = { eq: string | number } | { in: readonly (string | number)[] };

export type SelectOptions<Row, K extends keyof Row> = {
  /** Columns to return; all of them when omitted. */
  columns?: readonly K[];
  filters?: Partial<Record<keyof Row & string, Filter>>;
  /** Defaults to newest first. */
  order?: { column: keyof Row & string; ascending?: boolean };
  limit?: number;
};

export type SelectResult<Row> =
  | { ok: true; rows: Row[] }
  | { ok: false; reason: "not-configured" | "failed" };

const DEFAULT_LIMIT = 200;
const MAX_LIMIT = 5000;

// PostgREST reserves , . : ( ) in filter values; quote list items so they stay literal.
const listItem = (v: string | number) => (typeof v === "number" ? String(v) : `"${v.replace(/["\\]/g, "\\$&")}"`);

function filterValue(filter: Filter): string {
  return "eq" in filter ? `eq.${filter.eq}` : `in.(${filter.in.map(listItem).join(",")})`;
}

/**
 * Server-only read from a lead table via PostgREST, with the secret key only (anon has
 * no read grant). Never cached: lead data is personal and must always be fresh.
 * Never throws; a missing config or a failed request comes back as `ok: false`.
 */
export async function selectRows<
  T extends keyof LeadTables,
  K extends keyof StoredRow<T> & string = keyof StoredRow<T> & string,
>(
  table: T,
  options: SelectOptions<StoredRow<T>, K> = {},
  request: typeof httpRequest = httpRequest,
): Promise<SelectResult<Pick<StoredRow<T>, K>>> {
  const rest = supabaseRest({ secretOnly: true });
  if (!rest) return { ok: false, reason: "not-configured" };

  const { column = "created_at", ascending = false } = options.order ?? {};
  const limit = Math.min(Math.max(1, Math.trunc(options.limit ?? DEFAULT_LIMIT)), MAX_LIMIT);
  const params = new URLSearchParams({
    select: options.columns?.length ? options.columns.join(",") : "*",
    // id breaks ties between rows saved in the same instant.
    order: [column, "id"]
      .filter((c, i, all) => all.indexOf(c) === i)
      .map((c) => `${c}.${ascending ? "asc" : "desc"}`)
      .join(","),
    limit: String(limit),
  });
  for (const [name, filter] of Object.entries(options.filters ?? {}) as [string, Filter | undefined][]) {
    if (filter) params.append(name, filterValue(filter));
  }

  const result = await request("supabase", `${rest.baseUrl}/${table}?${params}`, {
    method: "GET",
    headers: { ...rest.headers, Accept: "application/json" },
    cache: "no-store",
  });
  if (!result.ok) return { ok: false, reason: "failed" };

  try {
    const rows: unknown = JSON.parse(result.text);
    if (!Array.isArray(rows)) throw new Error("not an array");
    return { ok: true, rows: rows as Pick<StoredRow<T>, K>[] };
  } catch {
    console.error(`[supabase] unexpected response reading ${table}`);
    return { ok: false, reason: "failed" };
  }
}
