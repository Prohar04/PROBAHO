import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SkuInventoryView } from "@/features/inventory/sku-inventory-view";
import { getInventoryBySku } from "@/lib/services/inventory";
import { getProductionContext } from "@/lib/services/production";

type Props = { params: Promise<{ skuId: string }> };

export async function generateStaticParams() {
  return (await getProductionContext()).skus.map((s) => ({ skuId: s.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await getInventoryBySku((await params).skuId);
  return { title: data ? `${data.position.sku.name} inventory` : "SKU not found" };
}

export default async function Page({ params }: Props) {
  const data = await getInventoryBySku((await params).skuId);
  if (!data) notFound();
  const { lines } = await getProductionContext();
  return <SkuInventoryView data={data} lineName={lines.find((l) => l.id === data.position.sku.lineId)!.name} />;
}
