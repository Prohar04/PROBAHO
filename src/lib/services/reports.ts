import { TODAY } from "@/lib/config/demo";
import { addDays, clock, shortDate } from "@/lib/format";
import { DEFAULT_INPUT, simulate } from "@/lib/scenario/simulate";
import { sum } from "@/lib/rules";
import type { ReportSummary, ReportTable } from "@/lib/types";
import { getDemandSummary } from "./demand";
import { getInventorySummary } from "./inventory";
import { getProductionContext, getSchedules, planHistory } from "./production";
import { getScenarioContext, SAMPLE_SCENARIOS } from "./scenario";

export const REPORTS: ReportSummary[] = [
  { id: "demand-summary", type: "demand", title: "Demand Summary", description: "Forecast units and change by product family and SKU.", periods: [7, 14, 30], sourceHref: "/demand" },
  { id: "inventory-risk", type: "inventory", title: "Inventory Risk", description: "Current risk levels, coverage and expiry exposure.", periods: [30], sourceHref: "/inventory" },
  { id: "production-readiness", type: "production", title: "Production Readiness", description: "Past plan adherence and upcoming line load.", periods: [7, 14], sourceHref: "/production" },
  { id: "scenario-comparison", type: "scenario", title: "Scenario Comparison", description: "The sample scenarios beside an unchanged baseline.", periods: [7, 14, 30], sourceHref: "/scenarios" },
];

export type ReportDetail = {
  from: string;
  to: string;
  stats: { label: string; value: number; unit: string }[];
  chart: { title: string; unit: string; series: string[]; data: { label: string; values: number[] }[] };
  tables: ReportTable[];
};

const range = (from: number, to: number) => ({ from: addDays(TODAY, from), to: addDays(TODAY, to) });
const round1 = (n: number) => Math.round(n * 10) / 10;

async function demandReport(period: 7 | 14 | 30): Promise<ReportDetail> {
  const { rows } = await getDemandSummary();
  const categories = [...new Set(rows.map((r) => r.sku.category))];
  const total = sum(rows.map((r) => r.horizons[period].units));
  const byCategory = categories.map((c) => ({ label: c, values: [sum(rows.filter((r) => r.sku.category === c).map((r) => r.horizons[period].units))] }));
  return {
    ...range(0, period - 1),
    stats: [
      { label: "Forecast demand", value: total, unit: "units" },
      { label: "SKUs with a demand spike", value: rows.filter((r) => r.spike).length, unit: "SKUs" },
      { label: "Average demo accuracy", value: round1(sum(rows.map((r) => r.accuracyPct)) / rows.length), unit: "%" },
    ],
    chart: { title: "Forecast demand by product family", unit: "units", series: ["Forecast"], data: byCategory },
    tables: [{
      title: "SKU forecast",
      columns: ["SKU code", "Product", "Category", "Forecast units", "Change %", "Accuracy % (demo)"],
      rows: rows.map((r) => [r.sku.code, r.sku.name, r.sku.category, r.horizons[period].units, round1(r.horizons[period].changePct), round1(r.accuracyPct)]),
    }],
  };
}

async function inventoryReport(): Promise<ReportDetail> {
  const { positions } = await getInventorySummary();
  const levels = ["healthy", "watch", "at-risk", "critical"] as const;
  const names = { healthy: "Healthy", watch: "Watch", "at-risk": "At Risk", critical: "Critical" };
  return {
    ...range(-29, 0),
    stats: [
      { label: "On-hand stock", value: sum(positions.map((p) => p.onHand)), unit: "units" },
      { label: "SKUs not healthy", value: positions.filter((p) => p.risk !== "healthy").length, unit: "SKUs" },
      { label: "Expiry exposure", value: sum(positions.map((p) => p.expiryExposureUnits)), unit: "units" },
    ],
    chart: { title: "SKUs by risk level", unit: "SKUs", series: ["SKUs"], data: levels.map((l) => ({ label: names[l], values: [positions.filter((p) => p.risk === l).length] })) },
    tables: [{
      title: "Inventory positions",
      columns: ["SKU code", "Product", "Available units", "Days of cover", "Expiry exposure units", "Risk"],
      rows: positions.map((p) => [p.sku.code, p.sku.name, p.available, round1(p.daysOfCover), p.expiryExposureUnits, names[p.risk]]),
    }],
  };
}

