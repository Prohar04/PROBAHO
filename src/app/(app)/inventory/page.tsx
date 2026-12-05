import type { Metadata } from "next";
import { InventoryView } from "@/features/inventory/inventory-view";
import { pickParam, RISK_OPTIONS } from "@/lib/filters";
import { getInventorySummary } from "@/lib/services/inventory";

export const metadata: Metadata = { title: "Inventory Intelligence" };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [query, data] = await Promise.all([searchParams, getInventorySummary()]);
  const initial = { risk: pickParam(query.risk, RISK_OPTIONS.map((o) => o.value)), type: pickParam(query.type, ["stockout", "excess", "expiry"]) };
  return <InventoryView key={`${initial.risk}-${initial.type}`} data={data} initial={initial} />;
}
