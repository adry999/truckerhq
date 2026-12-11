export type ProfitInputs = {
  loadPay: number;
  loadedMiles: number;
  deadheadMiles: number;
  fuelPrice: number;
  mpg: number;
  maintenancePerMile: number;
  tolls: number;
  truckPayment: number;
  trailerPayment: number;
  insurance: number;
  otherWeekly: number;
  dispatchFee: number;
  weekMiles: number;
};

/** Inputs that must be above zero for the result to mean anything. */
export type RequiredInput = "mpg" | "weekMiles";

export type ProfitResult = {
  loadPay: number;
  totalMiles: number;
  fuel: number;
  maintenance: number;
  tolls: number;
  fixed: number;
  totalCost: number;
  profit: number;
  perMile: number;
  ratePerLoadedMile: number;
  breakEvenPerLoadedMile: number;
  /** Required inputs that are empty or zero. While any is missing there is no verdict. */
  missing: RequiredInput[];
};

export type VerdictKey = "good" | "thin" | "losing";

export const GOOD_PER_MILE = 0.5;

const VERDICT_LABELS: Record<VerdictKey, string> = {
  good: "GOOD LOAD",
  thin: "THIN MARGIN",
  losing: "LOSING MONEY",
};

function clamp(value: number): number {
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}

function divide(numerator: number, denominator: number): number {
  return denominator > 0 ? numerator / denominator : 0;
}

export function calcProfit(inputs: ProfitInputs): ProfitResult {
  const loadPay = clamp(inputs.loadPay);
  const loadedMiles = clamp(inputs.loadedMiles);
  const totalMiles = loadedMiles + clamp(inputs.deadheadMiles);
  const fuel = divide(totalMiles, clamp(inputs.mpg)) * clamp(inputs.fuelPrice);
  const maintenance = clamp(inputs.maintenancePerMile) * totalMiles;
  const tolls = clamp(inputs.tolls);
  const weeklyFixed =
    clamp(inputs.truckPayment) +
    clamp(inputs.trailerPayment) +
    clamp(inputs.insurance) +
    clamp(inputs.otherWeekly) +
    clamp(inputs.dispatchFee);
  const fixed = divide(weeklyFixed, clamp(inputs.weekMiles)) * totalMiles;
  const totalCost = fuel + maintenance + tolls + fixed;
  const profit = loadPay - totalCost;
  const missing: RequiredInput[] = [];
  if (clamp(inputs.mpg) <= 0) missing.push("mpg");
  if (clamp(inputs.weekMiles) <= 0) missing.push("weekMiles");

  return {
    loadPay,
    totalMiles,
    fuel,
    maintenance,
    tolls,
    fixed,
    totalCost,
    profit,
    perMile: divide(profit, totalMiles),
    ratePerLoadedMile: divide(loadPay, loadedMiles),
    breakEvenPerLoadedMile: divide(totalCost, loadedMiles),
    missing,
  };
}

/** `null` when there are no miles to rate: a per-mile verdict would be meaningless. */
export function verdictFor(
  profit: number,
  perMile: number,
  totalMiles: number,
): { key: VerdictKey; label: string } | null {
  if (profit < 0) return { key: "losing", label: VERDICT_LABELS.losing };
  if (totalMiles <= 0) return null;
  const key: VerdictKey = perMile >= GOOD_PER_MILE ? "good" : "thin";
  return { key, label: VERDICT_LABELS[key] };
}

/** Verdict for a full result: `null` while a required input (mpg, miles per week) is missing. */
export function verdictOf(result: ProfitResult): { key: VerdictKey; label: string } | null {
  if (result.missing.length > 0) return null;
  return verdictFor(result.profit, result.perMile, result.totalMiles);
}
