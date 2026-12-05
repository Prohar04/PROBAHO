import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ScheduleView } from "@/features/production/schedule-view";
import { longDate } from "@/lib/format";
import { getProductionContext, getSchedule, getSchedules } from "@/lib/services/production";

type Props = { params: Promise<{ scheduleId: string }> };

export async function generateStaticParams() {
  return (await getSchedules()).map((s) => ({ scheduleId: s.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await getSchedule((await params).scheduleId);
  return { title: s ? `Schedule ${longDate(s.date)} Shift ${s.shift.id}` : "Schedule not found" };
}

export default async function Page({ params }: Props) {
  const { scheduleId } = await params;
  const [schedule, all, context] = await Promise.all([getSchedule(scheduleId), getSchedules(), getProductionContext()]);
  if (!schedule) notFound();
  const i = all.findIndex((s) => s.id === schedule.id);
  return <ScheduleView key={schedule.id} schedule={schedule} context={context} previous={all[i - 1]?.id} next={all[i + 1]?.id} />;
}
