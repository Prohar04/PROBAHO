"use client";

import { Input, Segmented, Select, Switch, type Option } from "@/components/ui/fields";
import { HORIZONS } from "@/lib/config/demo";
import { BOUNDS } from "@/lib/scenario/simulate";
import type { Horizon, ScenarioInput } from "@/lib/types";

/** Numbers stay as typed text until the scenario is run. */
export type Draft = Omit<ScenarioInput, "demandChangePct" | "capacityChangePct" | "downtimeHours"> & Record<keyof typeof BOUNDS, string>;

export const toDraft = (i: ScenarioInput): Draft => ({ ...i, demandChangePct: String(i.demandChangePct), capacityChangePct: String(i.capacityChangePct), downtimeHours: String(i.downtimeHours) });

const number = (text: string) => (text.trim() === "" ? NaN : Number(text));
export const fromDraft = (d: Draft) => ({ ...d, demandChangePct: number(d.demandChangePct), capacityChangePct: number(d.capacityChangePct), downtimeHours: number(d.downtimeHours) });

export type Errors = Partial<Record<keyof ScenarioInput, string>>;

function Bounded({ field, label, unit, draft, error, onChange }: { field: keyof typeof BOUNDS; label: string; unit: string; draft: Draft; error?: string; onChange: (v: string) => void }) {
  const { min, max } = BOUNDS[field];
  return (
    <div>
      <Input label={`${label} (${unit})`} type="number" inputMode="decimal" min={min} max={max} step={1} value={draft[field]} error={error} hint={`Between ${min} and ${max} ${unit}`} onChange={(e) => onChange(e.target.value)} />
      <input type="range" aria-label={`${label} slider`} min={min} max={max} step={1} value={Number(draft[field]) || 0} onChange={(e) => onChange(e.target.value)} className="mt-1 w-full accent-[var(--primary)]" />
    </div>
  );
}

export function ScenarioFields({ draft, errors, scopes, onChange }: { draft: Draft; errors: Errors; scopes: Option[]; onChange: <K extends keyof Draft>(key: K, value: Draft[K]) => void }) {
  return (
    <div className="space-y-4">
      <Input label="Scenario name" value={draft.name} maxLength={80} error={errors.name} onChange={(e) => onChange("name", e.target.value)} />
      <Select label="SKU or product family" value={draft.scope} options={scopes} onValue={(v) => onChange("scope", v)} />
      <Bounded field="demandChangePct" label="Demand change" unit="%" draft={draft} error={errors.demandChangePct} onChange={(v) => onChange("demandChangePct", v)} />
      <Bounded field="capacityChangePct" label="Available capacity change" unit="%" draft={draft} error={errors.capacityChangePct} onChange={(v) => onChange("capacityChangePct", v)} />
      <fieldset className="space-y-4 rounded-lg border border-line p-3">
        <legend className="px-1 text-[13px] font-semibold">Disruption</legend>
        <Bounded field="downtimeHours" label="Downtime per affected line" unit="hours" draft={draft} error={errors.downtimeHours} onChange={(v) => onChange("downtimeHours", v)} />
        <Switch label="Materials available" hint="Turn off to block production of SKUs in scope" checked={draft.materialAvailable} onChange={(v) => onChange("materialAvailable", v)} />
      </fieldset>
      <div>
        <p className="mb-1 text-[13px] font-medium">Time horizon</p>
        <Segmented label="Time horizon" value={draft.horizonDays} onChange={(v: Horizon) => onChange("horizonDays", v)} options={HORIZONS.map((h) => ({ value: h, label: `${h}d` }))} />
      </div>
    </div>
  );
}
