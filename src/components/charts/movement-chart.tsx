"use client";

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartCard } from "@/components/data/chart-card";
import { num, short, shortDate } from "@/lib/format";
import type { InventoryDetail } from "@/lib/types";
import { AXIS, ChartTooltip } from "./chart-parts";

export function MovementChart({ movement, unit }: { movement: InventoryDetail["movement"]; unit: string }) {
  return (
    <ChartCard title="Stock movement" description={`Closing on-hand ${unit}, last ${movement.length} days`} caption="Demo Data — sample movement; receipts and sales are listed in the table view and tooltip."
      table={{ title: "Daily stock movement", columns: ["Date", "Received", "Sold", "Closing on hand"], rows: movement.map((m) => [m.date, m.received, m.sold, m.closing]) }}>
      <div role="img" aria-label={`Closing stock moved from ${num(movement[0]!.closing)} to ${num(movement.at(-1)!.closing)} ${unit} over ${movement.length} days.`} className="h-60 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 300, height: 240 }}>
          <LineChart data={movement} margin={{ top: 6, right: 8, bottom: 0, left: 0 }} accessibilityLayer={false}>
            <CartesianGrid stroke="var(--line)" vertical={false} />
            <XAxis dataKey="date" {...AXIS} tickFormatter={shortDate} minTickGap={28} />
            <YAxis {...AXIS} width={44} tickFormatter={short} />
            <Tooltip cursor={{ stroke: "var(--line-strong)" }} content={({ active, payload }) => {
              const m = payload?.[0]?.payload as InventoryDetail["movement"][number] | undefined;
              return active && m ? <ChartTooltip title={shortDate(m.date)} rows={[["Closing", num(m.closing)], ["Received", num(m.received)], ["Sold", num(m.sold)]]} /> : null;
            }} />
            <Line dataKey="closing" stroke="var(--chart-secondary)" strokeWidth={2} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
