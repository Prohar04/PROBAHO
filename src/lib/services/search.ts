import type { SearchEntry } from "@/components/layout/nav";
import { longDate } from "@/lib/format";
import { getProductionContext, getSchedules } from "./production";
import { REPORTS } from "./reports";

/** Local search over the demo catalogue; also names breadcrumb leaves. */
export async function getSearchIndex(): Promise<SearchEntry[]> {
  const [{ skus, lines, machines }, schedules] = await Promise.all([getProductionContext(), getSchedules()]);
  return [
    ...skus.flatMap((s) => [
      { href: `/inventory/skus/${s.id}`, label: s.name, kind: "SKU inventory", keywords: `${s.code} ${s.category}` },
      { href: `/demand/skus/${s.id}`, label: s.name, kind: "SKU demand", keywords: `${s.code} ${s.category}` },
    ]),
    ...lines.map((l) => ({ href: `/production/lines/${l.id}`, label: l.name, kind: "Line", keywords: `${l.code} ${l.family}` })),
    ...machines.map((m) => ({ href: `/production/machines/${m.id}`, label: m.name, kind: "Machine", keywords: `${m.code} ${m.type}` })),
    ...schedules.map((s) => ({ href: `/production/schedule/${s.id}`, label: `Schedule ${longDate(s.date)} · Shift ${s.shift.id}`, kind: "Schedule", keywords: s.id })),
    ...REPORTS.map((r) => ({ href: `/reports/${r.id}`, label: r.title, kind: "Report", keywords: r.description })),
  ];
}
