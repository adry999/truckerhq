import "server-only";
import { CARRIERS } from "@/features/carriers/data/carriers";
import { fmcsaEnabled, searchFmcsaCarriers } from "@/features/carriers/server/fmcsa";
import { filterByStatus, matchSampleCarriers, type LookupMode } from "@/features/carriers/model/lookup";
import type { Carrier } from "@/features/carriers/model/carriers.types";

export type LookupSearch = {
  matched: Carrier[];
  shown: Carrier[];
  usingLiveData: boolean;
  liveSearchAvailable: boolean;
  /** FMCSA is configured but failed: show an error, never sample carriers. */
  liveError: boolean;
};

// Live FMCSA results when configured, sample data only when FMCSA is not configured.
export async function searchCarriers(rawQuery: string, status: string, mode: LookupMode = "All"): Promise<LookupSearch> {
  const live = await searchFmcsaCarriers(rawQuery, mode);
  const usingLiveData = live.status === "ok";
  const matched = live.status === "ok" ? live.carriers : live.status === "off" ? matchSampleCarriers(CARRIERS, rawQuery) : [];
  return {
    matched,
    shown: filterByStatus(matched, status),
    usingLiveData,
    liveSearchAvailable: fmcsaEnabled(),
    liveError: live.status === "error",
  };
}
