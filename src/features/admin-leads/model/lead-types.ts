import type { LeadTables } from "@/server/db/insert-row";
import { clip, dot, join, list, mc, text, type LeadRow } from "./row-values";

export type LeadTable = keyof LeadTables;

/** How one lead table shows up in the admin list. */
export type LeadType = {
  table: LeadTable;
  /** URL value of the ?type= filter. */
  slug: string;
  label: string;
  who: (row: LeadRow) => string;
  phone: (row: LeadRow) => string;
  /** MC or DOT number, labelled. */
  authority: (row: LeadRow) => string;
  summary: (row: LeadRow) => string;
};

const phone = (row: LeadRow) => text(row, "phone");

// Keyed by table, so a new entry in LeadTables fails typecheck until it is listed here.
const DEFINITIONS = {
  free_week_requests: {
    slug: "free-week",
    label: "Free week",
    who: (row) => text(row, "email"),
    phone,
    authority: (row) => mc(text(row, "mc_number")),
    summary: (row) => join([text(row, "language"), text(row, "page_path")]),
  },
  free_week_details: {
    slug: "free-week-details",
    label: "Free week details",
    who: (row) => join([text(row, "company_name"), text(row, "contact_name")]),
    phone,
    authority: (row) => text(row, "dot_or_mc"),
    summary: (row) =>
      clip(
        join([
          text(row, "trucks") && `${text(row, "trucks")} trucks`,
          text(row, "contact_method") && `prefers ${text(row, "contact_method")}`,
          text(row, "best_time"),
          text(row, "notes"),
        ]),
      ),
  },
  dispatch_requests: {
    slug: "dispatch",
    label: "Dispatch request",
    who: (row) => text(row, "name"),
    phone,
    authority: (row) => mc(text(row, "mc_number")) || text(row, "authority"),
    summary: (row) =>
      clip(
        join([
          join([text(row, "trucks") && `${text(row, "trucks")} ×`, text(row, "trailer_type")], " "),
          text(row, "driver_type"),
          text(row, "home_base") && `home ${text(row, "home_base")}`,
          list(row, "lanes"),
        ]),
      ),
  },
  job_applications: {
    slug: "jobs",
    label: "Job application",
    who: (row) => text(row, "full_name"),
    phone,
    authority: () => "",
    summary: (row) =>
      join([text(row, "job_slug"), text(row, "cdl_class") && `CDL ${text(row, "cdl_class")}`, text(row, "experience")]),
  },
  contact_messages: {
    slug: "contact",
    label: "Contact message",
    who: (row) => text(row, "name"),
    phone,
    authority: () => "",
    summary: (row) => clip(join([text(row, "topic"), text(row, "message")], ": ")),
  },
  hire_driver_requests: {
    slug: "hire-drivers",
    label: "Hire driver request",
    who: (row) => join([text(row, "company_name"), text(row, "contact_name")]),
    phone,
    authority: (row) => dot(text(row, "dot_number")),
    summary: (row) =>
      clip(join([text(row, "position"), text(row, "equipment"), text(row, "pay"), text(row, "home_base")])),
  },
  compliance_alert_signups: {
    slug: "compliance-alerts",
    label: "Compliance alerts",
    who: () => "",
    phone,
    authority: (row) => dot(text(row, "dot")),
    summary: (row) => {
      const watch = row["watch"];
      const on =
        watch && typeof watch === "object" && !Array.isArray(watch)
          ? Object.entries(watch).filter(([, v]) => v === true).map(([k]) => k)
          : [];
      return on.length ? `watching ${on.join(", ")}` : "";
    },
  },
  claims: {
    slug: "claims",
    label: "Carrier claim",
    who: (row) => text(row, "carrier_slug"),
    phone,
    authority: (row) => dot(text(row, "dot")),
    summary: (row) =>
      clip(join([text(row, "contact_method"), list(row, "equipment"), list(row, "lanes"), list(row, "also_show")])),
  },
} satisfies Record<LeadTable, Omit<LeadType, "table">>;

/** Tab order in the admin. */
export const LEAD_TYPES: readonly LeadType[] = (Object.keys(DEFINITIONS) as LeadTable[]).map((table) => ({
  table,
  ...DEFINITIONS[table],
}));

export function isLeadTable(value: unknown): value is LeadTable {
  return typeof value === "string" && Object.hasOwn(DEFINITIONS, value);
}

export function leadTypeByTable(table: LeadTable): LeadType {
  return LEAD_TYPES.find((t) => t.table === table)!;
}

/** The type for a ?type= value, or undefined for "all" and unknown values. */
export function leadTypeBySlug(slug: unknown): LeadType | undefined {
  return LEAD_TYPES.find((t) => t.slug === slug);
}
