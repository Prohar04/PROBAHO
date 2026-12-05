import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

const tones = {
  ink: "bg-ink text-ink-fg border-transparent",
  surface: "bg-surface border-line",
  "tone-1": "bg-tone-1 border-transparent",
  "tone-2": "bg-tone-2 border-transparent",
};

export type Kpi = { label: string; value: string; unit?: string; context: string; trend?: { value: number; label: string }; href?: string; tone?: keyof typeof tones };

export function KpiCard({ label, value, unit, context, trend, href, tone = "surface" }: Kpi) {
  const muted = tone === "ink" ? "text-ink-muted" : "text-secondary";
  const Arrow = !trend || Math.abs(trend.value) < 0.05 ? ArrowRight : trend.value > 0 ? ArrowUpRight : ArrowDownRight;
  const body = (
    <>
      <p className={`text-[13px] font-medium ${muted}`}>{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight break-words tabular-nums sm:text-[30px] sm:leading-tight">
        {value}
        {unit ? <span className={`ml-1.5 text-[13px] font-medium tracking-normal ${muted}`}>{unit}</span> : null}
      </p>
      {trend ? (
        <p className="mt-1 flex flex-wrap items-center gap-1 text-xs font-medium"><Arrow aria-hidden className="size-3.5" />{trend.label}</p>
      ) : null}
      <p className={`mt-1 text-xs ${muted}`}>{context}</p>
    </>
  );
  const box = `block min-w-0 rounded-xl border p-4 ${tones[tone]}`;
  return href ? <Link href={href} className={`${box} transition-transform duration-150 hover:-translate-y-0.5`}>{body}</Link> : <div className={box}>{body}</div>;
}

export function KpiRow({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 @4xl:grid-cols-4">{children}</div>;
}
