/** An MC number as digits without leading zeros, so "MC-0123456" and "123456" match. */
export function normalizeMc(value: unknown): string {
  if (typeof value !== "string" && typeof value !== "number") return "";
  return String(value).replace(/\D/g, "").replace(/^0+/, "");
}

/** MC numbers that appear more than once, normalized. Blank values never count. */
export function repeatedMcNumbers(values: readonly unknown[]): Set<string> {
  const counts = new Map<string, number>();
  for (const value of values) {
    const mcNumber = normalizeMc(value);
    if (mcNumber) counts.set(mcNumber, (counts.get(mcNumber) ?? 0) + 1);
  }
  return new Set([...counts].filter(([, n]) => n > 1).map(([mcNumber]) => mcNumber));
}
