"use client";

import { FlaskConical } from "lucide-react";
import { useState } from "react";
import { DemandChart } from "@/components/charts/demand-chart";
import { KpiCard, KpiRow } from "@/components/data/kpi-card";
import { Page, PageHeader } from "@/components/layout/page-header";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card, Facts } from "@/components/ui/card";
import { Segmented } from "@/components/ui/fields";
import { GENERATED_AT, HORIZONS, TIME_ZONE } from "@/lib/config/demo";
import { days, longDate, num, pct, short, signedPct } from "@/lib/format";
import { usePreferences } from "@/lib/preferences";
import type { ForecastSummary, Horizon, InventoryPosition } from "@/lib/types";
import { SignalBadge } from "./parts";

export function SkuDemandView({ data, position, planned7d, lineName }: { data: ForecastSummary; position: InventoryPosition; planned7d: number; lineName: string }) {
  const [preferences] = usePreferences();
  const [chosen, setChosen] = useState<Horizon | null>(null);
  const horizon = chosen ?? preferences.demandHorizon;
  const { row } = data;
  const sku = row.sku;
  const figure = row.horizons[horizon];
  const points = [...data.points.filter((p) => p.actual !== undefined), ...data.points.filter((p) => p.forecast !== undefined).slice(0, horizon)];

  return (
    <Page>
      <PageHeader title={sku.name} description={`${sku.code} · ${sku.category} · ${sku.packSize} pack, counted in ${sku.unit}`} badge={<><Badge>Simulated Forecast</Badge><SignalBadge row={row} /></>}
        actions={<>
          <Segmented label="Forecast horizon" value={horizon} onChange={setChosen} options={HORIZONS.map((h) => ({ value: h, label: `${h}d` }))} />
          <ButtonLink variant="primary" href={`/scenarios?scope=${sku.id}&demand=10`}><FlaskConical aria-hidden className="size-4" />Create scenario</ButtonLink>
        </>} />
      <KpiRow>
        <KpiCard tone="ink" label="Forecast demand" value={short(figure.units)} unit={sku.unit} context={`Next ${horizon} days`} />
        <KpiCard label="Change in daily rate" value={signedPct(figure.changePct)} context={`Forecast vs the previous ${horizon} days of actuals`} />
        <KpiCard tone="tone-1" label="Forecast accuracy" value={pct(row.accuracyPct)} context="Demo metric: 100 − WAPE, last 30 days" />
        <KpiCard tone="tone-2" label="Forecast bias" value={signedPct(row.biasPct)} context="Demo metric: positive means over-forecast" />
      </KpiRow>
      <DemandChart title="Demand history and forecast" description={`60 days of history, ${horizon}-day horizon`} points={points} />
      <div className="grid gap-5 @3xl:grid-cols-2">
        <Card title="Demand notes" description="Illustrative explanation — not produced by a model">
          <ul className="list-disc space-y-1 pl-5">{data.drivers.map((d) => <li key={d}>{d}</li>)}</ul>
        </Card>
        <Card title="Inventory position" action={<StatusBadge status={position.risk} />}>
          <Facts items={[["Available", `${num(position.available)} ${sku.unit}`], ["Days of cover", days(position.daysOfCover)]]} />
          <ButtonLink href={`/inventory/skus/${sku.id}`} size="sm" className="mt-3">View inventory detail</ButtonLink>
        </Card>
        <Card title="Production coverage" description="Example Production Schedule, next 7 days">
          <Facts items={[["Line", lineName], ["Planned output", `${num(planned7d)} ${sku.unit}`], ["Forecast demand", `${num(row.horizons[7].units)} ${sku.unit}`], ["Planned minus forecast", `${planned7d >= row.horizons[7].units ? "+" : "−"}${num(Math.abs(planned7d - row.horizons[7].units))}`]]} />
          <ButtonLink href={`/production/lines/${sku.lineId}`} size="sm" className="mt-3">View production line</ButtonLink>
        </Card>
        <Card title="Data provenance">
          <Facts items={[["Source", "Demo dataset (local)"], ["Generated", `${longDate(GENERATED_AT)}, ${GENERATED_AT.slice(11, 16)} ${TIME_ZONE}`], ["Selected horizon", `${horizon} days`], ["Status", data.meta.disclaimer]]} />
        </Card>
      </div>
    </Page>
  );
}
