import { PRODUCTION_HOURS_PER_DAY, SHIFTS, TODAY } from "@/lib/config/demo";
import { addDays } from "@/lib/format";
import { sum } from "@/lib/rules";
import type { Block, Bom, Machine, ProductionJob, ProductionLine, Shift } from "@/lib/types";
import { FAMILIES, SKUS } from "./catalog";
import { INVENTORY } from "./inventory";
import { seeded } from "./random";

export const SCHEDULE_DAYS = 7;
/** Line rate is sized so average demand loads a 16-hour day to about this share. */
const BASE_LOAD = 0.84;

const LINE_NAMES = ["Oil Filling Line", "Bakery Line", "Beverage Bottling Line", "Home Care Line"];

export const LINES: ProductionLine[] = FAMILIES.map((family, i) => {
  const skus = SKUS.filter((s) => s.lineId === family.lineId);
  const daily = sum(skus.map((s) => INVENTORY.get(s.id)!.averageDailyDemand));
  return {
    id: family.lineId,
    code: `L${i + 1}`,
    name: LINE_NAMES[i]!,
    siteId: "SITE-DHK",
    family: family.category,
    supportedSkuIds: skus.map((s) => s.id),
    ratePerHour: Math.round(daily / (PRODUCTION_HOURS_PER_DAY * BASE_LOAD) / 10) * 10,
  };
});

const MACHINE_SEEDS: [string, string, string, Machine["status"], string][] = [
  ["LN-01", "Rotary Filler", "Filling", "scheduled", "2026-11-18"],
  ["LN-01", "Capping Unit", "Capping", "scheduled", "2026-11-25"],
  ["LN-01", "Labeller", "Labelling", "watch", "2026-10-02"],
  ["LN-02", "Dough Mixer", "Mixing", "scheduled", "2026-11-11"],
  ["LN-02", "Tunnel Oven", "Baking", "scheduled", "2026-11-04"],
  ["LN-02", "Flow Wrapper", "Packing", "watch", "2026-09-28"],
  ["LN-03", "Bottle Blower", "Moulding", "scheduled", "2026-11-20"],
  ["LN-03", "Aseptic Filler", "Filling", "delayed", "2026-09-15"],
  ["LN-04", "Powder Blender", "Blending", "scheduled", "2026-11-09"],
  ["LN-04", "Pouch Packer", "Packing", "scheduled", "2026-11-27"],
];

export const MACHINES: Machine[] = MACHINE_SEEDS.map(([lineId, name, type, status, lastService], i) => ({
  id: `MC-${String(i + 1).padStart(2, "0")}`,
  code: `${lineId.replace("LN-0", "L")}-M${MACHINE_SEEDS.slice(0, i).filter((m) => m[0] === lineId).length + 1}`,
  name,
  type,
  lineId,
  status,
  ratedUnitsPerHour: Math.round(LINES.find((l) => l.id === lineId)!.ratePerHour * (1.04 + (i % 3) * 0.05)),
  lastService,
  nextService: addDays(lastService, 90),
}));

const MATERIALS: Record<string, [string, number, string][]> = {
  "Edible Oil": [["Refined oil", 0.92, "kg"], ["PET bottle", 1, "pc"], ["Cap and seal", 1, "pc"], ["Front label", 1, "pc"]],
  "Biscuits & Snacks": [["Wheat flour", 0.18, "kg"], ["Sugar", 0.05, "kg"], ["Vegetable fat", 0.04, "kg"], ["Printed film", 1, "pc"]],
  Beverages: [["Treated water", 0.45, "L"], ["Syrup concentrate", 0.04, "L"], ["PET preform", 1, "pc"], ["Shrink label", 1, "pc"]],
  "Home Care": [["Surfactant base", 0.3, "kg"], ["Fragrance", 0.004, "kg"], ["Pouch or bottle", 1, "pc"], ["Carton share", 0.04, "pc"]],
};

/** One deliberate demo shortage. */
const SHORTAGE = { skuId: "SKU-009", material: "Printed film" };

