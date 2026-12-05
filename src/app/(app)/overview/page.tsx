import type { Metadata } from "next";
import { OverviewView } from "@/features/overview/overview-view";
import { getOverviewSummary } from "@/lib/services/overview";
import { planHistory } from "@/lib/services/production";

export const metadata: Metadata = { title: "Operations Overview" };

export default async function Page() {
  return <OverviewView data={await getOverviewSummary()} history={planHistory()} />;
}
