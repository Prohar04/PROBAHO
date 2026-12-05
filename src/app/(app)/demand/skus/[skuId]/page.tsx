import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SkuDemandView } from "@/features/demand/sku-demand-view";
import { getForecastBySku } from "@/lib/services/demand";
import { getInventoryBySku } from "@/lib/services/inventory";
import { getProductionContext, plannedUnitsFor } from "@/lib/services/production";

type Props = { params: Promise<{ skuId: string }> };

export async function generateStaticParams() {
  return (await getProductionContext()).skus.map((s) => ({ skuId: s.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await getForecastBySku((await params).skuId);
  return { title: data ? `${data.row.sku.name} demand` : "SKU not found" };
}

export default async function Page({ params }: Props) {
  const { skuId } = await params;
  const [data, inventory, context, planned] = await Promise.all([getForecastBySku(skuId), getInventoryBySku(skuId), getProductionContext(), plannedUnitsFor(skuId)]);
  if (!data || !inventory) notFound();
  return <SkuDemandView data={data} position={inventory.position} planned7d={planned} lineName={context.lines.find((l) => l.id === data.row.sku.lineId)!.name} />;
}
