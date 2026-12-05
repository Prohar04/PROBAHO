"use client";

import { Play, RotateCcw, Save } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { Page, PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InlineAlert } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import { scenarioSchema, simulate } from "@/lib/scenario/simulate";
import type { SavedScenario, ScenarioContext, ScenarioInput } from "@/lib/types";
import { fromDraft, ScenarioFields, toDraft, type Draft, type Errors } from "./inputs";
import { scopeLabel, scopeValues } from "./labels";
import { ScenarioResults } from "./results";
import { SavedList } from "./saved-list";
import { MAX_SAVED, useSavedScenarios } from "./store";

export function SimulatorView({ context, initial, samples }: { context: ScenarioContext; initial: ScenarioInput; samples: SavedScenario[] }) {
  const toast = useToast();
  const [draft, setDraft] = useState<Draft>(() => toDraft(initial));
  const [applied, setApplied] = useState(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [saved, setSaved] = useSavedScenarios();
  const result = useMemo(() => simulate(context, applied), [context, applied]);
  const dirty = JSON.stringify(draft) !== JSON.stringify(toDraft(applied));
  const scopes = scopeValues(context).map((value) => ({ value, label: scopeLabel(context, value) }));

  const run = (e: FormEvent) => {
    e.preventDefault();
    const check = scenarioSchema.safeParse(fromDraft(draft));
    if (!check.success) {
      setErrors(Object.fromEntries(check.error.issues.map((i) => [i.path[0], i.message])));
      return;
    }
    setErrors({});
    setApplied(check.data);
    setDraft(toDraft(check.data));
    toast("Simulation updated");
  };

  const reset = () => {
    setDraft(toDraft(initial));
    setApplied(initial);
    setErrors({});
  };

  const save = () => {
    if (saved.length >= MAX_SAVED) return toast(`Limit of ${MAX_SAVED} saved scenarios reached; delete one first`);
    const entry = { id: `sc-${Date.now().toString(36)}`, createdAt: new Date().toISOString(), input: applied };
    toast(setSaved([entry, ...saved]) ? "Scenario saved on this device" : "This browser blocked saving");
  };

  return (
    <Page>
      <PageHeader title="Scenario Simulator" description="Explore how planning assumptions could affect demand, inventory and production." badge={<Badge>Simulation only</Badge>} />
      <div className="grid items-start gap-5 @4xl:grid-cols-[minmax(300px,360px)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-5">
          <Card title="Scenario inputs">
            <form onSubmit={run} noValidate className="space-y-4">
              <ScenarioFields draft={draft} errors={errors} scopes={scopes} onChange={(key, value) => setDraft((d) => ({ ...d, [key]: value }))} />
              {Object.keys(errors).length ? <InlineAlert tone="danger">Fix the highlighted inputs to run the simulation.</InlineAlert> : null}
              {dirty ? <p role="status" className="text-[13px] text-warning">Inputs changed. Run the simulation to update the results.</p> : null}
              <div className="flex flex-wrap gap-2">
                <Button type="submit" variant="primary"><Play aria-hidden className="size-4" />Run simulation</Button>
                <Button onClick={reset}><RotateCcw aria-hidden className="size-4" />Reset</Button>
                <Button onClick={save} disabled={dirty}><Save aria-hidden className="size-4" />Save scenario</Button>
              </div>
              <p className="text-xs text-muted">Nothing here changes a real schedule or writes to another system.</p>
            </form>
          </Card>
          <SavedList context={context} scenarios={[...saved, ...samples]} onDelete={(id) => setSaved(saved.filter((s) => s.id !== id))} />
        </div>
        <section aria-label={`Results for ${applied.name}`} className="min-w-0">
          <h2 className="mb-3 text-base font-semibold">Results: {applied.name} <span className="font-normal text-secondary">· {scopeLabel(context, applied.scope)}</span></h2>
          <ScenarioResults result={result} />
        </section>
      </div>
    </Page>
  );
}
