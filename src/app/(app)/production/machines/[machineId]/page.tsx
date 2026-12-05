import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MachineView } from "@/features/production/machine-view";
import { getProductionContext, getSchedules } from "@/lib/services/production";

type Props = { params: Promise<{ machineId: string }> };
const find = async (id: string) => (await getProductionContext()).machines.find((m) => m.id === id);

export async function generateStaticParams() {
  return (await getProductionContext()).machines.map((m) => ({ machineId: m.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await find((await params).machineId))?.name ?? "Machine not found" };
}

export default async function Page({ params }: Props) {
  const machine = await find((await params).machineId);
  if (!machine) notFound();
  const [context, schedules] = await Promise.all([getProductionContext(), getSchedules()]);
  return <MachineView machine={machine} context={context} schedules={schedules} />;
}
