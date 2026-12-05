import type { Metadata } from "next";
import { ReportsView } from "@/features/reports/reports-view";
import { getReport, getReports } from "@/lib/services/reports";

export const metadata: Metadata = { title: "Reports & Analytics" };

export default async function Page() {
  const items = await Promise.all((await getReports()).map(async (summary) => {
    const { periods } = (await getReport(summary.id))!;
    return { summary, ranges: Object.fromEntries(Object.entries(periods).map(([p, d]) => [p, { from: d.from, to: d.to }])) };
  }));
  return <ReportsView reports={items} />;
}
