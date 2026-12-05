import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReportView } from "@/features/reports/report-view";
import { getReport, getReports } from "@/lib/services/reports";

type Props = { params: Promise<{ reportId: string }>; searchParams: Promise<{ period?: string }> };

export async function generateStaticParams() {
  return (await getReports()).map((r) => ({ reportId: r.id }));
}

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const id = (await params).reportId;
  return { title: (await getReports()).find((r) => r.id === id)?.title ?? "Report not found" };
}

export default async function Page({ params, searchParams }: Props) {
  const [{ reportId }, { period }] = await Promise.all([params, searchParams]);
  const report = await getReport(reportId);
  if (!report) notFound();
  const initial = report.summary.periods.find((p) => String(p) === period) ?? report.summary.periods.at(-1)!;
  return <ReportView key={`${reportId}-${initial}`} summary={report.summary} periods={report.periods} initial={initial} />;
}
