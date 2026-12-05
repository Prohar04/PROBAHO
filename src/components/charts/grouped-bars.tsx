import { num } from "@/lib/format";
import { boxSwatch, Legend } from "./chart-parts";

const FILLS = ["bg-chart-secondary", "bg-chart-primary"];

/** Horizontal bars with every value printed, for one or two series in the same unit. */
export function GroupedBars({ series, data, unit, format = num }: { series: string[]; data: { label: string; values: number[] }[]; unit: string; format?: (n: number) => string }) {
  const max = Math.max(1, ...data.flatMap((d) => d.values));
  return (
    <div>
      {series.length > 1 ? <Legend items={series.map((label, i) => ({ label, swatch: boxSwatch(FILLS[i]!) }))} /> : null}
      <ul className="space-y-3">
        {data.map((d) => (
          <li key={d.label} className="grid grid-cols-1 gap-x-3 gap-y-1 sm:grid-cols-[minmax(0,11rem)_1fr]">
            <span className="min-w-0 truncate text-[13px] font-medium" title={d.label}>{d.label}</span>
            <div className="space-y-0.5">
              {d.values.map((value, i) => (
                <div key={series[i]} className="flex items-center gap-2" title={`${series[i]}: ${format(value)} ${unit}`}>
                  <div className="min-w-0 flex-1"><div className={`h-2.5 rounded-r-[4px] ${FILLS[i]}`} style={{ width: `${(value / max) * 100}%`, minWidth: value > 0 ? 2 : 0 }} /></div>
                  <span className="w-24 shrink-0 text-right text-xs tabular-nums"><span className="sr-only">{series[i]}: </span>{format(value)}</span>
                </div>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-muted">Unit: {unit}</p>
    </div>
  );
}
