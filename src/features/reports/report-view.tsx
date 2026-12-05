"use client";

import { ArrowLeft, Download } from "lucide-react";
import { useState } from "react";
import { GroupedBars } from "@/components/charts/grouped-bars";
import { KpiCard, KpiRow } from "@/components/data/kpi-card";
import { SimpleTable } from "@/components/data/simple-table";
import { Page, PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Segmented } from "@/components/ui/fields";
import { useToast } from "@/components/ui/toast";
import { downloadCsv } from "@/lib/export-csv";
import { longDate, num } from "@/lib/format";
import type { ReportDetail } from "@/lib/services/reports";
import type { ReportSummary } from "@/lib/types";

export function ReportView({ summary, periods, initial }: { summary: ReportSummary; periods: Record<number, ReportDetail>; initial: number }) {
  const toast = useToast();
  const [period, setPeriod] = useState(initial);
  const report = periods[period]!;
  const range = `${longDate(report.from)} – ${longDate(report.to)}`;
  const exportCsv = () => {
    downloadCsv(`probaho-demo-${summary.id}-${period}d.csv`, report.tables);
    toast("Demo CSV downloaded");
  };
  return (
    <Page>
      <PageHeader title={summary.title} description={`${summary.description} ${range}.`} badge={<Badge>Demo</Badge>}
        actions={<>
          {summary.periods.length > 1 ? <Segmented label="Date range" value={period} onChange={setPeriod} options={summary.periods.map((p) => ({ value: p, label: `${p} days` }))} /> : null}
          <Button variant="primary" onClick={exportCsv}><Download aria-hidden className="size-4" />Export demo CSV</Button>
        </>} />
      <div className="flex flex-wrap gap-2">
        <ButtonLink size="sm" href="/reports"><ArrowLeft aria-hidden className="size-4" />All reports</ButtonLink>
        <ButtonLink size="sm" href={summary.sourceHref}>Open source module</ButtonLink>
      </div>
      <KpiRow>{report.stats.map((s, i) => <KpiCard key={s.label} tone={i === 0 ? "ink" : "surface"} label={s.label} value={Number.isInteger(s.value) ? num(s.value) : s.value.toFixed(1)} unit={s.unit} context={range} />)}</KpiRow>
      <Card title={report.chart.title} description="Demo Data"><GroupedBars {...report.chart} /></Card>
      {report.tables.map((t) => <Card key={t.title} title={t.title}><div className="max-h-[420px] overflow-y-auto"><SimpleTable table={t} /></div></Card>)}
    </Page>
  );
}
