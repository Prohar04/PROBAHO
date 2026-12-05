import type { InventoryPosition, SkuDemandRow } from "@/lib/types";

export type Signal = "spike" | "review" | "steady";

export function forecastSignal(row: Pick<SkuDemandRow, "spike" | "accuracyPct" | "biasPct">): Signal {
  if (row.spike) return "spike";
  return row.accuracyPct < 85 || Math.abs(row.biasPct) > 5 ? "review" : "steady";
}

const matches = (query: string, ...fields: string[]) => fields.join(" ").toLowerCase().includes(query.trim().toLowerCase());

export type DemandFilter = { query: string; category: string; trend: string; signal: string; risk: string };

export const filterDemand = (rows: SkuDemandRow[], f: DemandFilter) =>
  rows.filter((r) =>
    matches(f.query, r.sku.name, r.sku.code) &&
    (f.category === "all" || r.sku.category === f.category) &&
    (f.trend === "all" || r.trend === f.trend) &&
    (f.signal === "all" || forecastSignal(r) === f.signal) &&
    (f.risk === "all" || (f.risk === "not-healthy" ? r.risk !== "healthy" : r.risk === f.risk)));

export const COVER_BANDS = [
  { value: "under-5", label: "Under 5 days", min: 0, max: 5 },
  { value: "5-15", label: "5–15 days", min: 5, max: 15 },
  { value: "15-60", label: "15–60 days", min: 15, max: 60 },
  { value: "over-60", label: "60 days or more", min: 60, max: Infinity },
];

export type InventoryFilter = { query: string; site: string; category: string; risk: string; type: string; cover: string };

export const filterInventory = (positions: InventoryPosition[], f: InventoryFilter) =>
  positions.filter((p) => {
    const band = COVER_BANDS.find((b) => b.value === f.cover);
    return (
      matches(f.query, p.sku.name, p.sku.code) &&
      (f.site === "all" || p.sku.siteId === f.site) &&
      (f.category === "all" || p.sku.category === f.category) &&
      (f.risk === "all" || (f.risk === "not-healthy" ? p.risk !== "healthy" : p.risk === f.risk)) &&
      (f.type === "all" || p.riskTypes.includes(f.type as InventoryPosition["riskTypes"][number])) &&
      (!band || (p.daysOfCover >= band.min && p.daysOfCover < band.max))
    );
  });

/** First value of a query parameter if it is one of the allowed ones. */
export function pickParam(value: string | string[] | undefined, allowed: string[], fallback = "all") {
  return typeof value === "string" && allowed.includes(value) ? value : fallback;
}

export const RISK_OPTIONS = [
  { value: "all", label: "All risk levels" },
  { value: "not-healthy", label: "Any risk (not healthy)" },
  { value: "healthy", label: "Healthy" },
  { value: "watch", label: "Watch" },
  { value: "at-risk", label: "At Risk" },
  { value: "critical", label: "Critical" },
];

export const options = (all: string, values: string[]) => [{ value: "all", label: all }, ...values.map((v) => ({ value: v, label: v }))];
