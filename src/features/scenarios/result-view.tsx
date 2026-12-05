"use client";

import { ArrowLeft, Download } from "lucide-react";
import { Page, PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, Facts } from "@/components/ui/card";
import { EmptyState, PageSkeleton } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import { TIME_ZONE } from "@/lib/config/demo";
import { downloadCsv } from "@/lib/export-csv";
import { simulate } from "@/lib/scenario/simulate";
import { useHydrated } from "@/lib/store";
import type { SavedScenario, ScenarioContext } from "@/lib/types";
import { assumptions } from "./labels";
import { DISCLAIMER, ScenarioResults, scheduleTable, skuTable } from "./results";
import { useSavedScenarios } from "./store";

const stamp = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: TIME_ZONE });

export function ResultView({ id, context, samples }: { id: string; context: ScenarioContext; samples: SavedScenario[] }) {
  const hydrated = useHydrated();
  const toast = useToast();
  const [saved] = useSavedScenarios();
  const scenario = [...samples, ...saved].find((s) => s.id === id);

  if (!scenario) {
    if (!hydrated) return <PageSkeleton />;
    return <EmptyState title="Scenario not found" action={<ButtonLink variant="primary" href="/scenarios">Open the simulator</ButtonLink>}>This ID is not a sample scenario or one saved in this browser.</EmptyState>;
  }
  const result = simulate(context, scenario.input);

  const exportCsv = () => {
    downloadCsv(`probaho-demo-scenario-${scenario.id}.csv`, [
      { title: `${scenario.input.name} — ${DISCLAIMER}`, columns: ["Assumption", "Value"], rows: assumptions(context, scenario.input) },
      scheduleTable(result),
      skuTable(result),
    ]);
    toast("Demo CSV downloaded");
  };

  return (
    <Page>
      <PageHeader title={scenario.input.name} description={`${scenario.sample ? "Sample scenario" : "Saved on this device"} · ${stamp.format(new Date(scenario.createdAt))} (${TIME_ZONE})`} badge={<Badge>Simulation only</Badge>}
        actions={<>
          <ButtonLink href="/scenarios"><ArrowLeft aria-hidden className="size-4" />Return to simulator</ButtonLink>
          <Button variant="primary" onClick={exportCsv}><Download aria-hidden className="size-4" />Export demo CSV</Button>
        </>} />
      <Card title="Input assumptions"><Facts items={assumptions(context, scenario.input)} /></Card>
      <ScenarioResults result={result} />
    </Page>
  );
}
