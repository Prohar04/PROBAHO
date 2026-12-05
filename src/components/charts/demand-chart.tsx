"use client";

import { Area, CartesianGrid, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartCard } from "@/components/data/chart-card";
import { num, short, shortDate } from "@/lib/format";
import type { DemandPoint } from "@/lib/types";
import { AXIS, boxSwatch, ChartTooltip, Legend, lineSwatch } from "./chart-parts";
import type { ReactNode } from "react";

const sumOf = (points: DemandPoint[], key: "actual" | "forecast") => points.reduce((total, p) => total + (p[key] ?? 0), 0);

export function DemandChart({ title, description, points, action, className }: { title: string; description?: string; points: DemandPoint[]; action?: ReactNode; className?: string }) {
  const data = points.map((p) => ({ ...p, band: p.lower === undefined ? undefined : [p.lower, p.upper!] }));
  const hasBand = data.some((d) => d.band);
  const today = points.find((p) => p.forecast !== undefined)?.date;
  const past = points.filter((p) => p.actual !== undefined);
  const future = points.filter((p) => p.forecast !== undefined);
  const summary = `Line chart of daily units. ${past.length} days of actual demand totalling ${num(sumOf(past, "actual"))} units, then ${future.length} days of simulated forecast totalling ${num(sumOf(future, "forecast"))} units.`;
  return (
    <ChartCard title={title} description={description} action={action} className={className}
      caption="Simulated Forecast — illustrative data for prototype demonstration."
      table={{ title: `${title} — daily units`, columns: ["Date", "Actual units", "Forecast units"], rows: points.map((p) => [p.date, p.actual ?? "—", p.forecast ?? "—"]) }}>
      <Legend items={[
        { label: "Actual", swatch: lineSwatch("border-chart-neutral") },
        { label: "Forecast", swatch: lineSwatch("border-dashed border-chart-primary") },
        ...(hasBand ? [{ label: "Illustrative range", swatch: boxSwatch("bg-primary-soft border border-chart-primary/40") }] : []),
      ]} />
      <div role="img" aria-label={summary} className="h-64 w-full min-w-0 sm:h-72">
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 300, height: 256 }}>
          <ComposedChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: 0 }} accessibilityLayer={false}>
            <CartesianGrid stroke="var(--line)" vertical={false} />
            <XAxis dataKey="date" {...AXIS} tickFormatter={shortDate} minTickGap={28} />
            <YAxis {...AXIS} width={44} tickFormatter={short} />
            <Tooltip cursor={{ stroke: "var(--line-strong)" }} content={({ active, payload }) => {
              const p = payload?.[0]?.payload as DemandPoint | undefined;
              if (!active || !p) return null;
              const rows: [string, string][] = p.actual !== undefined ? [["Actual", `${num(p.actual)} units`]] : [["Forecast", `${num(p.forecast!)} units`]];
              if (p.lower !== undefined) rows.push(["Range", `${num(p.lower)}–${num(p.upper!)}`]);
              return <ChartTooltip title={shortDate(p.date)} rows={rows} />;
            }} />
            {hasBand ? <Area dataKey="band" stroke="none" fill="var(--chart-primary)" fillOpacity={0.14} isAnimationActive={false} activeDot={false} /> : null}
            {today ? <ReferenceLine x={today} stroke="var(--line-strong)" label={{ value: "Today", position: "insideTopLeft", fill: "var(--muted)", fontSize: 11 }} /> : null}
            <Line dataKey="actual" stroke="var(--chart-neutral)" strokeWidth={2} dot={false} isAnimationActive={false} />
            <Line dataKey="forecast" stroke="var(--chart-primary)" strokeWidth={2} strokeDasharray="6 4" dot={false} isAnimationActive={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
