import { FlaskConical } from "lucide-react";
import { MovementChart } from "@/components/charts/movement-chart";
import { KpiCard, KpiRow } from "@/components/data/kpi-card";
import { SimpleTable } from "@/components/data/simple-table";
import { Page, PageHeader } from "@/components/layout/page-header";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card, Facts } from "@/components/ui/card";
import { THRESHOLDS, TODAY } from "@/lib/config/demo";
import { daysBetween, longDate, num } from "@/lib/format";
import type { InventoryDetail } from "@/lib/types";

export function SkuInventoryView({ data, lineName }: { data: InventoryDetail; lineName: string }) {
  const { position: p, site, batches } = data;
  const sku = p.sku;
  return (
    <Page>
      <PageHeader title={sku.name} description={`${sku.code} · ${sku.category} · ${site.name}`} badge={<><Badge>Demo Data</Badge><StatusBadge status={p.risk} /></>}
        actions={<ButtonLink variant="primary" href={`/scenarios?scope=${sku.id}&demand=10`}><FlaskConical aria-hidden className="size-4" />Create scenario</ButtonLink>} />
      <KpiRow>
        <KpiCard label="On hand" value={num(p.onHand)} unit={sku.unit} context="Physical stock in the sample count" />
        <KpiCard label="Allocated" value={num(p.allocated)} unit={sku.unit} context="Reserved for sample orders" />
        <KpiCard tone="ink" label="Available" value={num(p.available)} unit={sku.unit} context="On hand − allocated" />
        <KpiCard tone="tone-1" label="Days of cover" value={p.daysOfCover.toFixed(1)} unit="days" context="Available ÷ average daily demand" />
      </KpiRow>
      <div className="grid gap-5 @3xl:grid-cols-2">
        <Card title="Why this status">
          <p>{p.reason}</p>
          <p className="mt-2 text-xs text-muted">Thresholds are illustrative demo assumptions, not industry standards.</p>
        </Card>
        <Card title="Coverage formula">
          <Facts items={[["Available units", `${num(p.onHand)} − ${num(p.allocated)} = ${num(p.available)}`], ["Average daily demand (last 30 days)", num(p.averageDailyDemand)], ["Days of cover", `${num(p.available)} ÷ ${num(p.averageDailyDemand)} = ${p.daysOfCover.toFixed(1)}`]]} />
        </Card>
      </div>
      <MovementChart movement={data.movement} unit={sku.unit} />
      <Card title="Batches and expiry" description={`Sample batches. Expiry exposure assumes first-expiry-first-out within ${THRESHOLDS.expiryWindowDays} days: ${num(p.expiryExposureUnits)} ${sku.unit} exposed.`}>
        <SimpleTable table={{
          title: "Batch table",
          columns: ["Batch", "Units", "Expires", "Days to expiry"],
          rows: [...batches].sort((a, b) => a.expiresOn.localeCompare(b.expiresOn)).map((b) => [b.id, b.units, longDate(b.expiresOn), daysBetween(TODAY, b.expiresOn)]),
        }} />
      </Card>
      <Card title="Next steps">
        <div className="flex flex-wrap gap-2">
          <ButtonLink href={`/demand/skus/${sku.id}`}>View demand forecast</ButtonLink>
          <ButtonLink href={`/production/lines/${sku.lineId}`}>View replenishment on {lineName}</ButtonLink>
          <ButtonLink href="/inventory" variant="ghost">Back to inventory</ButtonLink>
        </div>
      </Card>
    </Page>
  );
}
