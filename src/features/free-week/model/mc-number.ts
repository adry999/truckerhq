const MAX_DIGITS = 8;

/**
 * "MC-012345", "mc 12345" -> "12345". Digits only, leading zeros dropped, so one carrier's
 * repeat claims share a value. Returns "" when nothing usable is left.
 */
export function normalizeMcNumber(value: string): string {
  const digits = value.replace(/\D/g, "").replace(/^0+/, "");
  return digits.length > MAX_DIGITS ? "" : digits;
}
