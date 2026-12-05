import { THRESHOLDS as T } from "@/lib/config/demo";
import { daysBetween } from "@/lib/format";
import type { Batch, RiskLevel, RiskType } from "@/lib/types";

export const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

export function daysOfCover(available: number, averageDailyDemand: number): number {
  return averageDailyDemand > 0 ? available / averageDailyDemand : 0;
}

/**
 * Units that cannot sell before they expire, assuming first-expiry-first-out
 * at the average daily demand.
 */
export function expiryExposure(batches: Batch[], averageDailyDemand: number, today: string): number {
  let consumed = 0;
  let exposed = 0;
  for (const batch of [...batches].sort((a, b) => a.expiresOn.localeCompare(b.expiresOn))) {
    const window = daysBetween(today, batch.expiresOn);
    if (window > T.expiryWindowDays) continue;
    const sellable = Math.max(0, Math.floor(averageDailyDemand * window) - consumed);
    const sold = Math.min(batch.units, sellable);
    consumed += sold;
    exposed += batch.units - sold;
  }
  return exposed;
}

export function classifyRisk(cover: number, expiryUnits: number, available: number) {
  const types: RiskType[] = [];
  if (cover < T.atRiskCoverDays) types.push("stockout");
  if (cover > T.excessCoverDays) types.push("excess");
  if (expiryUnits > 0) types.push("expiry");

  const heavyExpiry = available > 0 && expiryUnits / available > T.expiryAtRiskShare;
  let level: RiskLevel = "healthy";
  if (cover < T.criticalCoverDays) level = "critical";
  else if (cover < T.atRiskCoverDays || heavyExpiry) level = "at-risk";
  else if (cover < T.watchCoverDays || types.length > 0) level = "watch";
  return { level, types };
}

export function riskReason(cover: number, expiryUnits: number): string {
  const parts: string[] = [];
  const c = `${cover.toFixed(1)} days of cover`;
  if (cover < T.criticalCoverDays) parts.push(`${c} is below the ${T.criticalCoverDays}-day critical threshold`);
  else if (cover < T.atRiskCoverDays) parts.push(`${c} is below the ${T.atRiskCoverDays}-day risk threshold`);
  else if (cover < T.watchCoverDays) parts.push(`${c} is below the ${T.watchCoverDays}-day watch threshold`);
  else if (cover > T.excessCoverDays) parts.push(`${c} is above the ${T.excessCoverDays}-day excess threshold`);
  if (expiryUnits > 0) parts.push(`${expiryUnits.toLocaleString("en-US")} units are unlikely to sell before expiry`);
  return parts.length ? `${parts.join("; ")}.` : `${c} is within the demo healthy range.`;
}

export const RISK_ORDER: Record<RiskLevel, number> = { critical: 0, "at-risk": 1, watch: 2, healthy: 3 };

export function utilizationStatus(pctValue: number): RiskLevel {
  if (pctValue > 100) return "critical";
  if (pctValue > T.highUtilizationPct) return "watch";
  return "healthy";
}
