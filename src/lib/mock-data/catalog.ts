// Entirely fictional products, sites and equipment for the demo organization.
import type { Site, Sku } from "@/lib/types";

export const SITES: Site[] = [
  { id: "SITE-DHK", name: "Dhaka Plant Warehouse (sample)" },
  { id: "SITE-CTG", name: "Chattogram Distribution Hub (sample)" },
];

export const FAMILIES = [
  { category: "Edible Oil", lineId: "LN-01", unit: "bottles" },
  { category: "Biscuits & Snacks", lineId: "LN-02", unit: "packs" },
  { category: "Beverages", lineId: "LN-03", unit: "bottles" },
  { category: "Home Care", lineId: "LN-04", unit: "units" },
] as const;

/** [name, pack size, average daily demand, target days of cover, 90-day trend %, spike] */
type Seed = [string, string, number, number, number, boolean?];

const SEEDS: Seed[][] = [
  [
    ["Mustard Oil", "1 L", 1450, 22, 4],
    ["Mustard Oil", "500 ml", 980, 8.2, 12, true],
    ["Soybean Oil", "1 L", 2100, 18, 2],
    ["Soybean Oil", "5 L", 420, 74, -9],
    ["Rice Bran Oil", "1 L", 360, 31, 7],
    ["Sunflower Oil", "1 L", 240, 13.1, 0],
  ],
  [
    ["Milk Biscuit", "240 g", 3200, 12.4, 6],
    ["Cream Cracker", "300 g", 1750, 27, -3],
    ["Glucose Biscuit", "75 g", 5400, 4.1, 18, true],
    ["Chanachur", "150 g", 1900, 19, 1],
    ["Toast Rusk", "350 g", 860, 68, -12],
    ["Potato Crackers", "35 g", 4100, 24, 9],
  ],
  [
    ["Mango Drink", "250 ml", 3900, 9.1, -8],
    ["Mango Drink", "1 L", 1100, 36, -6],
    ["Litchi Drink", "250 ml", 2300, 29, -4],
    ["Lemon Soda", "600 ml", 1650, 82, -16],
    ["Drinking Water", "500 ml", 4800, 17, 3],
    ["Drinking Water", "1.5 L", 1500, 21, 5],
  ],
  [
    ["Laundry Powder", "500 g", 1300, 33, 3],
    ["Laundry Powder", "1 kg", 940, 4.6, 14, true],
    ["Dishwash Liquid", "500 ml", 610, 25, 8],
    ["Bath Soap", "100 g", 2700, 41, -1],
    ["Floor Cleaner", "1 L", 330, 14.2, 11],
    ["Hand Wash", "250 ml", 520, 52, 0],
  ],
];

export const SKU_SEEDS = FAMILIES.flatMap((family, f) =>
  SEEDS[f]!.map(([name, packSize, daily, cover, trendPct, spike], i) => {
    const n = f * 6 + i + 1;
    const sku: Sku = {
      id: `SKU-${String(n).padStart(3, "0")}`,
      code: `PB-${["EO", "BS", "BV", "HC"][f]}-${String(i + 1).padStart(2, "0")}`,
      name: `${name} ${packSize}`,
      category: family.category,
      unit: family.unit,
      packSize,
      lineId: family.lineId,
      siteId: SITES[i % 3 === 2 ? 1 : 0]!.id,
    };
    return { sku, n, daily, cover, trendPct, spike: Boolean(spike) };
  }),
);

export const SKUS: Sku[] = SKU_SEEDS.map((s) => s.sku);
