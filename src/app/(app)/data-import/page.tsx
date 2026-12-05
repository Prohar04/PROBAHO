import type { Metadata } from "next";
import { ImportView } from "@/features/import/import-view";
import { getProductionContext } from "@/lib/services/production";

export const metadata: Metadata = { title: "Data Import" };

export default async function Page() {
  const { skus, sites } = await getProductionContext();
  return <ImportView skuCodes={skus.map((s) => s.code)} siteIds={sites.map((s) => s.id)} />;
}
