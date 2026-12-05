import Link from "next/link";
import { StatusBadge } from "@/components/ui/badge";
import { num, pct } from "@/lib/format";
import type { LineLoad, ProductionLine } from "@/lib/types";

/** Planned output against available capacity. Hatched track = capacity; solid fill = plan. */
export function CapacityBars({ loads, lines }: { loads: LineLoad[]; lines: ProductionLine[] }) {
  const max = Math.max(1, ...loads.flatMap((l) => [l.plannedUnits, l.availableUnits]));
  return (
    <ul className="space-y-4">
      {loads.map((load) => {
        const line = lines.find((l) => l.id === load.lineId)!;
        const over = load.plannedUnits > load.availableUnits;
        return (
          <li key={load.lineId}>
            <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-[13px]">
              <Link href={`/production/lines/${line.id}`} className="font-medium hover:underline">{line.name}</Link>
              <span className="flex items-center gap-2">
                <span className="tabular-nums">{pct(load.utilizationPct, 0)} load</span>
                <StatusBadge status={load.status} label={over ? "Over capacity" : load.status === "watch" ? "Near capacity" : "Within capacity"} />
              </span>
            </div>
            <div aria-hidden className="relative h-3">
              <div className="hatch absolute inset-y-0 left-0 rounded-[4px] bg-subtle" style={{ width: `${(load.availableUnits / max) * 100}%` }} />
              <div className={`absolute inset-y-0 left-0 rounded-r-[4px] ${over ? "bg-danger" : "bg-chart-secondary"}`} style={{ width: `${(load.plannedUnits / max) * 100}%` }} />
              <div className="absolute -inset-y-0.5 w-0.5 bg-foreground" style={{ left: `calc(${(load.availableUnits / max) * 100}% - 1px)` }} />
            </div>
            <p className="mt-1 text-xs text-muted tabular-nums">{num(load.plannedUnits)} planned · {num(load.availableUnits)} available units</p>
          </li>
        );
      })}
    </ul>
  );
}
