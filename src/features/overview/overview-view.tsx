"use client";

import { ArrowRight, FlaskConical } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CapacityBars } from "@/components/charts/capacity-bars";
import { DemandChart } from "@/components/charts/demand-chart";
import { RiskBar } from "@/components/charts/risk-bar";
import { KpiCard, KpiRow } from "@/components/data/kpi-card";
import { Page, PageHeader } from "@/components/layout/page-header";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Segmented } from "@/components/ui/fields";
import { EmptyState } from "@/components/ui/states";
import { BRAND } from "@/lib/config/demo";
import { longDate, num, pct, short, signedPct } from "@/lib/format";
import { usePreferences } from "@/lib/preferences";
import { sum } from "@/lib/rules";
import type { OverviewSummary } from "@/lib/services/overview";
import type { RiskLevel } from "@/lib/types";

type Range = 7 | 14 | 30;

export function OverviewView({ data, history }: { data: OverviewSummary; history: { date: string; planned: number; produced: number }[] }) {
  const [preferences] = usePreferences();
  const [chosen, setChosen] = useState<Range | null>(null);
  const range = chosen ?? preferences.overviewRange;

  const actual = data.demand.series.filter((p) => p.actual !== undefined).slice(-range);
  const forecast = data.demand.series.filter((p) => p.forecast !== undefined).slice(0, range);
  const forecastUnits = sum(forecast.map((p) => p.forecast!));
  const previousUnits = sum(actual.map((p) => p.actual!));
  const change = ((forecastUnits - previousUnits) / previousUnits) * 100;

  const plan = history.slice(-range);
  const adherence = (sum(plan.map((d) => d.produced)) / sum(plan.map((d) => d.planned))) * 100;

  const counts = Object.fromEntries((["healthy", "watch", "at-risk", "critical"] as RiskLevel[]).map((l) => [l, data.positions.filter((p) => p.risk === l).length])) as Record<RiskLevel, number>;
  const types = [["stockout", "Stockout risk"], ["excess", "Excess stock"], ["expiry", "Expiry exposure"]] as const;

  return (
    <Page>
      <PageHeader title="Operations Overview" description="A consolidated view of demand signals, inventory exposure and production readiness." badge={<Badge>Demo Data</Badge>}
        actions={<>
          <Segmented label="Date range" value={range} onChange={setChosen} options={[7, 14, 30].map((n) => ({ value: n as Range, label: `${n} days` }))} />
          <ButtonLink href="/reports">View reports</ButtonLink>
          <ButtonLink href="/scenarios" variant="primary"><FlaskConical aria-hidden className="size-4" />Create scenario</ButtonLink>
        </>} />

      <KpiRow>
        <KpiCard tone="ink" label="Forecast demand" value={short(forecastUnits)} unit="units" href={`/demand?horizon=${range}`}
          trend={{ value: change, label: `${signedPct(change)} vs previous ${range} days` }} context={`Simulated forecast, next ${range} days`} />
        <KpiCard label="SKUs at risk" value={num(data.skusAtRisk)} unit={`of ${data.positions.length}`} href="/inventory?risk=not-healthy" context="Watch, At Risk or Critical today" />
        <KpiCard tone="tone-1" label="Inventory coverage" value={data.coverageDays.toFixed(1)} unit="days" href="/inventory" context="Available units ÷ average daily demand" />
        <KpiCard tone="tone-2" label="Production plan adherence" value={pct(adherence)} href="/reports/production-readiness" context={`Illustrative, last ${plan.length} days of sample history`} />
      </KpiRow>

      <div className="grid gap-5 @4xl:grid-cols-3">
        <DemandChart className="@4xl:col-span-2" title="Demand trend" description={`All SKUs: past ${range} days and next ${range} days`} points={[...actual, ...forecast]}
          action={<ButtonLink href={`/demand?horizon=${range}`} variant="ghost" size="sm">Open demand</ButtonLink>} />
        <Card title="Inventory risk" description={`${data.positions.length} SKUs, today`}>
          <RiskBar counts={counts} />
          <ul className="mt-4 divide-y divide-line">
            {types.map(([type, label]) => (
              <li key={type}>
                <Link href={`/inventory?type=${type}`} className="flex items-center justify-between gap-3 py-2.5 hover:underline">
                  <span>{label}</span>
                  <span className="flex items-center gap-2 font-semibold tabular-nums">{data.positions.filter((p) => p.riskTypes.includes(type)).length} SKUs<ArrowRight aria-hidden className="size-3.5" /></span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted">A SKU can carry more than one risk type.</p>
        </Card>
      </div>

      <div className="grid gap-5 @4xl:grid-cols-3">
        <Card title="Priority actions" description="Ordered by severity" className="@4xl:col-span-2">
          {data.priority.length ? (
            <ul className="divide-y divide-line">
              {data.priority.map((item) => (
                <li key={item.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3 first:pt-0">
                  <div className="min-w-0 flex-1 basis-64">
                    <p className="flex flex-wrap items-center gap-2"><StatusBadge status={item.severity} /><span className="font-semibold">{item.subject}</span></p>
                    <p className="mt-1 text-[13px] text-secondary">{item.explanation}</p>
                  </div>
                  <div className="flex gap-2">
                    <ButtonLink href={item.href} size="sm">Open<span className="sr-only"> {item.subject}</span></ButtonLink>
                    <ButtonLink href={item.scenarioHref} size="sm" variant="ghost">Create scenario<span className="sr-only"> for {item.subject}</span></ButtonLink>
                  </div>
                </li>
              ))}
            </ul>
          ) : <EmptyState title="No priority actions">Nothing in the demo dataset needs attention.</EmptyState>}
        </Card>
        <div className="space-y-5">
          <Card title="Production readiness" description={`Example Production Schedule · ${longDate(data.schedule.date)}, ${data.schedule.shift.name}`}>
            <CapacityBars loads={data.schedule.loads} lines={data.lines} />
            <ButtonLink href={`/production/schedule/${data.schedule.id}`} size="sm" className="mt-4">View schedule</ButtonLink>
          </Card>
          <Card title="Recent activity" description="Sample events">
            <ol className="space-y-3">
              {data.activity.map((e) => (
                <li key={e.id} className="border-l-2 border-line pl-3">
                  <p className="text-[13px] font-medium">{e.title}</p>
                  <p className="text-xs text-secondary">{e.detail}</p>
                  <time dateTime={e.at} className="text-xs text-muted">{longDate(e.at)}, {e.at.slice(11, 16)}</time>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>

      <FlowStrip />
    </Page>
  );
}

export function FlowStrip() {
  const links = ["/demand", "/demand", "/inventory", "/production", "/production", "/inventory"];
  return (
    <section aria-label="PROBAHO flow" className="rounded-xl border border-line bg-surface p-4 sm:p-5">
      <p lang="bn" className="font-bangla text-base font-semibold">{BRAND.banglaTagline}</p>
      <ol className="mt-3 flex flex-wrap items-center gap-2">
        {BRAND.flow.map((step, i) => (
          <li key={step} className="flex items-center gap-2">
            <Link href={links[i]!} className="rounded-full bg-subtle px-3 py-1 text-[13px] font-medium hover:bg-hover">{step}</Link>
            {i < BRAND.flow.length - 1 ? <ArrowRight aria-hidden className="size-3.5 text-muted" /> : null}
          </li>
        ))}
      </ol>
    </section>
  );
}
