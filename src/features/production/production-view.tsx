"use client";

import Link from "next/link";
import { useState } from "react";
import { CapacityBars } from "@/components/charts/capacity-bars";
import { KpiCard, KpiRow } from "@/components/data/kpi-card";
import { Timeline } from "@/components/data/timeline";
import { Page, PageHeader } from "@/components/layout/page-header";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, Facts } from "@/components/ui/card";
import { Segmented, Select } from "@/components/ui/fields";
import { EmptyState } from "@/components/ui/states";
import { TODAY } from "@/lib/config/demo";
import { longDate, num, pct } from "@/lib/format";
import { sum } from "@/lib/rules";
import type { ProductionContext, ProductionSchedule, ShiftId } from "@/lib/types";
import { ChangeoverList, ExceptionList } from "./parts";

const ALL = { site: "all", line: "all", family: "all", status: "all" };

export function ProductionView({ schedules, context }: { schedules: ProductionSchedule[]; context: ProductionContext }) {
  const [date, setDate] = useState(TODAY);
  const [shift, setShift] = useState<ShiftId>("A");
  const [filter, setFilter] = useState(ALL);
  const set = (key: keyof typeof ALL) => (value: string) => setFilter((f) => ({ ...f, [key]: value }));
  const reset = () => setFilter(ALL);

  const schedule = schedules.find((s) => s.date === date && s.shift.id === shift)!;
  const jobs = schedule.jobs.filter((j) => filter.status === "all" || j.status === filter.status);
  const lines = context.lines.filter((l) =>
    (filter.site === "all" || l.siteId === filter.site) &&
    (filter.line === "all" || l.id === filter.line) &&
    (filter.family === "all" || l.family === filter.family) &&
    jobs.some((j) => j.lineId === l.id));
  const ids = new Set(lines.map((l) => l.id));
  const loads = schedule.loads.filter((l) => ids.has(l.lineId));
  const exceptions = schedule.exceptions.filter((e) => ids.has(e.lineId));
  const planned = sum(loads.map((l) => l.plannedUnits));
  const available = sum(loads.map((l) => l.availableUnits));
  const dates = [...new Set(schedules.map((s) => s.date))];
  const selection = `${lines.length} lines · ${longDate(date)}, Shift ${shift}`;

  return (
    <Page>
      <PageHeader title="Production Intelligence" description="Review production readiness, line capacity and schedule constraints." badge={<Badge>Example Production Schedule</Badge>}
        actions={<ButtonLink variant="primary" href={`/production/schedule/${schedule.id}`}>View schedule</ButtonLink>} />
      <Card>
        <div className="grid grid-cols-1 gap-2 min-[480px]:grid-cols-2 @3xl:grid-cols-3 @6xl:grid-cols-5">
          <Select label="Date" value={date} onValue={setDate} options={dates.map((d) => ({ value: d, label: d === TODAY ? `${longDate(d)} (demo today)` : longDate(d) }))} />
          <Select label="Site" value={filter.site} onValue={set("site")} options={[{ value: "all", label: "All sites" }, ...context.sites.map((s) => ({ value: s.id, label: s.name }))]} />
          <Select label="Line" value={filter.line} onValue={set("line")} options={[{ value: "all", label: "All lines" }, ...context.lines.map((l) => ({ value: l.id, label: l.name }))]} />
          <Select label="Product family" value={filter.family} onValue={set("family")} options={[{ value: "all", label: "All families" }, ...context.lines.map((l) => ({ value: l.family, label: l.family }))]} />
          <Select label="Schedule status" value={filter.status} onValue={set("status")} options={[{ value: "all", label: "All job statuses" }, { value: "scheduled", label: "Scheduled" }, { value: "in-progress", label: "In progress" }, { value: "delayed", label: "Delayed" }]} />
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <Segmented label="Shift" value={shift} onChange={setShift} options={context.shifts.map((s) => ({ value: s.id, label: `Shift ${s.id}` }))} />
          <Button variant="ghost" onClick={reset} disabled={JSON.stringify(filter) === JSON.stringify(ALL)}>Reset filters</Button>
        </div>
      </Card>
      <KpiRow>
        <KpiCard tone="ink" label="Planned output" value={num(planned)} unit="units" context={selection} />
        <KpiCard label="Available capacity" value={num(available)} unit="units" context="Line rate × shift hours, less changeover and maintenance" />
        <KpiCard tone="tone-1" label="Capacity utilization" value={available ? pct((planned / available) * 100) : "—"} context="Planned ÷ available" />
        <KpiCard tone="tone-2" label="Schedule exceptions" value={num(exceptions.filter((e) => e.severity !== "info").length)} context={`Plus ${exceptions.filter((e) => e.severity === "info").length} informational blocks`} />
      </KpiRow>
      {lines.length ? (
        <div className="grid gap-3 @2xl:grid-cols-2 @6xl:grid-cols-4">
          {lines.map((line) => {
            const load = loads.find((l) => l.lineId === line.id)!;
            return (
              <Card key={line.id}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0"><h2 className="font-semibold">{line.name}</h2><p className="text-xs text-muted">{line.code} · {line.family}</p></div>
                  <StatusBadge status={load.status} label={load.status === "critical" ? "Overloaded" : load.status === "watch" ? "Near capacity" : "Within capacity"} />
                </div>
                <Facts items={[["Shift", `Shift ${shift}`], ["Planned load", `${num(load.plannedUnits)} units`], ["Available capacity", `${num(load.availableUnits)} units`], ["Utilization", pct(load.utilizationPct)]]} />
                <ButtonLink size="sm" href={`/production/lines/${line.id}`} className="mt-3">Open line<span className="sr-only"> {line.name}</span></ButtonLink>
              </Card>
            );
          })}
        </div>
      ) : null}
      <Card title="Schedule timeline" description={`Example Production Schedule · ${longDate(date)}, ${schedule.shift.name}`}>
        {lines.length ? <Timeline key={schedule.id} schedule={schedule} lines={lines} jobs={jobs} context={context} /> : (
          <EmptyState title="No production lines match these filters" action={<Button onClick={reset}>Show all lines</Button>}>All sample production lines are at the Dhaka site.</EmptyState>
        )}
      </Card>
      <div className="grid gap-5 @3xl:grid-cols-2">
        <Card title="Constraints and exceptions"><ExceptionList exceptions={exceptions} /></Card>
        <div className="space-y-5">
          <Card title="Capacity by line">{loads.length ? <CapacityBars loads={loads} lines={context.lines} /> : <p className="text-secondary">No lines selected.</p>}</Card>
          <Card title="Changeovers and maintenance"><ChangeoverList blocks={schedule.blocks.filter((b) => ids.has(b.lineId))} schedule={schedule} lines={context.lines} /></Card>
          <Card title="Shifts">
            <Facts items={context.shifts.map((s) => [`Shift ${s.id}`, <Link key={s.id} href={`/production/schedule/${schedules.find((x) => x.date === date && x.shift.id === s.id)!.id}`} className="text-primary underline">{s.name.replace(/^Shift . /, "").replace(/[()]/g, "")} · {s.hours} h</Link>])} />
          </Card>
        </div>
      </div>
    </Page>
  );
}
