import type { CarrierStatus } from "@/features/carriers/model/carriers.types";

export const STATUS_COLORS: Record<CarrierStatus, { bg: string; fg: string; dot: string }> = {
  ACTIVE: { bg: "var(--color-green-tint)", fg: "var(--color-green)", dot: "var(--color-green)" },
  WARNING: { bg: "var(--color-amber-soft)", fg: "var(--color-amber-ink)", dot: "var(--color-amber)" },
  INACTIVE: { bg: "var(--color-red-tint)", fg: "var(--color-red)", dot: "var(--color-red)" },
};
