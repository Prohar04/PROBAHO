import { HORIZONS, META, THRESHOLDS } from "@/lib/config/demo";
import { SKUS } from "@/lib/mock-data/catalog";
import { BACKTEST_DAYS, DEMAND } from "@/lib/mock-data/demand";
import { DEMAND_DRIVERS } from "@/lib/mock-data/workspace";
import { sum } from "@/lib/rules";
import type { DemandPoint, DemandSummary, ForecastSummary, Horizon, HorizonFigure, Sku, SkuDemandRow } from "@/lib/types";
import { positionFor } from "./inventory";

const change = (now: number, before: number) => (before > 0 ? ((now - before) / before) * 100 : 0);

export function demandRow(sku: Sku): SkuDemandRow {
  const { history, future } = DEMAND.get(sku.id)!;
  const horizons = Object.fromEntries(
    HORIZONS.map((h) => {
      const units = sum(future.slice(0, h).map((p) => p.forecast!));
      return [h, { units, changePct: change(units, sum(history.slice(-h).map((p) => p.actual))) }];
    }),
  ) as Record<Horizon, HorizonFigure>;

  const test = history.slice(-BACKTEST_DAYS);
  const actual = sum(test.map((p) => p.actual));
  const absoluteError = sum(test.map((p) => Math.abs(p.forecast - p.actual)));
  const trendChange = horizons[30].changePct;

  return {
    sku,
    recentUnits30d: sum(history.slice(-30).map((p) => p.actual)),
    horizons,
    accuracyPct: 100 - (absoluteError / actual) * 100,
    biasPct: change(sum(test.map((p) => p.forecast)), actual),
    trend: trendChange > THRESHOLDS.trendChangePct ? "rising" : trendChange < -THRESHOLDS.trendChangePct ? "falling" : "stable",
    spike: horizons[14].changePct > THRESHOLDS.spikeChangePct,
    risk: positionFor(sku).risk,
  };
}

function points(skuId: string, historyDays: number): DemandPoint[] {
  const { history, future } = DEMAND.get(skuId)!;
  return [...history.slice(-historyDays).map(({ date, actual }) => ({ date, actual })), ...future];
}

export async function getDemandSummary(): Promise<DemandSummary> {
  const all = SKUS.map((s) => points(s.id, 60));
  const series = all[0]!.map((first, i) => {
    const day = all.map((p) => p[i]!);
    return first.actual !== undefined
      ? { date: first.date, actual: sum(day.map((d) => d.actual!)) }
      : { date: first.date, forecast: sum(day.map((d) => d.forecast!)) };
  });
  return { rows: SKUS.map(demandRow), series, meta: META };
}

export async function getForecastBySku(skuId: string): Promise<ForecastSummary | null> {
  const sku = SKUS.find((s) => s.id === skuId);
  if (!sku) return null;
  return { row: demandRow(sku), points: points(sku.id, 60), drivers: DEMAND_DRIVERS[sku.category]!, meta: META };
}
