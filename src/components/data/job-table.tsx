import Link from "next/link";
import { StatusBadge } from "@/components/ui/badge";
import { clock, longDate, num } from "@/lib/format";
import type { ProductionContext, ProductionJob, ProductionSchedule } from "@/lib/types";
import { jobFlag } from "./job-flag";

type Row = { job: ProductionJob; schedule: ProductionSchedule };

/** Job list used as the timeline's alternative and on line, machine and schedule pages. */
export function JobTable({ jobs, schedule, rows, context }: { context: ProductionContext; jobs?: ProductionJob[]; schedule?: ProductionSchedule; rows?: Row[] }) {
  const list: Row[] = rows ?? [...jobs!].sort((a, b) => a.lineId.localeCompare(b.lineId) || a.startHour - b.startHour).map((job) => ({ job, schedule: schedule! }));
  return (
    <div className="relative max-w-full overflow-x-auto" tabIndex={0} role="region" aria-label="Planned jobs">
      <table className="data-table w-full text-left text-[13px]">
        <caption className="sr-only">Planned jobs</caption>
        <thead>
          <tr className="border-b border-line-strong">
            {[...(rows ? ["Schedule"] : []), "Product", "Line", "Machine", "Start", "End", "Units", "Status"].map((h) => <th key={h} scope="col" className="px-3 py-2 text-xs font-semibold whitespace-nowrap text-muted">{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {list.map(({ job, schedule: s }) => {
            const flag = jobFlag(job, s, context);
            return (
              <tr key={job.id} className="border-b border-line last:border-0 [&>td]:px-3 [&>td]:py-2.5 [&>td]:whitespace-nowrap">
                {rows ? <td><Link href={`/production/schedule/${s.id}`} className="font-medium text-primary underline">{longDate(s.date)} · {s.shift.id}</Link></td> : null}
                <td><Link href={`/demand/skus/${job.skuId}`} className="font-medium hover:underline">{context.skus.find((x) => x.id === job.skuId)!.name}</Link></td>
                <td><Link href={`/production/lines/${job.lineId}`} className="hover:underline">{context.lines.find((x) => x.id === job.lineId)!.name}</Link></td>
                <td><Link href={`/production/machines/${job.machineId}`} className="hover:underline">{context.machines.find((x) => x.id === job.machineId)!.name}</Link></td>
                <td className="tabular-nums">{clock(s.shift.startHour, job.startHour)}</td>
                <td className="tabular-nums">{clock(s.shift.startHour, job.endHour)}</td>
                <td className="tabular-nums">{num(job.plannedUnits)}</td>
                <td><StatusBadge status={flag.tone === "conflict" ? "critical" : flag.tone === "attention" ? "watch" : job.status} label={flag.label} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
