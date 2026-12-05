import { JobTable } from "@/components/data/job-table";
import { Page, PageHeader } from "@/components/layout/page-header";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card, Facts } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/states";
import { TODAY } from "@/lib/config/demo";
import { daysBetween, longDate, num } from "@/lib/format";
import type { Machine, ProductionContext, ProductionSchedule } from "@/lib/types";

export function MachineView({ machine, context, schedules }: { machine: Machine; context: ProductionContext; schedules: ProductionSchedule[] }) {
  const line = context.lines.find((l) => l.id === machine.lineId)!;
  const rows = schedules.flatMap((s) => s.jobs.filter((j) => j.machineId === machine.id).map((job) => ({ job, schedule: s })));
  const due = daysBetween(TODAY, machine.nextService);
  return (
    <Page>
      <PageHeader title={machine.name} description={`${machine.code} · ${machine.type} · ${line.name}`} badge={<><Badge>Demo Data</Badge><StatusBadge status={machine.status} /></>}
        actions={<ButtonLink href={`/production/lines/${line.id}`}>Open {line.name}</ButtonLink>} />
      <div className="grid gap-5 @3xl:grid-cols-2">
        <Card title="Machine record (sample)">
          <Facts items={[["Machine ID", machine.id], ["Type", machine.type], ["Rated output", `${num(machine.ratedUnitsPerHour)} units / hour`], ["Line rate", `${num(line.ratePerHour)} units / hour`]]} />
        </Card>
        <Card title="Service dates (sample)">
          <Facts items={[["Last service", longDate(machine.lastService)], ["Next service", longDate(machine.nextService)], ["Due", due < 0 ? `${-due} days overdue` : `in ${due} days`]]} />
          <p className="mt-2 text-xs text-muted">Next service is assumed 90 days after the last one. This is not a predictive maintenance model.</p>
        </Card>
      </div>
      <Card title="Assigned jobs" description="Example Production Schedule, next 7 days">
        {rows.length ? <div className="max-h-[420px] overflow-y-auto"><JobTable context={context} rows={rows} /></div> : <EmptyState title="No jobs assigned">No example jobs use this machine in the demo window.</EmptyState>}
      </Card>
    </Page>
  );
}
