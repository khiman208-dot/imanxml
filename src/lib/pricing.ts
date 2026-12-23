import type { AccountStatus, FlashSaleConfig } from "@/lib/types";

export const LANE_CATEGORIES = [
  "Jungler",
  "Gold Lane",
  "Mid Lane",
  "Roamer",
  "EXP Lane",
  "All Role",
] as const;

export interface ComputedAccountPrice {
  originalPrice: number;
  finalPrice: number;
  basicDiscount: number;
  flashDiscount: number;
  totalDiscount: number;
  hasDiscount: boolean;
  isFlashApplied: boolean;
}

function clampPct(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.min(95, Math.round(value * 10) / 10);
}

/**
 * Computes compound discount:
 * e.g. Basic 20% + Flash Sale 15% => factor = 0.80 * 0.85 = 0.68 => totalDiscount = 32%.
 * Flash sale applies to accounts with status === 'available'.
 */
export function computeAccountPrice(
  originalPrice: number,
  basicPercent: number,
  status: AccountStatus,
  flashSale: FlashSaleConfig
): ComputedAccountPrice {
  const safePrice = Math.max(0, Math.round(Number(originalPrice) || 0));
  const basic = clampPct(basicPercent);
  const flash =
    flashSale.enabled && status === "available" ? clampPct(flashSale.percent) : 0;

  const factor = (1 - basic / 100) * (1 - flash / 100);
  const totalDiscount = Math.round((1 - factor) * 1000) / 10;
  const finalPrice = Math.max(0, Math.round(safePrice * factor));

  return {
    originalPrice: safePrice,
    finalPrice,
    basicDiscount: basic,
    flashDiscount: flash,
    totalDiscount,
    hasDiscount: totalDiscount > 0 && finalPrice < safePrice,
    isFlashApplied: flash > 0,
  };
}
