import { Info, SearchX, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
      <SearchX aria-hidden className="size-6 text-muted" />
      <p className="font-semibold">{title}</p>
      {children ? <p className="max-w-md text-[13px] text-secondary">{children}</p> : null}
      {action}
    </div>
  );
}

export function InlineAlert({ tone = "info", children }: { tone?: "info" | "warning" | "danger"; children: ReactNode }) {
  const tones = { info: "bg-info-soft text-info", warning: "bg-warning-soft text-warning", danger: "bg-danger-soft text-danger" };
  const Icon = tone === "info" ? Info : TriangleAlert;
  return (
    <div role={tone === "danger" ? "alert" : "note"} className={`flex gap-2 rounded-lg px-3 py-2 text-[13px] ${tones[tone]}`}>
      <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function PageSkeleton() {
  const block = "rounded-xl bg-subtle motion-safe:animate-pulse";
  return (
    <div role="status" aria-label="Loading demo data" className="space-y-4">
      <div className={`${block} h-14 max-w-md`} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className={`${block} h-28`} />)}</div>
      <div className={`${block} h-72`} />
      <div className={`${block} h-56`} />
    </div>
  );
}
