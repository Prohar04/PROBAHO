import { META, TODAY } from "@/lib/config/demo";
import { SITES, SKUS } from "@/lib/mock-data/catalog";
import { INVENTORY } from "@/lib/mock-data/inventory";
import { classifyRisk, daysOfCover, expiryExposure, riskReason } from "@/lib/rules";
import type { InventoryDetail, InventoryPosition, InventorySummary, Sku } from "@/lib/types";

export function positionFor(sku: Sku): InventoryPosition {
  const stock = INVENTORY.get(sku.id)!;
  const available = stock.onHand - stock.allocated;
  const cover = daysOfCover(available, stock.averageDailyDemand);
  const expiry = expiryExposure(stock.batches, stock.averageDailyDemand, TODAY);
  const { level, types } = classifyRisk(cover, expiry, available);
  return {
    sku,
    onHand: stock.onHand,
    allocated: stock.allocated,
    available,
    averageDailyDemand: stock.averageDailyDemand,
    daysOfCover: cover,
    expiryExposureUnits: expiry,
    risk: level,
    riskTypes: types,
    reason: riskReason(cover, expiry),
  };
}

export async function getInventorySummary(): Promise<InventorySummary> {
  return { positions: SKUS.map(positionFor), sites: SITES, meta: META };
}

export async function getInventoryBySku(skuId: string): Promise<InventoryDetail | null> {
  const sku = SKUS.find((s) => s.id === skuId);
  if (!sku) return null;
  const stock = INVENTORY.get(sku.id)!;
  return {
    position: positionFor(sku),
    site: SITES.find((s) => s.id === sku.siteId)!,
    batches: stock.batches,
    movement: stock.movement,
    meta: META,
  };
}
