import { HORIZONS } from "@/lib/config/demo";
import { SKUS } from "@/lib/mock-data/catalog";
import { LINES } from "@/lib/mock-data/production";
import type { Horizon, SavedScenario, ScenarioContext } from "@/lib/types";
import { demandRow } from "./demand";
import { positionFor } from "./inventory";

export async function getScenarioContext(): Promise<ScenarioContext> {
  return {
    lines: LINES,
    skus: SKUS.map((sku) => {
      const position = positionFor(sku);
      const row = demandRow(sku);
      return {
        id: sku.id,
        name: sku.name,
        category: sku.category,
        lineId: sku.lineId,
        available: position.available,
        averageDailyDemand: position.averageDailyDemand,
        expiryExposureUnits: position.expiryExposureUnits,
        forecast: Object.fromEntries(HORIZONS.map((h) => [h, row.horizons[h].units])) as Record<Horizon, number>,
      };
    }),
  };
}

export const SAMPLE_SCENARIOS: SavedScenario[] = [
  {
    id: "sample-demand-surge",
    createdAt: "2026-12-03T10:00:00+06:00",
    sample: true,
    input: { name: "Weekend demand surge", scope: "family:Biscuits & Snacks", demandChangePct: 20, capacityChangePct: 0, downtimeHours: 0, materialAvailable: true, horizonDays: 14 },
  },
  {
    id: "sample-filler-stoppage",
    createdAt: "2026-12-03T10:30:00+06:00",
    sample: true,
    input: { name: "Beverage filler stoppage", scope: "family:Beverages", demandChangePct: 0, capacityChangePct: -10, downtimeHours: 48, materialAvailable: true, horizonDays: 14 },
  },
];
