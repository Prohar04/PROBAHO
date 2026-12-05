import { TODAY } from "@/lib/config/demo";
import { addDays } from "@/lib/format";
import type { DemandPoint } from "@/lib/types";
import { SKU_SEEDS } from "./catalog";
import { seeded } from "./random";

export const HISTORY_DAYS = 180;
export const FORECAST_DAYS = 90;
/** Days of past forecasts kept for the demo accuracy and bias figures. */
export const BACKTEST_DAYS = 30;

export type DemandFixture = {
  history: { date: string; actual: number; forecast: number }[];
  future: DemandPoint[];
};

function weekFactor(iso: string) {
  const dow = new Date(`${iso}T00:00:00Z`).getUTCDay();
  return dow === 5 ? 1.12 : dow === 6 ? 1.08 : dow === 0 ? 0.95 : 0.97;
}

function build(seed: (typeof SKU_SEEDS)[number]): DemandFixture {
  const random = seeded(1000 + seed.n);
  const slope = seed.trendPct / 100 / 90;
  const bias = (random() - 0.45) * 0.07;
  const noiseScale = 0.05 + random() * 0.09;
  const level = (offset: number) => seed.daily * (1 + slope * offset);

  const history = Array.from({ length: HISTORY_DAYS }, (_, i) => {
    const offset = i - HISTORY_DAYS;
    const date = addDays(TODAY, offset);
    const expected = level(offset) * weekFactor(date);
    const actual = Math.round(expected * (1 + (random() - 0.5) * 2 * noiseScale));
    const forecast = Math.round(actual * (1 + bias + (random() - 0.5) * 1.4 * noiseScale));
    return { date, actual, forecast };
  });

  const future = Array.from({ length: FORECAST_DAYS }, (_, i) => {
    const date = addDays(TODAY, i);
    const spike = seed.spike && i >= 3 && i < 24 ? 1.28 : 1;
    const value = level(i) * weekFactor(date) * spike * (1 + (random() - 0.5) * 0.04);
    const spread = 0.07 + (i / FORECAST_DAYS) * 0.1;
    return {
      date,
      forecast: Math.round(value),
      lower: Math.round(value * (1 - spread)),
      upper: Math.round(value * (1 + spread)),
    };
  });

  return { history, future };
}

export const DEMAND: ReadonlyMap<string, DemandFixture> = new Map(
  SKU_SEEDS.map((seed) => [seed.sku.id, build(seed)]),
);
