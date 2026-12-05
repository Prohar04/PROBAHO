import Link from "next/link";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/states";
import { clock } from "@/lib/format";
import type { Block, ProductionLine, ProductionSchedule, ScheduleException } from "@/lib/types";

const KIND: Record<ScheduleException["kind"], string> = { overload: "Capacity overload", changeover: "Changeover conflict", material: "Missing material", maintenance: "Maintenance block", delay: "Delayed job" };

export function ExceptionList({ exceptions }: { exceptions: ScheduleException[] }) {
  if (!exceptions.length) return <EmptyState title="No exceptions">This example schedule has no flagged constraints for the selection.</EmptyState>;
  return (
    <ul className="divide-y divide-line">
      {exceptions.map((e) => (
        <li key={e.id} className="py-2.5 first:pt-0">
          <p className="flex flex-wrap items-center gap-2">
            <StatusBadge status={e.severity === "critical" ? "critical" : e.severity === "watch" ? "watch" : "info"} />
            <Link href={`/production/lines/${e.lineId}`} className="font-semibold hover:underline">{KIND[e.kind]}</Link>
          </p>
          <p className="mt-1 text-[13px] text-secondary">{e.message}</p>
        </li>
      ))}
    </ul>
  );
}

export function ChangeoverList({ blocks, schedule, lines }: { blocks: Block[]; schedule: ProductionSchedule; lines: ProductionLine[] }) {
  if (!blocks.length) return <p className="text-secondary">No changeovers or maintenance blocks for this selection.</p>;
  return (
    <ul className="divide-y divide-line">
      {blocks.map((b) => (
        <li key={b.id} className="flex flex-wrap justify-between gap-x-3 py-2">
          <span>{b.label} · <Link href={`/production/lines/${b.lineId}`} className="hover:underline">{lines.find((l) => l.id === b.lineId)!.name}</Link></span>
          <span className="font-medium tabular-nums">{clock(schedule.shift.startHour, b.startHour)}–{clock(schedule.shift.startHour, b.endHour)}</span>
        </li>
      ))}
    </ul>
  );
}
