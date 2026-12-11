import "server-only";
import type { Carrier, CarrierStatus } from "@/features/carriers/model/carriers.types";
import { parseLookupQuery, type LookupMode } from "@/features/carriers/model/lookup";
import { serverEnv } from "@/server/env";
import { httpRequest } from "@/server/http/http-request";

// FMCSA QCMobile API. Needs FMCSA_WEBKEY (free, from
// https://mobile.fmcsa.dot.gov/QCDevsite/docs/apiAccess). FMCSA publishes no
// response schema, so every field read in toCarrier() is optional.

const BASE_URL = "https://mobile.fmcsa.dot.gov/qc/services/carriers";

export function fmcsaEnabled(): boolean {
  return !!serverEnv().FMCSA_WEBKEY;
}

type RawFmcsaCarrier = {
  dotNumber?: number | string;
  legalName?: string;
  dbaName?: string;
  phyCity?: string;
  phyState?: string;
  statusCode?: string; // "A" active, "I" inactive
  allowedToOperate?: string; // "Y" / "N"
  bipdInsuranceOnFile?: string; // "Y" / "N"
  cargoInsuranceOnFile?: string; // "Y" / "N"
  safetyRating?: string; // "S" satisfactory, "C" conditional, "U" unsatisfactory, ""
  totalDrivers?: number | string;
  totalPowerUnits?: number | string;
  driverOosRate?: number | string;
  vehicleOosRate?: number | string;
  crashTotal?: number | string;
  mcNumber?: string;
  docketNumber?: string;
};

type FmcsaEnvelope =
  | { content?: { carrier?: RawFmcsaCarrier } }
  | { content?: { carrier?: RawFmcsaCarrier }[] };

/** "error" when FMCSA could not be reached or answered with garbage. */
async function fmcsaFetch(path: string): Promise<FmcsaEnvelope | "error"> {
  const webKey = serverEnv().FMCSA_WEBKEY ?? "";

  const url = `${BASE_URL}${path}${path.includes("?") ? "&" : "?"}webKey=${encodeURIComponent(webKey)}`;

  const res = await httpRequest("fmcsa", url, {
    // FMCSA data doesn't change minute to minute; cache each unique
    // lookup for an hour so repeat searches don't hammer the API.
    next: { revalidate: 3600 },
    timeoutMs: 8000,
  });
  // A 404 is FMCSA's answer for "no such carrier", not an outage.
  if (!res.ok) return res.kind === "http" && res.status === 404 ? {} : "error";

  try {
    return JSON.parse(res.text) as FmcsaEnvelope;
  } catch {
    console.error("[fmcsa] response was not valid JSON");
    return "error";
  }
}

function num(v: number | string | undefined, fallback = 0): number {
  if (v === undefined || v === null) return fallback;
  const n = typeof v === "number" ? v : parseFloat(v);
  return Number.isFinite(n) ? n : fallback;
}

function slugify(name: string, dot: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return `${base}-${dot}`;
}

/** Our own 0-100 rollup, not an FMCSA-published score. Mirrors the
 *  weighting shown on /tools/carrier-lookup: Authority 30, Insurance 25,
 *  Inspections 30, Crashes 15. */
function computeHealthScore(c: RawFmcsaCarrier): number {
  let score = 0;

  const active = c.statusCode === "A" && c.allowedToOperate === "Y";
  score += active ? 30 : c.allowedToOperate === "Y" ? 18 : 0;

  score += c.bipdInsuranceOnFile === "Y" ? 15 : 0;
  score += c.cargoInsuranceOnFile === "Y" ? 10 : 0;

  const vehicleOos = num(c.vehicleOosRate);
  const driverOos = num(c.driverOosRate);
  const inspectionScore = 30 - Math.min(20, vehicleOos * 0.6) - Math.min(10, driverOos * 1.5);
  score += Math.max(0, inspectionScore);

  const crashes = num(c.crashTotal);
  score += Math.max(0, 15 - crashes * 3);

  if (c.safetyRating === "U") score = Math.min(score, 40);
  if (c.safetyRating === "C") score = Math.min(score, 70);

  return Math.max(0, Math.min(100, Math.round(score)));
}

