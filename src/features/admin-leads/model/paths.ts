import type { LeadTable } from "./lead-types";

export const ADMIN_HOME = "/admin";

export const leadPath = ({ table, id }: { table: LeadTable; id: number }) => `${ADMIN_HOME}/${table}/${id}`;

export const listPath = (slug?: string) => (slug ? `${ADMIN_HOME}?type=${encodeURIComponent(slug)}` : ADMIN_HOME);
