"use client";

import { useState } from "react";
import { Page, PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Segmented } from "@/components/ui/fields";
import { EmptyState } from "@/components/ui/states";
import { longDate } from "@/lib/format";
import type { ReportType } from "@/lib/types";
import type { ReportListItem } from "./types";

export function ReportsView({ reports }: { reports: ReportListItem[] }) {
  const [type, setType] = useState<ReportType | "all">("all");
  const [period, setPeriod] = useState<number>(0);
  const shown = reports.filter((r) => (type === "all" || r.summary.type === type) && (!period || r.summary.periods.includes(period)));
  const reset = () => { setType("all"); setPeriod(0); };
  return (
    <Page>
      <PageHeader title="Reports & Analytics" description="Reports generated from the same local demo data as the modules." badge={<Badge>Demo Data</Badge>} />
      <div className="flex flex-wrap items-center gap-3">
        <Segmented label="Report type" value={type} onChange={setType} options={[{ value: "all", label: "All" }, { value: "demand", label: "Demand" }, { value: "inventory", label: "Inventory" }, { value: "production", label: "Production" }, { value: "scenario", label: "Scenario" }]} />
        <Segmented label="Period" value={period} onChange={setPeriod} options={[{ value: 0, label: "Any period" }, { value: 7, label: "7 days" }, { value: 14, label: "14 days" }, { value: 30, label: "30 days" }]} />
      </div>
      <p role="status" className="sr-only">{shown.length} reports shown</p>
      {shown.length ? (
        <ul className="grid gap-4 @2xl:grid-cols-2">
          {shown.map(({ summary, ranges }) => {
            const chosen = period || summary.periods.at(-1)!;
            const range = ranges[chosen]!;
            return (
              <li key={summary.id} className="min-w-0">
                <Card title={summary.title} description={summary.description} action={<Badge>Demo</Badge>} className="h-full">
                  <p className="text-[13px] text-secondary">{longDate(range.from)} – {longDate(range.to)} · {chosen}-day view</p>
                  <ButtonLink href={`/reports/${summary.id}?period=${chosen}`} variant="primary" size="sm" className="mt-3">Open report<span className="sr-only">: {summary.title}</span></ButtonLink>
                </Card>
              </li>
            );
          })}
        </ul>
      ) : <EmptyState title="No reports match these filters" action={<Button onClick={reset}>Reset filters</Button>}>Not every report supports every period.</EmptyState>}
    </Page>
  );
}