function statusFor(c: RawFmcsaCarrier, score: number): CarrierStatus {
  if (c.statusCode !== "A" || c.allowedToOperate !== "Y") return "INACTIVE";
  if (score < 70) return "WARNING";
  return "ACTIVE";
}

function toCarrier(c: RawFmcsaCarrier): Carrier {
  const dot = String(c.dotNumber ?? "");
  const name = c.dbaName || c.legalName || "Unknown carrier";
  const score = computeHealthScore(c);
  return {
    slug: slugify(name, dot),
    name,
    city: c.phyCity ?? "—",
    st: c.phyState ?? "—",
    dot,
    mc: c.mcNumber ? `MC ${c.mcNumber}` : c.docketNumber ? `MC ${c.docketNumber}` : "—",
    trucks: num(c.totalPowerUnits),
    drivers: num(c.totalDrivers),
    status: statusFor(c, score),
    score,
    ageMonths: 0,
    insurance: c.bipdInsuranceOnFile === "Y" ? "ok" : "none",
    insuranceDate: "—",
    inspections: 0,
    oosVehicle: num(c.vehicleOosRate),
    oosDriver: num(c.driverOosRate),
    crashes: num(c.crashTotal),
    equipment: "—",
  };
}

function extractCarriers(envelope: FmcsaEnvelope | null): RawFmcsaCarrier[] {
  if (!envelope?.content) return [];
  const content = envelope.content;
  if (Array.isArray(content)) {
    return content.map((e) => e.carrier).filter((c): c is RawFmcsaCarrier => !!c);
  }
  return content.carrier ? [content.carrier] : [];
}

type MatchedBy = NonNullable<Carrier["matchedBy"]>;

/** `off`: no FMCSA key, show sample data. `error`: FMCSA failed, never show samples. */
export type FmcsaSearch = { status: "off" } | { status: "error" } | { status: "ok"; carriers: Carrier[] };

async function fetchCarriers(path: string, matchedBy?: MatchedBy): Promise<Carrier[] | "error"> {
  const envelope = await fmcsaFetch(path);
  if (envelope === "error") return "error";
  return extractCarriers(envelope).map((c) => ({ ...toCarrier(c), ...(matchedBy ? { matchedBy } : {}) }));
}

/**
 * Search live FMCSA data by DOT, MC/docket number, or company name. Bare digits in
 * "All" mode are looked up as both a DOT and an MC number, and each result says
 * which one it matched.
 */
export async function searchFmcsaCarriers(query: string, mode: LookupMode = "All"): Promise<FmcsaSearch> {
  if (!fmcsaEnabled()) return { status: "off" };
  const parsed = parseLookupQuery(query, mode);
  if (!parsed) return { status: "ok", carriers: [] };

  let results: (Carrier[] | "error")[];
  if (parsed.kind === "dot") results = [await fetchCarriers(`/${parsed.value}`, "DOT")];
  else if (parsed.kind === "docket") results = [await fetchCarriers(`/docket-number/${parsed.value}`, "MC")];
  else if (parsed.kind === "digits") {
    results = await Promise.all([
      fetchCarriers(`/${parsed.value}`, "DOT"),
      fetchCarriers(`/docket-number/${parsed.value}`, "MC"),
    ]);
  } else results = [await fetchCarriers(`/name/${encodeURIComponent(parsed.value)}`)];

  const found = results.filter((r): r is Carrier[] => r !== "error").flat();
  // Only an error if nothing came back: one failed half of a DOT+MC lookup still answers.
  if (found.length === 0 && results.includes("error")) return { status: "error" };

  const seen = new Set<string>();
  const carriers = found.filter((c) => {
    const key = c.dot || c.slug;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return { status: "ok", carriers };
}