async function productionReport(period: 7 | 14): Promise<ReportDetail> {
  const [{ lines }, schedules] = await Promise.all([getProductionContext(), getSchedules()]);
  const history = planHistory().slice(-period);
  const planned = sum(history.map((d) => d.planned));
  const produced = sum(history.map((d) => d.produced));
  return {
    from: history[0]!.date,
    to: history.at(-1)!.date,
    stats: [
      { label: "Planned (past period)", value: planned, unit: "units" },
      { label: "Produced (illustrative)", value: produced, unit: "units" },
      { label: "Plan adherence (illustrative)", value: round1((produced / planned) * 100), unit: "%" },
    ],
    chart: { title: "Planned and produced by day", unit: "units", series: ["Planned", "Produced"], data: history.map((d) => ({ label: shortDate(d.date), values: [d.planned, d.produced] })) },
    tables: [
      { title: "Daily plan history", columns: ["Date", "Planned units", "Produced units"], rows: history.map((d) => [d.date, d.planned, d.produced]) },
      {
        title: "Upcoming example schedules",
        columns: ["Date", "Shift", "Line", "Planned units", "Available units", "Load %"],
        rows: schedules.flatMap((s) => s.loads.map((l) => [s.date, `${s.shift.id} (${clock(s.shift.startHour, 0)})`, lines.find((x) => x.id === l.lineId)!.name, l.plannedUnits, l.availableUnits, round1(l.utilizationPct)])),
      },
    ],
  };
}

async function scenarioReport(period: 7 | 14 | 30): Promise<ReportDetail> {
  const context = await getScenarioContext();
  const inputs = [{ ...DEFAULT_INPUT, name: "Unchanged baseline", demandChangePct: 0 }, ...SAMPLE_SCENARIOS.map((s) => s.input)];
  const results = inputs.map((input) => simulate(context, { ...input, horizonDays: period }));
  return {
    ...range(0, period - 1),
    stats: [
      { label: "Scenarios compared", value: results.length - 1, unit: "samples" },
      { label: "Largest simulated shortfall", value: Math.max(...results.map((r) => r.shortfallUnits)), unit: "units" },
    ],
    chart: { title: "Simulated shortfall by scenario", unit: "units", series: ["Shortfall"], data: results.map((r) => ({ label: r.input.name, values: [r.shortfallUnits] })) },
    tables: [{
      title: "Scenario comparison (simulated)",
      columns: ["Scenario", "Scope", "Demand units", "Capacity units", "Days of cover", "Shortfall units"],
      rows: results.map((r) => [r.input.name, r.input.scope.replace("family:", ""), r.simulatedDemandUnits, r.simulatedCapacityUnits, round1(r.simulatedDaysOfCover), r.shortfallUnits]),
    }],
  };
}

export async function getReports(): Promise<ReportSummary[]> {
  return REPORTS;
}

/** One detail per supported period. */
export async function getReport(id: string): Promise<{ summary: ReportSummary; periods: Record<number, ReportDetail> } | null> {
  const summary = REPORTS.find((r) => r.id === id);
  if (!summary) return null;
  const build = (p: number) =>
    summary.type === "demand" ? demandReport(p as 7) : summary.type === "inventory" ? inventoryReport() : summary.type === "production" ? productionReport(p as 7) : scenarioReport(p as 7);
  const details = await Promise.all(summary.periods.map(async (p) => [p, await build(p)] as const));
  return { summary, periods: Object.fromEntries(details) };
}
