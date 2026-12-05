"use client";

import Link from "next/link";
import { useState } from "react";
import { boxSwatch, Legend } from "@/components/charts/chart-parts";
import { StatusBadge } from "@/components/ui/badge";
import { Segmented } from "@/components/ui/fields";
import { EmptyState } from "@/components/ui/states";
import { clock, num } from "@/lib/format";
import type { ProductionContext, ProductionJob, ProductionLine, ProductionSchedule } from "@/lib/types";
import { JobTable } from "./job-table";
import { jobFlag } from "./job-flag";

const tones = {
  conflict: "border-danger bg-danger-soft text-danger",
  attention: "border-warning bg-warning-soft text-warning",
  normal: "border-line-strong bg-subtle text-foreground",
};

/** Gantt-style view with a table alternative; narrow screens always get the table. */
export function Timeline({ schedule, lines, jobs, context }: { schedule: ProductionSchedule; lines: ProductionLine[]; jobs: ProductionJob[]; context: ProductionContext }) {
  const [view, setView] = useState<"timeline" | "list">("timeline");
  const [selectedId, setSelected] = useState<string | null>(null);
  const shownLines = new Set(lines.map((l) => l.id));
  const shown = jobs.filter((j) => shownLines.has(j.lineId));
  if (!shown.length) return <EmptyState title="No planned jobs match these filters">Change the date, shift or filters.</EmptyState>;

  const span = Math.ceil(Math.max(schedule.shift.hours, ...shown.map((j) => j.endHour)));
  const left = (h: number) => `${(h / span) * 100}%`;
  const width = (a: number, b: number) => `${((b - a) / span) * 100}%`;
  const sku = (id: string) => context.skus.find((s) => s.id === id)!;
  const selected = shown.find((j) => j.id === selectedId);
  const hours = Array.from({ length: span + 1 }, (_, i) => i);

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 max-sm:hidden">
        <Segmented label="Schedule view" value={view} onChange={setView} options={[{ value: "timeline", label: "Timeline" }, { value: "list", label: "List" }]} />
        {view === "timeline" ? <Legend items={[{ label: "Planned job", swatch: boxSwatch("border border-line-strong bg-subtle") }, { label: "Changeover / delay", swatch: boxSwatch("border border-warning bg-warning-soft") }, { label: "Conflict", swatch: boxSwatch("border border-danger bg-danger-soft") }, { label: "Maintenance", swatch: boxSwatch("hatch border border-line-strong") }]} /> : null}
      </div>
      {view === "timeline" ? (
        <div className="max-sm:hidden">
          <div className="max-w-full overflow-x-auto pb-2" tabIndex={0} role="region" aria-label="Production timeline">
            <div className="min-w-[620px]">
              <div className="ml-36 flex h-5 text-[11px] text-muted">
                <div className="relative flex-1">
                  {hours.map((h) => <span key={h} className={`absolute tabular-nums ${h === 0 ? "" : h === span ? "-translate-x-full" : "-translate-x-1/2"}`} style={{ left: left(h) }}>{clock(schedule.shift.startHour, h)}</span>)}
                </div>
              </div>
              {lines.filter((l) => shown.some((j) => j.lineId === l.id)).map((line) => (
                <div key={line.id} className="flex border-t border-line py-2">
                  <div className="w-36 shrink-0 pr-2">
                    <Link href={`/production/lines/${line.id}`} className="text-[13px] font-medium hover:underline">{line.name}</Link>
                  </div>
                  <div className="relative h-16 flex-1">
                    {hours.slice(1, -1).map((h) => <span key={h} aria-hidden className="absolute inset-y-0 border-l border-line" style={{ left: left(h) }} />)}
                    {span > schedule.shift.hours ? <span aria-hidden title="Beyond shift end" className="absolute inset-y-0 right-0 border-l-2 border-foreground bg-danger-soft/50" style={{ left: left(schedule.shift.hours) }} /> : null}
                    {shown.filter((j) => j.lineId === line.id).map((job) => {
                      const flag = jobFlag(job, schedule, context);
                      const name = sku(job.skuId).name;
                      const label = `${name}, ${clock(schedule.shift.startHour, job.startHour)} to ${clock(schedule.shift.startHour, job.endHour)}, ${num(job.plannedUnits)} units, ${flag.label}`;
                      return (
                        <button key={job.id} type="button" aria-label={label} title={label} aria-pressed={selectedId === job.id} onClick={() => setSelected(selectedId === job.id ? null : job.id)}
                          className={`absolute top-0 h-11 overflow-hidden rounded-[6px] border px-1.5 text-left text-[11px] leading-tight ${tones[flag.tone]} ${selectedId === job.id ? "ring-2 ring-foreground" : ""}`}
                          style={{ left: left(job.startHour), width: width(job.startHour, job.endHour) }}>
                          <span className="block truncate font-semibold">{name}</span>
                          <span className="block truncate">{flag.label}</span>
                        </button>
                      );
                    })}
                    {schedule.blocks.filter((b) => b.lineId === line.id).map((b) => (
                      <span key={b.id} title={`${b.label} ${clock(schedule.shift.startHour, b.startHour)}–${clock(schedule.shift.startHour, b.endHour)}`}
                        className={`absolute bottom-0 h-3.5 rounded-[4px] border ${b.kind === "maintenance" ? "hatch border-line-strong" : "border-warning bg-warning-soft"}`}
                        style={{ left: left(b.startHour), width: width(b.startHour, b.endHour) }}><span className="sr-only">{b.label}</span></span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          {selected ? (
            <div role="status" className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg bg-subtle px-3 py-2 text-[13px]">
              <strong>{sku(selected.skuId).name}</strong>
              <span>{clock(schedule.shift.startHour, selected.startHour)}–{clock(schedule.shift.startHour, selected.endHour)}</span>
              <span>{num(selected.plannedUnits)} units</span>
              <StatusBadge status={selected.status} />
              <Link href={`/production/machines/${selected.machineId}`} className="font-medium text-primary-hover underline">{context.machines.find((m) => m.id === selected.machineId)!.name}</Link>
              <Link href={`/demand/skus/${selected.skuId}`} className="font-medium text-primary-hover underline">Demand</Link>
            </div>
          ) : <p className="mt-2 text-xs text-muted">Select a job to see its details.</p>}
        </div>
      ) : null}
      <div className={view === "timeline" ? "sm:hidden" : ""}>
        <JobTable jobs={shown} schedule={schedule} context={context} />
      </div>
    </div>
  );
}
