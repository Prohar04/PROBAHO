import { z } from "zod";
import { META, PRODUCTION_HOURS_PER_DAY } from "@/lib/config/demo";
import { classifyRisk, daysOfCover, sum } from "@/lib/rules";
import type { ScenarioContext, ScenarioInput, ScenarioResult } from "@/lib/types";

export const BOUNDS = {
  demandChangePct: { min: -30, max: 50 },
  capacityChangePct: { min: -50, max: 20 },
  downtimeHours: { min: 0, max: 72 },
} as const;

const bounded = (key: keyof typeof BOUNDS, label: string) =>
  z
    .number({ error: `${label} must be a number` })
    .min(BOUNDS[key].min, `${label} cannot be below ${BOUNDS[key].min}`)
    .max(BOUNDS[key].max, `${label} cannot be above ${BOUNDS[key].max}`);

export const scenarioSchema = z.object({
  name: z.string().trim().min(1, "Give the scenario a name").max(60, "Keep the name under 60 characters"),
  scope: z.string().min(1),
  demandChangePct: bounded("demandChangePct", "Demand change"),
  capacityChangePct: bounded("capacityChangePct", "Capacity change"),
  downtimeHours: bounded("downtimeHours", "Downtime"),
  materialAvailable: z.boolean(),
  horizonDays: z.union([z.literal(7), z.literal(14), z.literal(30), z.literal(60), z.literal(90)]),
});

export const DEFAULT_INPUT: ScenarioInput = {
  name: "Demand increase",
  scope: "all",
  demandChangePct: 10,
  capacityChangePct: 0,
  downtimeHours: 0,
  materialAvailable: true,
  horizonDays: 14,
};

/** Reads prefill values from a link; anything invalid falls back to the default. */
export function inputFromQuery(query: Record<string, string | string[] | undefined>, scopes: string[]): ScenarioInput {
  const text = (key: string) => (typeof query[key] === "string" ? (query[key] as string) : undefined);
  const pick = (key: keyof typeof BOUNDS, param: string, fallback: number) => {
    const raw = text(param);
    const value = raw === undefined ? NaN : Number(raw);
    return Number.isFinite(value) ? Math.min(BOUNDS[key].max, Math.max(BOUNDS[key].min, value)) : fallback;
  };
  const scope = text("scope");
  const linked = Boolean(scope || text("downtime") || text("demand"));
  return {
    ...DEFAULT_INPUT,
    name: linked ? "Scenario from a flagged issue" : DEFAULT_INPUT.name,
    scope: scope && scopes.includes(scope) ? scope : "all",
    demandChangePct: pick("demandChangePct", "demand", linked ? 0 : DEFAULT_INPUT.demandChangePct),
    capacityChangePct: pick("capacityChangePct", "capacity", 0),
    downtimeHours: pick("downtimeHours", "downtime", 0),
  };
}

export function scopedSkus(context: ScenarioContext, scope: string) {
  if (scope === "all") return context.skus;
  if (scope.startsWith("family:")) return context.skus.filter((s) => s.category === scope.slice(7));
  return context.skus.filter((s) => s.id === scope);
}

