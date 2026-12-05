import { META, SHIFTS, TODAY } from "@/lib/config/demo";
import { SITES, SKUS } from "@/lib/mock-data/catalog";
import { BOMS, LINES, MACHINES, PLAN_HISTORY, SCHEDULES, type ScheduleFixture } from "@/lib/mock-data/production";
import { clock } from "@/lib/format";
import { sum, utilizationStatus } from "@/lib/rules";
import type { LineLoad, ProductionContext, ProductionLine, ProductionSchedule, ScheduleException } from "@/lib/types";

function loadFor(line: ProductionLine, fixture: ScheduleFixture): LineLoad {
  const jobs = fixture.jobs.filter((j) => j.lineId === line.id);
  const blocked = sum(fixture.blocks.filter((b) => b.lineId === line.id).map((b) => b.endHour - b.startHour));
  const availableUnits = Math.round(line.ratePerHour * (fixture.shift.hours - blocked));
  const plannedUnits = sum(jobs.map((j) => j.plannedUnits));
  const utilizationPct = (plannedUnits / availableUnits) * 100;
  return { lineId: line.id, plannedUnits, availableUnits, utilizationPct, status: utilizationStatus(utilizationPct) };
}

function exceptionsFor(fixture: ScheduleFixture, loads: LineLoad[]): ScheduleException[] {
  const out: ScheduleException[] = [];
  const line = (id: string) => LINES.find((l) => l.id === id)!.name;
  const sku = (id: string) => SKUS.find((s) => s.id === id)!.name;
  const at = (h: number) => clock(fixture.shift.startHour, h);

  for (const load of loads.filter((l) => l.utilizationPct > 100)) {
    out.push({ id: `${fixture.id}-${load.lineId}-OV`, lineId: load.lineId, kind: "overload", severity: "critical", message: `${line(load.lineId)} is planned at ${load.utilizationPct.toFixed(0)}% of available capacity (${(load.plannedUnits - load.availableUnits).toLocaleString("en-US")} units over).` });
  }
  for (const block of fixture.blocks) {
    if (block.kind === "maintenance") {
      out.push({ id: `${block.id}-X`, lineId: block.lineId, kind: "maintenance", severity: "info", message: `${line(block.lineId)} has planned maintenance ${at(block.startHour)}–${at(block.endHour)}.` });
      continue;
    }
    const early = fixture.jobs.find((j) => j.lineId === block.lineId && j.startHour > block.startHour && j.startHour < block.endHour - 0.01);
    if (early) {
      out.push({ id: `${block.id}-X`, lineId: block.lineId, kind: "changeover", severity: "watch", message: `${sku(early.skuId)} starts at ${at(early.startHour)}, before the changeover on ${line(block.lineId)} ends at ${at(block.endHour)}.` });
    }
  }
  for (const job of fixture.jobs) {
    const missing = BOMS.find((b) => b.skuId === job.skuId)!.items.filter((i) => !i.available);
    if (missing.length) {
      out.push({ id: `${job.id}-MAT`, lineId: job.lineId, kind: "material", severity: "critical", message: `${missing.map((m) => m.name).join(", ")} is marked unavailable for ${sku(job.skuId)}.` });
    }
    if (job.status === "delayed") {
      out.push({ id: `${job.id}-DL`, lineId: job.lineId, kind: "delay", severity: "watch", message: `${sku(job.skuId)} on ${line(job.lineId)} is marked delayed.` });
    }
  }
  return out;
}

export function buildSchedule(fixture: ScheduleFixture): ProductionSchedule {
  const loads = LINES.map((l) => loadFor(l, fixture));
  const exceptions = exceptionsFor(fixture, loads);
  return {
    ...fixture,
    loads,
    exceptions,
    status: exceptions.some((e) => e.severity === "critical") ? "delayed" : exceptions.some((e) => e.severity === "watch") ? "watch" : "scheduled",
    meta: META,
  };
}

export async function getProductionContext(): Promise<ProductionContext> {
  return { lines: LINES, machines: MACHINES, skus: SKUS, sites: SITES, boms: BOMS, shifts: [...SHIFTS] };
}

export async function getSchedules(): Promise<ProductionSchedule[]> {
  return SCHEDULES.map(buildSchedule);
}

export async function getSchedule(scheduleId: string): Promise<ProductionSchedule | null> {
  const fixture = SCHEDULES.find((s) => s.id === scheduleId);
  return fixture ? buildSchedule(fixture) : null;
}

export function currentSchedule(): ProductionSchedule {
  return buildSchedule(SCHEDULES.find((s) => s.date === TODAY && s.shift.id === "A")!);
}

export function planAdherencePct(): number {
  return (sum(PLAN_HISTORY.map((d) => d.produced)) / sum(PLAN_HISTORY.map((d) => d.planned))) * 100;
}

export function planHistory() {
  return PLAN_HISTORY;
}

/** Units planned for a SKU across the whole example schedule window. */
export async function plannedUnitsFor(skuId: string): Promise<number> {
  return sum(SCHEDULES.flatMap((s) => s.jobs.filter((j) => j.skuId === skuId).map((j) => j.plannedUnits)));
}
