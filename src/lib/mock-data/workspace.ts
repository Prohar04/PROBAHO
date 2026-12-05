import type { ActivityEvent } from "@/lib/types";

export const ACTIVITY: ActivityEvent[] = [
  { id: "EV-1", at: "2026-12-04T06:00:00+06:00", title: "Sample forecast refreshed", detail: "90-day demo horizon regenerated for 24 SKUs." },
  { id: "EV-2", at: "2026-12-04T05:40:00+06:00", title: "Shift A plan opened", detail: "Example production schedule for four lines." },
  { id: "EV-3", at: "2026-12-03T17:15:00+06:00", title: "Material flag added", detail: "Printed film marked unavailable for Glucose Biscuit 75 g (demo)." },
  { id: "EV-4", at: "2026-12-03T14:05:00+06:00", title: "Maintenance block noted", detail: "Beverage Bottling Line, 1.5 hours in the next Shift A (demo)." },
  { id: "EV-5", at: "2026-12-02T11:30:00+06:00", title: "Sample stock count loaded", detail: "Two fictional sites, 24 SKU positions." },
];

export const TEAM = [
  { name: "Demo Planner", role: "Production Planner", initials: "DP" },
  { name: "Sample Analyst", role: "Demand Planner", initials: "SA" },
  { name: "Example Manager", role: "Operations Manager", initials: "EM" },
  { name: "Test Admin", role: "Organization Admin", initials: "TA" },
];

export const DEMAND_DRIVERS: Record<string, string[]> = {
  "Edible Oil": ["Weekend household purchasing", "Winter cooking season pattern"],
  "Biscuits & Snacks": ["School-week consumption pattern", "Weekend retail uplift"],
  Beverages: ["Cooler-season softening", "Weekend retail uplift"],
  "Home Care": ["Monthly replenishment cycle", "Weekend retail uplift"],
};
