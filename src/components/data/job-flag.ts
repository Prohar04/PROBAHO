import type { ProductionContext, ProductionJob, ProductionSchedule } from "@/lib/types";

/** Red only for a real demo conflict; amber for changeover overlap or delay. */
export function jobFlag(job: ProductionJob, schedule: ProductionSchedule, context: ProductionContext) {
  if (context.boms.find((b) => b.skuId === job.skuId)!.items.some((i) => !i.available)) return { tone: "conflict" as const, label: "Material unavailable" };
  if (job.endHour > schedule.shift.hours + 0.01) return { tone: "conflict" as const, label: "Runs past shift end" };
  if (schedule.blocks.some((b) => b.lineId === job.lineId && b.kind === "changeover" && job.startHour > b.startHour && job.startHour < b.endHour - 0.01)) return { tone: "attention" as const, label: "Changeover overlap" };
  if (job.status === "delayed") return { tone: "attention" as const, label: "Delayed" };
  return { tone: "normal" as const, label: job.status === "in-progress" ? "In progress" : "Scheduled" };
}
