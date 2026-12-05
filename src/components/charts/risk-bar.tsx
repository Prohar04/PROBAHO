import { StatusBadge } from "@/components/ui/badge";
import type { RiskLevel } from "@/lib/types";

const LEVELS: [RiskLevel, string][] = [["healthy", "bg-success"], ["watch", "bg-chart-primary"], ["at-risk", "bg-warning"], ["critical", "bg-danger"]];

/** Segmented bar of SKU counts per level; each legend entry can act as a filter. */
export function RiskBar({ counts, selected, onSelect }: { counts: Record<RiskLevel, number>; selected?: string; onSelect?: (level: RiskLevel) => void }) {
  const total = LEVELS.reduce((n, [l]) => n + counts[l], 0);
  return (
    <div>
      <div role="img" aria-label={LEVELS.map(([l]) => `${l.replace("-", " ")}: ${counts[l]} SKUs`).join(", ")} className="flex h-3 gap-0.5 overflow-hidden rounded-full bg-subtle">
        {total ? LEVELS.map(([l, tone]) => (counts[l] ? <span key={l} className={tone} style={{ flexGrow: counts[l] }} /> : null)) : null}
      </div>
      <ul className="mt-3 flex flex-wrap gap-2">
        {LEVELS.map(([level]) => {
          const body = <><StatusBadge status={level} /><span className="font-semibold tabular-nums">{counts[level]}</span></>;
          const box = "flex items-center gap-2 rounded-full border py-1 pr-3 pl-1.5";
          return (
            <li key={level}>
              {onSelect ? (
                <button type="button" aria-pressed={selected === level} onClick={() => onSelect(level)} className={`${box} hover:bg-hover ${selected === level ? "border-foreground" : "border-line"}`}>{body}</button>
              ) : <span className={`${box} border-line`}>{body}</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
