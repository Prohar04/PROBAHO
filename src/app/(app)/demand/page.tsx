import type { Metadata } from "next";
import { DemandView } from "@/features/demand/demand-view";
import { HORIZONS } from "@/lib/config/demo";
import { getDemandSummary } from "@/lib/services/demand";

export const metadata: Metadata = { title: "Demand Intelligence" };

export default async function Page({ searchParams }: { searchParams: Promise<{ horizon?: string }> }) {
  const [{ horizon }, data] = await Promise.all([searchParams, getDemandSummary()]);
  return <DemandView key={horizon ?? ""} data={data} initialHorizon={HORIZONS.find((h) => String(h) === horizon) ?? null} />;
}
