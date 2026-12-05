import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LineView } from "@/features/production/line-view";
import { currentSchedule, getProductionContext, getSchedules } from "@/lib/services/production";

type Props = { params: Promise<{ lineId: string }> };
const find = async (id: string) => (await getProductionContext()).lines.find((l) => l.id === id);

export async function generateStaticParams() {
  return (await getProductionContext()).lines.map((l) => ({ lineId: l.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await find((await params).lineId))?.name ?? "Line not found" };
}

export default async function Page({ params }: Props) {
  const line = await find((await params).lineId);
  if (!line) notFound();
  const [context, schedules] = await Promise.all([getProductionContext(), getSchedules()]);
  return <LineView key={line.id} line={line} context={context} current={currentSchedule()} upcoming={schedules.slice(0, 4)} />;
}
