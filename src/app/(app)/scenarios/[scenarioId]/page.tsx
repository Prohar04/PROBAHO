import type { Metadata } from "next";
import { ResultView } from "@/features/scenarios/result-view";
import { getScenarioContext, SAMPLE_SCENARIOS } from "@/lib/services/scenario";

export const metadata: Metadata = { title: "Scenario result" };

/** Saved scenarios live in the browser, so unknown IDs are resolved on the client. */
export function generateStaticParams() {
  return SAMPLE_SCENARIOS.map((s) => ({ scenarioId: s.id }));
}

export default async function Page({ params }: { params: Promise<{ scenarioId: string }> }) {
  const [{ scenarioId }, context] = await Promise.all([params, getScenarioContext()]);
  return <ResultView id={scenarioId} context={context} samples={SAMPLE_SCENARIOS} />;
}
