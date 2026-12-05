import type { ScenarioContext, ScenarioInput } from "@/lib/types";
import { signedPct } from "@/lib/format";

export function scopeLabel(context: ScenarioContext, scope: string) {
  if (scope === "all") return "All SKUs";
  if (scope.startsWith("family:")) return `${scope.slice(7)} family`;
  return context.skus.find((s) => s.id === scope)?.name ?? scope;
}

export const scopeValues = (context: ScenarioContext) => ["all", ...[...new Set(context.skus.map((s) => s.category))].map((c) => `family:${c}`), ...context.skus.map((s) => s.id)];

export const assumptions = (context: ScenarioContext, i: ScenarioInput): [string, string][] => [
  ["Scope", scopeLabel(context, i.scope)],
  ["Demand change", signedPct(i.demandChangePct, 0)],
  ["Available capacity change", signedPct(i.capacityChangePct, 0)],
  ["Downtime per affected line", `${i.downtimeHours} h`],
  ["Materials", i.materialAvailable ? "Available" : "Unavailable for SKUs in scope"],
  ["Time horizon", `${i.horizonDays} days`],
];
