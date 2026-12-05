import type { DemoMeta, Horizon, Shift } from "@/lib/types";

/** Fixed demo clock: nothing in the prototype reads the real date. */
export const TODAY = "2026-12-04";
export const GENERATED_AT = "2026-12-04T06:00:00+06:00";
export const TIME_ZONE = "Asia/Dhaka";

export const META: DemoMeta = {
  isDemo: true,
  source: "local-demo",
  disclaimer: "Illustrative data for prototype demonstration",
};

export const HORIZONS: readonly Horizon[] = [7, 14, 30, 60, 90];

/** Illustrative demo thresholds, not industry standards. */
export const THRESHOLDS = {
  criticalCoverDays: 5,
  atRiskCoverDays: 10,
  watchCoverDays: 15,
  excessCoverDays: 60,
  /** Expiry exposure above this share of available stock raises a SKU to At Risk. */
  expiryAtRiskShare: 0.25,
  expiryWindowDays: 90,
  spikeChangePct: 15,
  trendChangePct: 5,
  highUtilizationPct: 95,
} as const;

export const SHIFTS: readonly Shift[] = [
  { id: "A", name: "Shift A (06:00–14:00)", startHour: 6, hours: 8 },
  { id: "B", name: "Shift B (14:00–22:00)", startHour: 14, hours: 8 },
];

export const PRODUCTION_HOURS_PER_DAY = 16;

export const BRAND = {
  name: "PROBAHO",
  bangla: "প্রবাহ",
  tagline: "INTELLIGENCE FROM FACTORY TO SHELF",
  banglaTagline: "উৎপাদন থেকে বাজার—প্রতিটি সিদ্ধান্তে বুদ্ধিমত্তা।",
  workspace: "PROBAHO Demo Workspace",
  organization: "Sample FMCG Organization",
  flow: ["Market", "Demand", "Inventory", "Production", "Factory", "Shelf"],
} as const;
