import { AlertTriangle, CheckCircle2, Clock3, Eye, OctagonAlert, PlugZap, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export type Status = "healthy" | "watch" | "at-risk" | "critical" | "scheduled" | "delayed" | "in-progress" | "completed" | "not-connected" | "info";

const map: Record<Status, [string, string, LucideIcon]> = {
  healthy: ["Healthy", "bg-success-soft text-success", CheckCircle2],
  watch: ["Watch", "bg-warning-soft text-warning", Eye],
  "at-risk": ["At Risk", "bg-warning-soft text-warning", AlertTriangle],
  critical: ["Critical", "bg-danger-soft text-danger", OctagonAlert],
  scheduled: ["Scheduled", "bg-info-soft text-info", Clock3],
  delayed: ["Delayed", "bg-danger-soft text-danger", AlertTriangle],
  "in-progress": ["In progress", "bg-success-soft text-success", Clock3],
  completed: ["Completed", "bg-success-soft text-success", CheckCircle2],
  "not-connected": ["Not connected", "bg-subtle text-secondary", PlugZap],
  info: ["Info", "bg-info-soft text-info", Clock3],
};

export function StatusBadge({ status, label }: { status: Status; label?: string }) {
  const [text, tone, Icon] = map[status];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ${tone}`}>
      <Icon aria-hidden className="size-3" />
      {label ?? text}
    </span>
  );
}

export function Badge({ children }: { children: ReactNode }) {
  return <span className="inline-flex items-center rounded-full border border-line-strong bg-surface px-2 py-0.5 text-[11px] font-semibold tracking-wide text-secondary uppercase">{children}</span>;
}
