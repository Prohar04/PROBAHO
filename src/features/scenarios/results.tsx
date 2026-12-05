"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { GroupedBars } from "@/components/charts/grouped-bars";
import { DataTable, type Column } from "@/components/data/data-table";
import { SimpleTable } from "@/components/data/simple-table";
import { StatusBadge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { InlineAlert } from "@/components/ui/states";
import { days, num, pct, signedPct } from "@/lib/format";
import { RISK_ORDER } from "@/lib/rules";
import type { ReportTable, ScenarioResult, ScenarioSku } from "@/lib/types";

export const DISCLAIMER = "Simulated result — not an operational recommendation.";

const load = (value: number | null) => (value === null ? "No capacity" : pct(value, 0));
const hours = (value: number | null) => (value === null ? "No capacity" : `${value.toFixed(1)} h`);

function Compare({ label, before, after, unit }: { label: string; before: number; after: number; unit: "units" | "days" }) {
  const format = unit === "days" ? days : (n: number) => num(n);
  const change = before ? ((after - before) / before) * 100 : 0;
  return (
    <div className="min-w-0 rounded-lg border border-line p-3">
      <p className="text-[13px] font-medium text-secondary">{label}</p>
      <p className="mt-1 flex flex-wrap items-center gap-x-2 tabular-nums">
        <span className="text-secondary"><span className="sr-only">Baseline </span>{format(before)}</span>
        <ArrowRight aria-hidden className="size-3.5 text-muted" />
        <span className="text-2xl font-semibold" data-testid={`after-${label}`}><span className="sr-only">Scenario </span>{format(after)}</span>
      </p>
      <p className="text-xs text-muted">{Math.abs(change) < 0.05 ? "No change" : `${signedPct(change)} vs baseline`}</p>
    </div>
  );
}

export function scheduleTable(result: ScenarioResult): ReportTable {
  return {
    title: "Schedule comparison by line",
    columns: ["Line", "Hours/day free", "Need (base)", "Need (scenario)", "Load (base)", "Load (scenario)", "Shortfall units"],
    rows: result.lines.map((l) => [l.name, hours(l.availableHoursPerDay), hours(l.baselineHoursPerDay), hours(l.simulatedHoursPerDay), load(l.baselineLoadPct), load(l.simulatedLoadPct), l.shortfallUnits]),
  };
}

export function skuTable(result: ScenarioResult): ReportTable {
  return {
    title: "Affected SKUs",
    columns: ["Product", "Demand (baseline)", "Demand (scenario)", "Days of cover (baseline)", "Days of cover (scenario)", "Risk (baseline)", "Risk (scenario)"],
    rows: result.skus.map((s) => [s.name, s.baselineDemand, s.simulatedDemand, +s.baselineCover.toFixed(1), +s.simulatedCover.toFixed(1), s.baselineRisk, s.simulatedRisk]),
  };
}

export function ScenarioResults({ result }: { result: ScenarioResult }) {
  const changed = result.skus.filter((s) => s.baselineRisk !== s.simulatedRisk).length;
  const columns: Column<ScenarioSku>[] = [
    { key: "name", header: "Product", sort: (s) => s.name, cell: (s) => <Link href={`/inventory/skus/${s.skuId}`} className="font-medium hover:underline">{s.name}</Link> },
    { key: "demand", header: "Demand: base → scenario", align: "right", sort: (s) => s.simulatedDemand, cell: (s) => `${num(s.baselineDemand)} → ${num(s.simulatedDemand)}` },
    { key: "cover", header: "Cover (days)", align: "right", sort: (s) => s.simulatedCover, cell: (s) => `${s.baselineCover.toFixed(1)} → ${s.simulatedCover.toFixed(1)}` },
    { key: "risk", header: "Risk change", sort: (s) => RISK_ORDER[s.simulatedRisk], cell: (s) => <span className="inline-flex items-center gap-1.5"><StatusBadge status={s.baselineRisk} /><ArrowRight aria-hidden className="size-3 text-muted" /><span className="sr-only">to</span><StatusBadge status={s.simulatedRisk} /></span> },
  ];
  return (
    <div className="min-w-0 space-y-5">
      <InlineAlert tone="warning"><strong>{DISCLAIMER}</strong> Deterministic demo arithmetic on sample data; no optimiser or AI model is involved.</InlineAlert>
      <Card title="Baseline vs scenario" description={`Next ${result.input.horizonDays} days, SKUs in scope`}>
        <div className="grid gap-3 sm:grid-cols-2">
          <Compare label="Demand" before={result.baselineDemandUnits} after={result.simulatedDemandUnits} unit="units" />
          <Compare label="Inventory coverage" before={result.baselineDaysOfCover} after={result.simulatedDaysOfCover} unit="days" />
          <Compare label="Line capacity" before={result.baselineCapacityUnits} after={result.simulatedCapacityUnits} unit="units" />
          <div className="min-w-0 rounded-lg border border-line p-3">
            <p className="text-[13px] font-medium text-secondary">Impact summary</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums" data-testid="shortfall">{num(result.shortfallUnits)}</p>
            <p className="text-xs text-muted">units of simulated shortfall · {changed} {changed === 1 ? "SKU changes" : "SKUs change"} risk level · {result.lines.length} line{result.lines.length === 1 ? "" : "s"} affected</p>
          </div>
        </div>
      </Card>
      <Card title="Capacity load by line" description="Required production ÷ available capacity. Above 100% means demand cannot be met.">
        <GroupedBars unit="% load" format={(n) => pct(n, 0)} series={["Baseline", "Scenario"]} data={result.lines.map((l) => ({ label: l.name, values: [l.baselineLoadPct, l.simulatedLoadPct ?? 0] }))} />
        {result.lines.some((l) => l.simulatedLoadPct === null) ? <p className="mt-2 text-[13px] text-danger">A line has no capacity in this scenario; its load is shown as 0 and listed as “No capacity” below.</p> : null}
      </Card>
      <Card title="Schedule comparison" description="Hours per day available on each line and hours per day needed to meet demand."><SimpleTable table={scheduleTable(result)} /></Card>
      <Card title="Affected SKUs" description={`${result.skus.length} in scope`}>
        <div className="max-h-96 overflow-y-auto"><DataTable caption="Affected SKUs" columns={columns} rows={result.skus} rowKey={(s) => s.skuId} initialSort={{ key: "risk", descending: false }} /></div>
      </Card>
      <Card title="Assumptions and calculation notes">
        <ul className="list-disc space-y-1 pl-5 text-secondary">{result.notes.map((n) => <li key={n}>{n}</li>)}</ul>
      </Card>
    </div>
  );
}
