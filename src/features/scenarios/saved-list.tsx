"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { SimpleTable } from "@/components/data/simple-table";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { num, pct } from "@/lib/format";
import { simulate } from "@/lib/scenario/simulate";
import type { SavedScenario, ScenarioContext } from "@/lib/types";
import { assumptions, scopeLabel } from "./labels";

const MAX_COMPARE = 3;

export function SavedList({ context, scenarios, onDelete }: { context: ScenarioContext; scenarios: SavedScenario[]; onDelete: (id: string) => void }) {
  const toast = useToast();
  const [picked, setPicked] = useState<string[]>([]);
  const chosen = scenarios.filter((s) => picked.includes(s.id));
  const results = chosen.map((s) => simulate(context, s.input));

  return (
    <Card title="Saved scenarios" description={`Saved on this device. Tick 2–${MAX_COMPARE} to compare.`}>
      <ul className="divide-y divide-line">
        {scenarios.map((s) => {
          const checked = picked.includes(s.id);
          return (
            <li key={s.id} className="flex flex-wrap items-center gap-3 py-2.5">
              <label className="flex min-w-0 flex-1 basis-52 items-center gap-3">
                <input type="checkbox" className="size-4 shrink-0 accent-[var(--primary)]" checked={checked} disabled={!checked && picked.length >= MAX_COMPARE}
                  onChange={() => setPicked(checked ? picked.filter((p) => p !== s.id) : [...picked, s.id])} />
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-2 font-medium">{s.input.name}{s.sample ? <Badge>Sample</Badge> : null}</span>
                  <span className="block text-xs text-muted">{scopeLabel(context, s.input.scope)} · {s.input.horizonDays} days</span>
                </span>
              </label>
              <ButtonLink size="sm" href={`/scenarios/${s.id}`}>Open<span className="sr-only"> {s.input.name}</span></ButtonLink>
              {s.sample ? null : (
                <Button size="icon" variant="destructive" aria-label={`Delete ${s.input.name}`} onClick={() => { setPicked(picked.filter((p) => p !== s.id)); onDelete(s.id); toast("Scenario removed from this device"); }}>
                  <Trash2 aria-hidden className="size-4" />
                </Button>
              )}
            </li>
          );
        })}
      </ul>
      {chosen.length >= 2 ? (
        <div className="mt-4">
          <h3 className="mb-1 font-semibold">Comparison (simulated)</h3>
          <SimpleTable table={{
            title: "Scenario comparison",
            columns: ["Measure", ...chosen.map((s) => s.input.name)],
            rows: [
              ...assumptions(context, chosen[0]!.input).map(([label], i) => [label, ...chosen.map((s) => assumptions(context, s.input)[i]![1])]),
              ["Demand units", ...results.map((r) => num(r.simulatedDemandUnits))],
              ["Capacity units", ...results.map((r) => num(r.simulatedCapacityUnits))],
              ["Days of cover", ...results.map((r) => r.simulatedDaysOfCover.toFixed(1))],
              ["Highest line load", ...results.map((r) => (r.lines.some((l) => l.simulatedLoadPct === null) ? "No capacity" : pct(Math.max(...r.lines.map((l) => l.simulatedLoadPct!)), 0)))],
              ["Shortfall units", ...results.map((r) => num(r.shortfallUnits))],
            ],
          }} />
        </div>
      ) : null}
    </Card>
  );
}