export const BOMS: Bom[] = SKUS.map((sku) => ({
  skuId: sku.id,
  items: MATERIALS[sku.category]!.map(([name, quantityPerUnit, unit], i) => ({
    materialId: `${sku.code}-M${i + 1}`,
    name,
    quantityPerUnit,
    unit,
    available: !(sku.id === SHORTAGE.skuId && name === SHORTAGE.material),
  })),
}));

export type ScheduleFixture = { id: string; date: string; shift: Shift; jobs: ProductionJob[]; blocks: Block[] };

function lineShift(line: ProductionLine, dayIndex: number, shiftIndex: number, scheduleId: string) {
  const random = seeded(9000 + dayIndex * 100 + shiftIndex * 10 + Number(line.id.slice(-1)));
  const today = dayIndex === 0 && shiftIndex === 0;
  const overload = today && line.id === "LN-03";
  const jobCount = random() > 0.45 || today ? 3 : 2;
  const maintenance = overload ? 1.5 : random() > 0.8 ? 1 : 0;
  const changeover = 0.5;
  const free = 8 - maintenance - changeover * (jobCount - 1);
  const utilization = overload ? 1.12 : 0.72 + random() * 0.25;
  const weights = Array.from({ length: jobCount }, () => 0.8 + random() * 0.6);
  const machines = MACHINES.filter((m) => m.lineId === line.id);

  const jobs: ProductionJob[] = [];
  const blocks: Block[] = [];
  let cursor = 0;
  weights.forEach((weight, k) => {
    const hours = (free * utilization * weight) / sum(weights);
    const units = Math.round((hours * line.ratePerHour) / 10) * 10;
    const skuId = line.supportedSkuIds[(dayIndex * 3 + shiftIndex * 3 + k) % line.supportedSkuIds.length]!;
    // Deliberate demo conflict: the second bakery job starts before its changeover ends.
    const early = today && line.id === "LN-02" && k === 1 ? 0.25 : 0;
    const start = cursor - early;
    const end = start + units / line.ratePerHour;
    jobs.push({
      id: `${scheduleId}-${line.code}-J${k + 1}`,
      scheduleId,
      lineId: line.id,
      machineId: machines[k % machines.length]!.id,
      skuId,
      startHour: start,
      endHour: end,
      plannedUnits: units,
      status: today && line.id === "LN-01" && k === 1 ? "delayed" : today && k === 0 ? "in-progress" : "scheduled",
    });
    cursor = end;
    if (k === 0 && maintenance) {
      blocks.push({ id: `${scheduleId}-${line.code}-MT`, lineId: line.id, kind: "maintenance", startHour: cursor, endHour: cursor + maintenance, label: "Planned maintenance" });
      cursor += maintenance;
    }
    if (k < jobCount - 1) {
      blocks.push({ id: `${scheduleId}-${line.code}-CO${k + 1}`, lineId: line.id, kind: "changeover", startHour: cursor, endHour: cursor + changeover, label: "Changeover" });
      cursor += changeover;
    }
  });
  return { jobs, blocks };
}

export const SCHEDULES: ScheduleFixture[] = Array.from({ length: SCHEDULE_DAYS }, (_, dayIndex) =>
  SHIFTS.map((shift, shiftIndex) => {
    const date = addDays(TODAY, dayIndex);
    const id = `SCH-${date.replaceAll("-", "")}-${shift.id}`;
    const parts = LINES.map((line) => lineShift(line, dayIndex, shiftIndex, id));
    return { id, date, shift, jobs: parts.flatMap((p) => p.jobs), blocks: parts.flatMap((p) => p.blocks) };
  }),
).flat();

/** Sample plan-versus-output for the previous 14 days. Illustrative only. */
export const PLAN_HISTORY = Array.from({ length: 14 }, (_, i) => {
  const random = seeded(12000 + i);
  const planned = Math.round(sum(LINES.map((l) => l.ratePerHour)) * PRODUCTION_HOURS_PER_DAY * 0.84);
  return { date: addDays(TODAY, i - 14), planned, produced: Math.round(planned * (0.88 + random() * 0.1)) };
});
