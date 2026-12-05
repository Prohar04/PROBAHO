import { META } from "@/lib/config/demo";
import { ACTIVITY } from "@/lib/mock-data/workspace";
import { RISK_ORDER, sum } from "@/lib/rules";
import type { PriorityItem } from "@/lib/types";
import { getDemandSummary } from "./demand";
import { getInventorySummary } from "./inventory";
import { currentSchedule, getProductionContext, planAdherencePct } from "./production";

export async function getPriorityItems(): Promise<PriorityItem[]> {
  const { positions } = await getInventorySummary();
  const schedule = currentSchedule();
  const { lines } = await getProductionContext();

  const stock: PriorityItem[] = positions
    .filter((p) => p.risk === "critical" || p.risk === "at-risk")
    .sort((a, b) => RISK_ORDER[a.risk] - RISK_ORDER[b.risk] || a.daysOfCover - b.daysOfCover)
    .slice(0, 5)
    .map((p) => ({
      id: p.sku.id,
      severity: p.risk,
      subject: p.sku.name,
      explanation: p.reason,
      href: `/inventory/skus/${p.sku.id}`,
      scenarioHref: `/scenarios?scope=${p.sku.id}&demand=10`,
    }));

  const production: PriorityItem[] = schedule.exceptions
    .filter((e) => e.severity !== "info")
    .map((e) => ({
      id: e.id,
      severity: e.severity === "critical" ? "critical" : "watch",
      subject: lines.find((l) => l.id === e.lineId)!.name,
      explanation: e.message,
      href: `/production/schedule/${schedule.id}`,
      scenarioHref: `/scenarios?scope=family:${encodeURIComponent(lines.find((l) => l.id === e.lineId)!.family)}&downtime=8`,
    }));

  return [...production, ...stock].sort((a, b) => RISK_ORDER[a.severity] - RISK_ORDER[b.severity]);
}

export async function getOverviewSummary() {
  const [demand, inventory, context, priority] = await Promise.all([
    getDemandSummary(),
    getInventorySummary(),
    getProductionContext(),
    getPriorityItems(),
  ]);
  const schedule = currentSchedule();
  return {
    demand,
    positions: inventory.positions,
    skusAtRisk: inventory.positions.filter((p) => p.risk !== "healthy").length,
    /** Total available units ÷ total average daily demand. */
    coverageDays: sum(inventory.positions.map((p) => p.available)) / sum(inventory.positions.map((p) => p.averageDailyDemand)),
    adherencePct: planAdherencePct(),
    schedule,
    lines: context.lines,
    priority,
    activity: ACTIVITY,
    meta: META,
  };
}

export type OverviewSummary = Awaited<ReturnType<typeof getOverviewSummary>>;
