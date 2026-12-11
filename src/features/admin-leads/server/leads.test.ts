import { describe, it, expect, vi } from "vitest";
import type { LeadTable } from "@/features/admin-leads/model/lead-types";
import type { LeadRow } from "@/features/admin-leads/model/row-values";
import { loadLead, loadLeadList, type LeadDeps } from "./leads";

const REF_A = "0b7c2c1e-9a51-4c43-9a3e-2f1b8b1e0a01";
const REF_B = "0b7c2c1e-9a51-4c43-9a3e-2f1b8b1e0a02";

const TABLES: Partial<Record<LeadTable, LeadRow[]>> = {
  free_week_requests: [
    { id: 3, created_at: "2026-12-11T10:00:00Z", mc_number: "123456", phone: "+13125550100", email: "a@b.co", ref: REF_A },
    { id: 2, created_at: "2026-12-10T10:00:00Z", mc_number: "999", phone: "+13125550101", email: "", ref: REF_B },
    { id: 1, created_at: "2026-12-09T10:00:00Z", mc_number: "123456", phone: "+13125550102", email: "", ref: REF_B },
  ],
  free_week_details: [{ id: 7, created_at: "2026-12-11T11:00:00Z", ref: REF_A, company_name: "Acme", contact_name: "Ann", phone: "+13125550100" }],
  contact_messages: [{ id: 5, created_at: "2026-12-10T12:00:00Z", name: "Bob", phone: "+13125550199", topic: "Pricing", message: "Hi" }],
};

/** A fake PostgREST: applies eq filters and column picks over TABLES. */
function fakeSelect() {
  return vi.fn<LeadDeps["select"]>(async (table, options) => {
    let rows = TABLES[table] ?? [];
    for (const [column, filter] of Object.entries(options.filters ?? {})) {
      rows = rows.filter((r) => String(r[column]) === String(filter.eq));
    }
    if (options.columns) rows = rows.map((r) => Object.fromEntries(options.columns!.map((c) => [c, r[c]])));
    return { ok: true, rows: rows.slice(0, options.limit) };
  });
}

const signedIn = () => ({ requireAdmin: vi.fn(async () => {}), select: fakeSelect() });

describe("admin lead data access", () => {
  it("refuses to read anything without a valid session", async () => {
    const select = fakeSelect();
    const requireAdmin = vi.fn(async () => {
      throw Object.assign(new Error("NEXT_REDIRECT"), { digest: "NEXT_REDIRECT;replace;/admin/login;307;" });
    });

    await expect(loadLeadList(undefined, { requireAdmin, select })).rejects.toThrow("NEXT_REDIRECT");
    await expect(loadLead("free_week_requests", "3", { requireAdmin, select })).rejects.toThrow("NEXT_REDIRECT");
    expect(select).not.toHaveBeenCalled();
  });
});

describe("loadLeadList", () => {
  it("merges every table newest first", async () => {
    const { items } = await loadLeadList(undefined, signedIn());
    expect(items.map((i) => `${i.table}#${i.id}`)).toEqual([
      "free_week_details#7",
      "free_week_requests#3",
      "contact_messages#5",
      "free_week_requests#2",
      "free_week_requests#1",
    ]);
  });

  it("flags repeat MCs and links claims to their details by ref", async () => {
    const { items } = await loadLeadList("free-week", signedIn());
    const byId = new Map(items.map((i) => [i.id, i]));
    expect(byId.get(3)).toMatchObject({ repeatMc: true, authority: "MC 123456", details: { table: "free_week_details", id: 7 } });
    expect(byId.get(1)).toMatchObject({ repeatMc: true, details: null });
    expect(byId.get(2)).toMatchObject({ repeatMc: false, details: null });
  });

  it("reads one table, capped at 200 rows, when a type is chosen", async () => {
    const deps = signedIn();
    const { items } = await loadLeadList("contact", deps);
    expect(items).toHaveLength(1);
    expect(deps.select).toHaveBeenCalledTimes(1);
    expect(deps.select).toHaveBeenCalledWith("contact_messages", { limit: 200 });
  });

  it("reports tables that failed and a missing Supabase config", async () => {
    const select = vi.fn<LeadDeps["select"]>(async (table) =>
      table === "claims" ? { ok: false, reason: "failed" } : { ok: false, reason: "not-configured" },
    );
    const result = await loadLeadList(undefined, { requireAdmin: async () => {}, select });
    expect(result.failed).toEqual(["Carrier claim"]);
    expect(result.notConfigured).toBe(true);
    expect(result.items).toEqual([]);
  });
});

describe("loadLead", () => {
  it("returns every column of a claim with its details and other claims for the MC", async () => {
    const detail = await loadLead("free_week_requests", "3", signedIn());
    expect(detail?.row).toEqual(TABLES.free_week_requests![0]);
    expect(detail?.repeatMc).toBe(true);
    expect(detail?.related).toEqual([
      { label: "Details received", links: [{ table: "free_week_details", id: 7, createdAt: "2026-12-11T11:00:00Z" }] },
      { label: "Other claims for this MC", links: [{ table: "free_week_requests", id: 1, createdAt: "2026-12-09T10:00:00Z" }] },
    ]);
  });

  it("links details back to their claim", async () => {
    const detail = await loadLead("free_week_details", "7", signedIn());
    expect(detail?.related).toEqual([
      { label: "Free week claim", links: [{ table: "free_week_requests", id: 3, createdAt: "2026-12-11T10:00:00Z" }] },
    ]);
  });

  it.each([
    ["an unknown table", "sms_sends", "1"],
    ["a non-numeric id", "contact_messages", "1 or 1=1"],
    ["a missing row", "contact_messages", "404"],
  ])("returns null for %s", async (_name, table, id) => {
    const deps = signedIn();
    expect(await loadLead(table, id, deps)).toBeNull();
    if (table === "sms_sends") expect(deps.select).not.toHaveBeenCalled();
  });
});
