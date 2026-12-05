"use client";

import { Upload } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { RiskBar } from "@/components/charts/risk-bar";
import { DataTable, type Column } from "@/components/data/data-table";
import { KpiCard, KpiRow } from "@/components/data/kpi-card";
import { Page, PageHeader } from "@/components/layout/page-header";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, Facts } from "@/components/ui/card";
import { SearchInput, Select } from "@/components/ui/fields";
import { Modal } from "@/components/ui/overlay";
import { EmptyState } from "@/components/ui/states";
import { THRESHOLDS } from "@/lib/config/demo";
import { COVER_BANDS, filterInventory, options, RISK_OPTIONS, type InventoryFilter } from "@/lib/filters";
import { days, num, short } from "@/lib/format";
import { RISK_ORDER, sum } from "@/lib/rules";
import type { InventoryPosition, InventorySummary, RiskLevel } from "@/lib/types";

export const EMPTY_INVENTORY: InventoryFilter = { query: "", site: "all", category: "all", risk: "all", type: "all", cover: "all" };

export function InventoryView({ data, initial }: { data: InventorySummary; initial: Partial<InventoryFilter> }) {
  const [filter, setFilter] = useState<InventoryFilter>({ ...EMPTY_INVENTORY, ...initial });
  const [quick, setQuick] = useState<InventoryPosition | null>(null);
  const set = (key: keyof InventoryFilter) => (value: string) => setFilter((f) => ({ ...f, [key]: value }));
  const reset = () => setFilter(EMPTY_INVENTORY);

  const rows = filterInventory(data.positions, filter);
  /** Level counts ignore the level filter so the other segments stay selectable. */
  const forCounts = filterInventory(data.positions, { ...filter, risk: "all" });
  const counts = Object.fromEntries((["healthy", "watch", "at-risk", "critical"] as RiskLevel[]).map((l) => [l, forCounts.filter((p) => p.risk === l).length])) as Record<RiskLevel, number>;
  const scope = rows.length === data.positions.length ? `All ${rows.length} SKUs` : `${rows.length} filtered SKUs`;

  const columns: Column<InventoryPosition>[] = [
    { key: "sku", header: "SKU / Product", sort: (p) => p.sku.name, cell: (p) => <Link href={`/inventory/skus/${p.sku.id}`} className="font-medium hover:underline">{p.sku.name}<span className="block text-xs font-normal text-muted">{p.sku.code}</span><span className="mt-1 block sm:hidden"><StatusBadge status={p.risk} label={`${p.risk.replace("-", " ")} · ${p.daysOfCover.toFixed(1)} d`} /></span></Link> },
    { key: "onHand", header: "On hand", align: "right", sort: (p) => p.onHand, cell: (p) => num(p.onHand) },
    { key: "allocated", header: "Allocated", align: "right", sort: (p) => p.allocated, cell: (p) => num(p.allocated) },
    { key: "available", header: "Available", align: "right", sort: (p) => p.available, cell: (p) => num(p.available) },
    { key: "demand", header: "Avg daily demand", align: "right", sort: (p) => p.averageDailyDemand, cell: (p) => num(p.averageDailyDemand) },
    { key: "cover", header: "Days of cover", align: "right", sort: (p) => p.daysOfCover, cell: (p) => p.daysOfCover.toFixed(1) },
    { key: "expiry", header: "Expiry exposure", align: "right", sort: (p) => p.expiryExposureUnits, cell: (p) => (p.expiryExposureUnits ? num(p.expiryExposureUnits) : "—") },
    { key: "risk", header: "Risk status", sort: (p) => RISK_ORDER[p.risk] * 1000 + p.daysOfCover, cell: (p) => <StatusBadge status={p.risk} /> },
    { key: "action", header: "Action", cell: (p) => <Button size="sm" variant="ghost" onClick={() => setQuick(p)}>Quick view<span className="sr-only"> of {p.sku.name}</span></Button> },
  ];

  return (
    <Page>
      <PageHeader title="Inventory Intelligence" description="Identify stockout, excess-stock and expiry exposure across the SKU portfolio." badge={<Badge>Demo Data</Badge>}
        actions={<ButtonLink href="/data-import"><Upload aria-hidden className="size-4" />Import inventory</ButtonLink>} />
      <KpiRow>
        <KpiCard tone="ink" label="Total inventory" value={short(sum(rows.map((p) => p.onHand)))} unit="units on hand" context={scope} />
        <KpiCard label="Stockout-risk SKUs" value={num(rows.filter((p) => p.riskTypes.includes("stockout")).length)} unit="SKUs" context={`Under ${THRESHOLDS.atRiskCoverDays} days of cover`} />
        <KpiCard tone="tone-1" label="Excess inventory SKUs" value={num(rows.filter((p) => p.riskTypes.includes("excess")).length)} unit="SKUs" context={`Over ${THRESHOLDS.excessCoverDays} days of cover`} />
        <KpiCard tone="tone-2" label="Expiry exposure" value={short(sum(rows.map((p) => p.expiryExposureUnits)))} unit="units" context={`Unlikely to sell before expiry within ${THRESHOLDS.expiryWindowDays} days`} />
      </KpiRow>
      <Card title="Risk summary" description="Select a level to filter the table. Select it again to clear.">
        <RiskBar counts={counts} selected={filter.risk} onSelect={(level) => set("risk")(filter.risk === level ? "all" : level)} />
        <p className="mt-3 text-xs text-muted">Illustrative demo thresholds: Critical under {THRESHOLDS.criticalCoverDays} days of cover; At Risk under {THRESHOLDS.atRiskCoverDays} days or more than {THRESHOLDS.expiryAtRiskShare * 100}% of stock exposed to expiry; Watch under {THRESHOLDS.watchCoverDays} days, any excess or any expiry exposure.</p>
      </Card>
      <Card title="Inventory positions" description={`${rows.length} of ${data.positions.length} SKUs`}>
        <div className="mb-3 grid grid-cols-1 items-end gap-2 min-[480px]:grid-cols-2 @3xl:grid-cols-4 @5xl:grid-cols-[minmax(0,1.4fr)_repeat(5,minmax(0,1fr))_auto]">
          <SearchInput label="Search SKU or product" value={filter.query} onValue={set("query")} />
          <Select hideLabel label="Site" value={filter.site} onValue={set("site")} options={[{ value: "all", label: "All sites" }, ...data.sites.map((s) => ({ value: s.id, label: s.name }))]} />
          <Select hideLabel label="Category" value={filter.category} onValue={set("category")} options={options("All categories", [...new Set(data.positions.map((p) => p.sku.category))])} />
          <Select hideLabel label="Risk level" value={filter.risk} onValue={set("risk")} options={RISK_OPTIONS} />
          <Select hideLabel label="Risk type" value={filter.type} onValue={set("type")} options={[{ value: "all", label: "All risk types" }, { value: "stockout", label: "Stockout" }, { value: "excess", label: "Excess" }, { value: "expiry", label: "Expiry" }]} />
          <Select hideLabel label="Days of cover" value={filter.cover} onValue={set("cover")} options={[{ value: "all", label: "Any days of cover" }, ...COVER_BANDS.map(({ value, label }) => ({ value, label }))]} />
          <Button variant="ghost" onClick={reset} disabled={JSON.stringify(filter) === JSON.stringify(EMPTY_INVENTORY)}>Reset</Button>
        </div>
        <p role="status" className="sr-only">{rows.length} SKUs shown</p>
        <DataTable caption="Inventory table" columns={columns} rows={rows} rowKey={(p) => p.sku.id} initialSort={{ key: "risk", descending: false }} onRowClick={setQuick}
          empty={<EmptyState title="No SKUs match these filters" action={<Button onClick={reset}>Reset filters</Button>}>Try a different search term or filter.</EmptyState>} />
      </Card>
      <Modal open={quick !== null} title={quick?.sku.name ?? ""} placement="right" onClose={() => setQuick(null)}>
        {quick ? (
          <div className="space-y-4">
            <StatusBadge status={quick.risk} />
            <p>{quick.reason}</p>
            <Facts items={[["SKU code", quick.sku.code], ["Site", data.sites.find((s) => s.id === quick.sku.siteId)!.name], ["On hand", num(quick.onHand)], ["Allocated", num(quick.allocated)], ["Available", num(quick.available)], ["Avg daily demand", num(quick.averageDailyDemand)], ["Days of cover", days(quick.daysOfCover)], ["Expiry exposure", `${num(quick.expiryExposureUnits)} units`]]} />
            <div className="flex flex-wrap gap-2">
              <ButtonLink variant="primary" href={`/inventory/skus/${quick.sku.id}`}>Open full detail</ButtonLink>
              <ButtonLink href={`/scenarios?scope=${quick.sku.id}&demand=10`}>Create scenario</ButtonLink>
            </div>
          </div>
        ) : null}
      </Modal>
    </Page>
  );
}
