import { FlaskConical } from "lucide-react";
import Link from "next/link";
import { CapacityBars } from "@/components/charts/capacity-bars";
import { JobTable } from "@/components/data/job-table";
import { SimpleTable } from "@/components/data/simple-table";
import { Timeline } from "@/components/data/timeline";
import { Page, PageHeader } from "@/components/layout/page-header";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card, Facts } from "@/components/ui/card";
import { longDate, num } from "@/lib/format";
import { sum } from "@/lib/rules";
import type { ProductionContext, ProductionSchedule } from "@/lib/types";
import { ChangeoverList, ExceptionList } from "./parts";

export function ScheduleView({ schedule, context, previous, next }: { schedule: ProductionSchedule; context: ProductionContext; previous?: string; next?: string }) {
  const flagged = schedule.exceptions.find((e) => e.severity === "critical") ?? schedule.exceptions[0];
  const family = flagged ? context.lines.find((l) => l.id === flagged.lineId)!.family : null;
  const machines = context.machines.filter((m) => schedule.jobs.some((j) => j.machineId === m.id));
  return (
    <Page>
      <PageHeader title={`Schedule · ${longDate(schedule.date)}`} description={`${schedule.shift.name} · ${schedule.id}`} badge={<><Badge>Example Production Schedule</Badge><StatusBadge status={schedule.status} /></>}
        actions={<ButtonLink variant="primary" href={family ? `/scenarios?scope=family:${encodeURIComponent(family)}&downtime=8` : "/scenarios"}><FlaskConical aria-hidden className="size-4" />Open in Scenario Simulator</ButtonLink>} />
      <nav aria-label="Other shifts" className="flex flex-wrap gap-2">
        {previous ? <ButtonLink size="sm" href={`/production/schedule/${previous}`}>← Previous shift</ButtonLink> : null}
        {next ? <ButtonLink size="sm" href={`/production/schedule/${next}`}>Next shift →</ButtonLink> : null}
      </nav>
      <div className="grid gap-5 @3xl:grid-cols-2">
        <Card title="Schedule metadata">
          <Facts items={[["Date", longDate(schedule.date)], ["Shift", schedule.shift.name], ["Jobs", num(schedule.jobs.length)], ["Planned output", `${num(sum(schedule.loads.map((l) => l.plannedUnits)))} units`], ["Available capacity", `${num(sum(schedule.loads.map((l) => l.availableUnits)))} units`], ["Source", "Demo dataset (local)"]]} />
        </Card>
        <Card title="Capacity summary"><CapacityBars loads={schedule.loads} lines={context.lines} /></Card>
      </div>
      <Card title="Timeline"><Timeline schedule={schedule} lines={context.lines} jobs={schedule.jobs} context={context} /></Card>
      <Card title="Job sequence and assignments" description="Ordered by line, then start time"><JobTable jobs={schedule.jobs} schedule={schedule} context={context} /></Card>
      <Card title="Machine assignments">
        <SimpleTable table={{ title: "Machine assignments", columns: ["Machine", "Line", "Jobs", "Planned units"], rows: machines.map((m) => { const jobs = schedule.jobs.filter((j) => j.machineId === m.id); return [m.name, context.lines.find((l) => l.id === m.lineId)!.name, jobs.length, sum(jobs.map((j) => j.plannedUnits))]; }) }} />
      </Card>
      <div className="grid gap-5 @3xl:grid-cols-2">
        <Card title="Changeover and maintenance intervals"><ChangeoverList blocks={schedule.blocks} schedule={schedule} lines={context.lines} /></Card>
        <Card title="Exceptions"><ExceptionList exceptions={schedule.exceptions} /></Card>
      </div>
      <p><Link href="/production" className="font-medium text-primary underline">Back to Production Intelligence</Link></p>
    </Page>
  );
}
