import type { Metadata } from "next";
import { SimulatorView } from "@/features/scenarios/simulator-view";
import { scopeValues } from "@/features/scenarios/labels";
import { inputFromQuery } from "@/lib/scenario/simulate";
import { getScenarioContext, SAMPLE_SCENARIOS } from "@/lib/services/scenario";

export const metadata: Metadata = { title: "Scenario Simulator" };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [query, context] = await Promise.all([searchParams, getScenarioContext()]);
  const initial = inputFromQuery(query, scopeValues(context));
  return <SimulatorView key={JSON.stringify(initial)} context={context} initial={initial} samples={SAMPLE_SCENARIOS} />;
}
