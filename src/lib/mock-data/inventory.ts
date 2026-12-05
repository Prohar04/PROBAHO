import { TODAY } from "@/lib/config/demo";
import { addDays } from "@/lib/format";
import { sum } from "@/lib/rules";
import type { Batch } from "@/lib/types";
import { SKU_SEEDS } from "./catalog";
import { DEMAND } from "./demand";
import { seeded } from "./random";

export type InventoryFixture = {
  onHand: number;
  allocated: number;
  averageDailyDemand: number;
  batches: Batch[];
  movement: { date: string; closing: number; received: number; sold: number }[];
};

/** SKUs whose oldest batch is deliberately short-dated: [share of stock, days to expiry]. */
const SHORT_DATED: Record<string, [number, number]> = {
  "SKU-004": [0.45, 21],
  "SKU-011": [0.6, 18],
  "SKU-016": [0.4, 25],
  "SKU-022": [0.35, 30],
  "SKU-008": [0.55, 12],
};

function build(seed: (typeof SKU_SEEDS)[number]): InventoryFixture {
  const random = seeded(5000 + seed.n);
  const history = DEMAND.get(seed.sku.id)!.history;
  const recent = history.slice(-30);
  const averageDailyDemand = Math.round(sum(recent.map((d) => d.actual)) / recent.length);
  const available = Math.round(averageDailyDemand * seed.cover);
  const allocated = Math.round(averageDailyDemand * (0.6 + random() * 1.4));
  const onHand = available + allocated;

  const short = SHORT_DATED[seed.sku.id];
  const oldest = Math.round(onHand * (short?.[0] ?? 0.2));
  const middle = Math.round(onHand * 0.35);
  const batches: Batch[] = [
    { id: `${seed.sku.code}-A`, units: oldest, expiresOn: addDays(TODAY, short?.[1] ?? 140) },
    { id: `${seed.sku.code}-B`, units: middle, expiresOn: addDays(TODAY, 190) },
    { id: `${seed.sku.code}-C`, units: onHand - oldest - middle, expiresOn: addDays(TODAY, 300) },
  ];

  // Walk backwards from today's stock; a weekly receipt replaces that week's sales.
  const movement: InventoryFixture["movement"] = [];
  let closing = onHand;
  for (let i = 0; i < 30; i++) {
    const day = history[history.length - 1 - i]!;
    const week = history.slice(history.length - 7 - i, history.length - i);
    const received = i % 7 === 3 ? sum(week.map((d) => d.actual)) : 0;
    movement.unshift({ date: day.date, closing, received, sold: day.actual });
    closing = Math.max(0, closing + day.actual - received);
  }

  return { onHand, allocated, averageDailyDemand, batches, movement };
}

export const INVENTORY: ReadonlyMap<string, InventoryFixture> = new Map(
  SKU_SEEDS.map((seed) => [seed.sku.id, build(seed)]),
);
