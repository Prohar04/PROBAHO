import type { ReactNode } from "react";

export const AXIS = { tick: { fill: "var(--muted)", fontSize: 11 }, tickLine: false, axisLine: false } as const;

export function ChartTooltip({ title, rows }: { title: string; rows: [string, string][] }) {
  return (
    <div className="rounded-md bg-ink px-3 py-2 text-xs text-ink-fg shadow-lg">
      <p className="font-semibold">{title}</p>
      {rows.map(([label, value]) => <p key={label} className="flex justify-between gap-4"><span className="text-ink-muted">{label}</span><span className="font-medium tabular-nums">{value}</span></p>)}
    </div>
  );
}

export function Legend({ items }: { items: { label: string; swatch: ReactNode }[] }) {
  return (
    <ul className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-secondary">
      {items.map((i) => <li key={i.label} className="flex items-center gap-1.5">{i.swatch}{i.label}</li>)}
    </ul>
  );
}

export const lineSwatch = (className: string) => <span aria-hidden className={`inline-block w-4 border-t-2 ${className}`} />;
export const boxSwatch = (className: string) => <span aria-hidden className={`inline-block size-2.5 rounded-[3px] ${className}`} />;
