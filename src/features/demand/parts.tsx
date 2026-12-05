import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";
import { StatusBadge } from "@/components/ui/badge";
import { THRESHOLDS } from "@/lib/config/demo";
import { forecastSignal } from "@/lib/filters";
import { signedPct } from "@/lib/format";
import type { SkuDemandRow } from "@/lib/types";

export function TrendLabel({ value }: { value: number }) {
  const Icon = value > THRESHOLDS.trendChangePct ? ArrowUpRight : value < -THRESHOLDS.trendChangePct ? ArrowDownRight : ArrowRight;
  return <span className="inline-flex items-center gap-1"><Icon aria-hidden className="size-3.5 text-muted" />{signedPct(value)}</span>;
}

export function SignalBadge({ row }: { row: SkuDemandRow }) {
  const signal = forecastSignal(row);
  return <StatusBadge status={signal === "spike" ? "watch" : signal === "review" ? "info" : "healthy"} label={signal === "spike" ? "Demand spike" : signal === "review" ? "Needs review" : "Steady"} />;
}
