"use client";

import { Download } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DemandChart } from "@/components/charts/demand-chart";
import { DataTable, type Column } from "@/components/data/data-table";
import { KpiCard, KpiRow } from "@/components/data/kpi-card";
import { Page, PageHeader } from "@/components/layout/page-header";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SearchInput, Segmented, Select } from "@/components/ui/fields";
import { EmptyState } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import { HORIZONS, TODAY } from "@/lib/config/demo";
import { downloadCsv } from "@/lib/export-csv";
import { filterDemand, forecastSignal, options, RISK_OPTIONS, type DemandFilter } from "@/lib/filters";
import { num, pct, short, signedPct } from "@/lib/format";
import { usePreferences } from "@/lib/preferences";
import { sum } from "@/lib/rules";
import type { DemandSummary, Horizon, SkuDemandRow } from "@/lib/types";
import { SignalBadge, TrendLabel } from "./parts";

const EMPTY: DemandFilter = { query: "", category: "all", trend: "all", signal: "all", risk: "all" };

export function DemandView({ data, initialHorizon }: { data: DemandSummary; initialHorizon: Horizon | null }) {
  const router = useRouter();
  const toast = useToast();
  const [preferences] = usePreferences();
  const [chosen, setChosen] = useState<Horizon | null>(initialHorizon);
  const horizon = chosen ?? preferences.demandHorizon;
  const [filter, setFilter] = useState(EMPTY);
  const set = (key: keyof DemandFilter) => (value: string) => setFilter((f) => ({ ...f, [key]: value }));

  const rows = filterDemand(data.rows, filter);
  const filtered = rows.length !== data.rows.length;
  const units = sum(rows.map((r) => r.horizons[horizon].units));
  const average = (pick: (r: SkuDemandRow) => number) => (rows.length ? sum(rows.map(pick)) / rows.length : null);
  const accuracy = average((r) => r.accuracyPct);
  const bias = average((r) => r.biasPct);
  const scope = filtered ? `${rows.length} filtered SKUs` : `All ${rows.length} SKUs`;
  const points = [...data.series.filter((p) => p.actual !== undefined), ...data.series.filter((p) => p.forecast !== undefined).slice(0, horizon)];

  const columns: Column<SkuDemandRow>[] = [
    { key: "sku", header: "SKU / Product", sort: (r) => r.sku.name, cell: (r) => <Link href={`/demand/skus/${r.sku.id}`} className="font-medium hover:underline">{r.sku.name}<span className="block text-xs font-normal text-muted">{r.sku.code}</span></Link> },
    { key: "category", header: "Category", sort: (r) => r.sku.category, cell: (r) => r.sku.category },
    { key: "recent", header: "Recent 30 days", align: "right", sort: (r) => r.recentUnits30d, cell: (r) => num(r.recentUnits30d) },
    { key: "forecast", header: `Forecast ${horizon} days`, align: "right", sort: (r) => r.horizons[horizon].units, cell: (r) => num(r.horizons[horizon].units) },
    { key: "change", header: "Change", align: "right", sort: (r) => r.horizons[horizon].changePct, cell: (r) => <TrendLabel value={r.horizons[horizon].changePct} /> },
    { key: "accuracy", header: "Accuracy (demo)", align: "right", sort: (r) => r.accuracyPct, cell: (r) => pct(r.accuracyPct) },
    { key: "signal", header: "Signal", sort: (r) => forecastSignal(r), cell: (r) => <span className="flex gap-1.5"><SignalBadge row={r} />{r.risk === "healthy" ? null : <StatusBadge status={r.risk} label={`Stock: ${r.risk.replace("-", " ")}`} />}</span> },
    { key: "action", header: "Action", cell: (r) => <ButtonLink href={`/demand/skus/${r.sku.id}`} size="sm" variant="ghost">View<span className="sr-only"> {r.sku.name}</span></ButtonLink> },
  ];

  const exportCsv = () => {
    downloadCsv(`probaho-demo-demand-${horizon}d-${TODAY}.csv`, [{
      title: `SKU forecast, ${horizon} days`,
      columns: ["SKU code", "Product", "Category", "Recent 30-day units", "Forecast units", "Change %", "Accuracy % (demo)"],
      rows: rows.map((r) => [r.sku.code, r.sku.name, r.sku.category, r.recentUnits30d, r.horizons[horizon].units, +r.horizons[horizon].changePct.toFixed(1), +r.accuracyPct.toFixed(1)]),
    }]);
    toast(`Demo CSV with ${rows.length} SKUs downloaded`);
  };

  return (
    <Page>
      <PageHeader title="Demand Intelligence" description="Review historical demand, forecast signals and SKU-level exceptions." badge={<Badge>Simulated Forecast</Badge>}
        actions={<>
          <Segmented label="Forecast horizon" value={horizon} onChange={setChosen} options={HORIZONS.map((h) => ({ value: h, label: `${h}d` }))} />
          <Button onClick={exportCsv} disabled={!rows.length}><Download aria-hidden className="size-4" />Export demo CSV</Button>
        </>} />
      <KpiRow>
        <KpiCard tone="ink" label="Forecast units" value={short(units)} unit="units" context={`${scope}, next ${horizon} days`} />
        <KpiCard label="Average forecast accuracy" value={accuracy === null ? "—" : pct(accuracy)} context={`Demo metric: 100 − WAPE, last 30 days · ${scope}`} />
        <KpiCard tone="tone-1" label="Forecast bias" value={bias === null ? "—" : signedPct(bias)} context="Demo metric: positive means over-forecast" />
        <KpiCard tone="tone-2" label="SKUs with demand spikes" value={num(rows.filter((r) => r.spike).length)} unit="SKUs" context="14-day forecast more than 15% above the last 14 days" />
      </KpiRow>
      <DemandChart title="Actual and forecast demand" description={`Portfolio total, all ${data.rows.length} SKUs (not affected by table filters)`} points={points} />
      <Card title="SKU forecast" description={`${rows.length} of ${data.rows.length} SKUs`}>
        <div className="mb-3 grid grid-cols-1 items-end gap-2 min-[480px]:grid-cols-2 @4xl:grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,1fr))_auto]">
          <SearchInput label="Search SKU or product" value={filter.query} onValue={set("query")} />
          <Select hideLabel label="Category" value={filter.category} onValue={set("category")} options={options("All categories", [...new Set(data.rows.map((r) => r.sku.category))])} />
          <Select hideLabel label="Demand trend" value={filter.trend} onValue={set("trend")} options={[{ value: "all", label: "All trends" }, { value: "rising", label: "Rising" }, { value: "stable", label: "Stable" }, { value: "falling", label: "Falling" }]} />
          <Select hideLabel label="Forecast status" value={filter.signal} onValue={set("signal")} options={[{ value: "all", label: "All forecast statuses" }, { value: "spike", label: "Demand spike" }, { value: "review", label: "Needs review" }, { value: "steady", label: "Steady" }]} />
          <Select hideLabel label="Inventory risk" value={filter.risk} onValue={set("risk")} options={RISK_OPTIONS} />
          <Button variant="ghost" onClick={() => setFilter(EMPTY)} disabled={JSON.stringify(filter) === JSON.stringify(EMPTY)}>Reset</Button>
        </div>
        <p role="status" className="sr-only">{rows.length} SKUs shown</p>
        <DataTable caption="SKU forecast table" columns={columns} rows={rows} rowKey={(r) => r.sku.id} initialSort={{ key: "change", descending: true }}
          onRowClick={(r) => router.push(`/demand/skus/${r.sku.id}`)}
          empty={<EmptyState title="No SKUs match these filters" action={<Button onClick={() => setFilter(EMPTY)}>Reset filters</Button>}>Try a different search term or filter.</EmptyState>} />
      </Card>
    </Page>
  );
}
