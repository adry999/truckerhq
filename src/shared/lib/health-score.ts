// Carrier Health Score bands: >=80 GOOD, 60-79 WATCH, <60 RISK.
export function healthColor(score: number): string {
  if (score >= 80) return "var(--color-green)";
  if (score >= 60) return "var(--color-amber)";
  return "var(--color-red)";
}

export function healthOnColor(score: number): string {
  return score >= 60 && score < 80 ? "var(--color-asphalt)" : "var(--color-offwhite)";
}

export function healthTextColor(score: number): string {
  if (score >= 80) return "var(--color-green)";
  if (score >= 60) return "var(--color-amber-ink)";
  return "var(--color-red)";
}

export function healthLabel(score: number): string {
  if (score >= 80) return "GOOD";
  if (score >= 60) return "WATCH";
  return "RISK";
}
