"use client";

import { FlaskConical } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CapacityBars } from "@/components/charts/capacity-bars";
import { JobTable } from "@/components/data/job-table";
import { SimpleTable } from "@/components/data/simple-table";
import { Page, PageHeader } from "@/components/layout/page-header";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card, Facts } from "@/components/ui/card";
import { Select } from "@/components/ui/fields";
import { PRODUCTION_HOURS_PER_DAY } from "@/lib/config/demo";
import { longDate, num } from "@/lib/format";
import type { ProductionContext, ProductionLine, ProductionSchedule } from "@/lib/types";
import { ExceptionList } from "./parts";

export function LineView({ line, context, current, upcoming }: { line: ProductionLine; context: ProductionContext; current: ProductionSchedule; upcoming: ProductionSchedule[] }) {
  const [skuId, setSku] = useState(line.supportedSkuIds[0]!);
  const machines = context.machines.filter((m) => m.lineId === line.id);
  const bom = context.boms.find((b) => b.skuId === skuId)!;
  return (
    <Page>
      <PageHeader title={line.name} description={`${line.code} · ${line.family} · ${context.sites.find((s) => s.id === line.siteId)!.name}`} badge={<Badge>Example Production Schedule</Badge>}
        actions={<>
          <ButtonLink href={`/production/schedule/${current.id}`}>View today&apos;s schedule</ButtonLink>
          <ButtonLink variant="primary" href={`/scenarios?scope=family:${encodeURIComponent(line.family)}&downtime=8`}><FlaskConical aria-hidden className="size-4" />Simulate downtime</ButtonLink>
        </>} />
      <div className="grid gap-5 @3xl:grid-cols-2">
        <Card title="Capability and shift assumptions">
          <Facts items={[["Line rate (sample)", `${num(line.ratePerHour)} units / hour`], ["Shifts", context.shifts.map((s) => `${s.id} (${s.hours} h)`).join(", ")], ["Scheduled hours per day", `${PRODUCTION_HOURS_PER_DAY} h`], ["Nominal capacity per shift", `${num(line.ratePerHour * 8)} units`]]} />
          <h3 className="mt-4 mb-1 text-[13px] font-semibold">Supported SKUs</h3>
          <ul className="flex flex-wrap gap-1.5">
            {line.supportedSkuIds.map((id) => <li key={id}><Link href={`/inventory/skus/${id}`} className="inline-block rounded-full bg-subtle px-2.5 py-1 text-xs font-medium hover:bg-hover">{context.skus.find((s) => s.id === id)!.name}</Link></li>)}
          </ul>
        </Card>
        <Card title="Known constraints (demo)" description={`${longDate(current.date)}, ${current.shift.name}`}>
          <CapacityBars loads={current.loads.filter((l) => l.lineId === line.id)} lines={context.lines} />
          <div className="mt-4"><ExceptionList exceptions={current.exceptions.filter((e) => e.lineId === line.id)} /></div>
        </Card>
      </div>
      <Card title="Machines assigned">
        <ul className="grid gap-2 @2xl:grid-cols-2 @5xl:grid-cols-3">
          {machines.map((m) => (
            <li key={m.id}>
              <Link href={`/production/machines/${m.id}`} className="flex items-center justify-between gap-2 rounded-lg border border-line p-3 hover:bg-subtle">
                <span className="min-w-0"><span className="block truncate font-medium">{m.name}</span><span className="text-xs text-muted">{m.code} · {m.type}</span></span>
                <StatusBadge status={m.status} />
              </Link>
            </li>
          ))}
        </ul>
      </Card>
      <Card title="Bill of materials (sample)" action={<Select hideLabel label="SKU" value={skuId} onValue={setSku} className="w-full sm:w-64" options={line.supportedSkuIds.map((id) => ({ value: id, label: context.skus.find((s) => s.id === id)!.name }))} />}>
        <SimpleTable table={{ title: "Bill of materials", columns: ["Material", "Quantity per unit", "Availability"], rows: bom.items.map((i) => [i.name, `${i.quantityPerUnit} ${i.unit}`, i.available ? "Available" : "Unavailable (demo flag)"]) }} />
      </Card>
      <Card title="Planned jobs" description="Next four example shifts">
        <JobTable context={context} rows={upcoming.flatMap((s) => s.jobs.filter((j) => j.lineId === line.id).map((job) => ({ job, schedule: s })))} />
      </Card>
    </Page>
  );
}