/** Deterministic demo arithmetic. This is not an optimiser or a forecast model. */
export function simulate(context: ScenarioContext, input: ScenarioInput): ScenarioResult {
  const scoped = scopedSkus(context, input.scope);
  const scopedIds = new Set(scoped.map((s) => s.id));
  const horizon = input.horizonDays;
  const demandFactor = 1 + input.demandChangePct / 100;
  const simulatedFor = (s: ScenarioContext["skus"][number]) =>
    scopedIds.has(s.id) ? Math.round(s.forecast[horizon] * demandFactor) : s.forecast[horizon];

  const shortfallBySku = new Map<string, number>();

  const lines = context.lines
    .filter((line) => scoped.some((s) => s.lineId === line.id))
    .map((line) => {
      const members = context.skus.filter((s) => s.lineId === line.id);
      const baselineDemand = sum(members.map((s) => s.forecast[horizon]));
      const simulatedDemand = sum(members.map(simulatedFor));
      const baselineHours = PRODUCTION_HOURS_PER_DAY * horizon;
      const baselineCapacity = line.ratePerHour * baselineHours;
      const hours = Math.max(0, baselineHours * (1 + input.capacityChangePct / 100) - input.downtimeHours);
      const simulatedCapacity = Math.round(line.ratePerHour * hours);

      // Without material, scoped SKUs cannot be produced; other SKUs share the capacity.
      const blocked = input.materialAvailable ? 0 : sum(members.filter((s) => scopedIds.has(s.id)).map(simulatedFor));
      const producible = simulatedDemand - blocked;
      const capacityGap = Math.max(0, producible - simulatedCapacity);
      for (const s of members.filter((m) => scopedIds.has(m.id))) {
        const gap = input.materialAvailable && producible > 0 ? (capacityGap * simulatedFor(s)) / producible : 0;
        shortfallBySku.set(s.id, input.materialAvailable ? gap : simulatedFor(s));
      }
      const otherGap = sum(members.filter((s) => !scopedIds.has(s.id)).map((s) => (producible > 0 ? (capacityGap * simulatedFor(s)) / producible : 0)));
      const shortfallUnits = Math.round(sum(members.map((s) => shortfallBySku.get(s.id) ?? 0)) + otherGap);

      return {
        lineId: line.id,
        name: line.name,
        baselineDemand,
        simulatedDemand,
        baselineCapacity,
        simulatedCapacity,
        baselineLoadPct: (baselineDemand / baselineCapacity) * 100,
        simulatedLoadPct: simulatedCapacity > 0 ? (producible / simulatedCapacity) * 100 : null,
        baselineHoursPerDay: baselineDemand / line.ratePerHour / horizon,
        simulatedHoursPerDay: hours > 0 ? producible / line.ratePerHour / horizon : null,
        availableHoursPerDay: hours / horizon,
        shortfallUnits,
      };
    });

  const skus = scoped.map((s) => {
    const dailyAfter = s.averageDailyDemand * demandFactor;
    const stockAfter = Math.max(0, s.available - (shortfallBySku.get(s.id) ?? 0));
    const baselineCover = daysOfCover(s.available, s.averageDailyDemand);
    const simulatedCover = daysOfCover(stockAfter, dailyAfter);
    return {
      skuId: s.id,
      name: s.name,
      baselineDemand: s.forecast[horizon],
      simulatedDemand: simulatedFor(s),
      baselineCover,
      simulatedCover,
      baselineRisk: classifyRisk(baselineCover, s.expiryExposureUnits, s.available).level,
      simulatedRisk: classifyRisk(simulatedCover, s.expiryExposureUnits, stockAfter).level,
      stockAfter,
      dailyAfter,
    };
  });

  const totalDaily = sum(scoped.map((s) => s.averageDailyDemand));
  return {
    input,
    baselineDemandUnits: sum(skus.map((s) => s.baselineDemand)),
    simulatedDemandUnits: sum(skus.map((s) => s.simulatedDemand)),
    baselineCapacityUnits: sum(lines.map((l) => l.baselineCapacity)),
    simulatedCapacityUnits: sum(lines.map((l) => l.simulatedCapacity)),
    baselineDaysOfCover: daysOfCover(sum(scoped.map((s) => s.available)), totalDaily),
    simulatedDaysOfCover: daysOfCover(sum(skus.map((s) => s.stockAfter)), sum(skus.map((s) => s.dailyAfter))),
    shortfallUnits: sum(lines.map((l) => l.shortfallUnits)),
    lines,
    skus: skus.map((s) => ({
      skuId: s.skuId,
      name: s.name,
      baselineDemand: s.baselineDemand,
      simulatedDemand: s.simulatedDemand,
      baselineCover: s.baselineCover,
      simulatedCover: s.simulatedCover,
      baselineRisk: s.baselineRisk,
      simulatedRisk: s.simulatedRisk,
    })),
    notes: [
      `Demand = sample ${horizon}-day forecast × (1 ${input.demandChangePct >= 0 ? "+" : "−"} ${Math.abs(input.demandChangePct)}%) for SKUs in scope.`,
      `Capacity = line rate × (${PRODUCTION_HOURS_PER_DAY} h × ${horizon} days × (1 ${input.capacityChangePct >= 0 ? "+" : "−"} ${Math.abs(input.capacityChangePct)}%) − ${input.downtimeHours} h downtime per affected line).`,
      input.materialAvailable ? "Materials are assumed available." : "Materials unavailable: SKUs in scope cannot be produced during the horizon.",
      "Line load includes every SKU on an affected line. Any shortfall is shared in proportion to demand.",
      "Coverage = (available stock − shortfall) ÷ simulated average daily demand.",
    ],
    meta: META,
  };
}
