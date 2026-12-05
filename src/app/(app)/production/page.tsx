import type { Metadata } from "next";
import { ProductionView } from "@/features/production/production-view";
import { getProductionContext, getSchedules } from "@/lib/services/production";

export const metadata: Metadata = { title: "Production Intelligence" };

export default async function Page() {
  const [schedules, context] = await Promise.all([getSchedules(), getProductionContext()]);
  return <ProductionView schedules={schedules} context={context} />;
}
