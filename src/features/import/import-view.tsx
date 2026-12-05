"use client";

import { Boxes, Download, Factory, FileSpreadsheet, ShoppingCart, Upload, Warehouse } from "lucide-react";
import { useId, useRef, useState, type DragEvent } from "react";
import { Page, PageHeader } from "@/components/layout/page-header";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button, buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InlineAlert } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import { download } from "@/lib/export-csv";
import { fileProblem, parseCsv, SAMPLE_CSV, suggestMapping, type Mapping, type ParsedFile } from "@/lib/import/inventory-csv";
import { Preview } from "./preview";

const PLANNED = [
  { name: "ERP", icon: Boxes },
  { name: "POS", icon: ShoppingCart },
  { name: "WMS", icon: Warehouse },
  { name: "Production system", icon: Factory },
];

type Loaded = { name: string; parsed: ParsedFile; mapping: Mapping; n: number };

export function ImportView({ skuCodes, siteIds }: { skuCodes: string[]; siteIds: string[] }) {
  const toast = useToast();
  const inputId = useId();
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<Loaded | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);

  const load = (name: string, text: string) => {
    const parsed = parseCsv(text);
    if ("error" in parsed) {
      setFile(null);
      setError(parsed.error);
      return;
    }
    setError(null);
    setFile((f) => ({ name, parsed, mapping: suggestMapping(parsed.columns), n: (f?.n ?? 0) + 1 }));
  };

  const read = async (picked: File | undefined) => {
    if (!picked) return;
    const problem = fileProblem(picked);
    if (problem) {
      setFile(null);
      setError(problem);
      return;
    }
    setBusy(true);
    try {
      load(picked.name, await picked.text());
    } catch {
      setFile(null);
      setError("The file could not be read. Choose it again.");
    } finally {
      setBusy(false);
    }
  };

  const drop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    void read(e.dataTransfer.files[0]);
  };

  const clear = () => {
    setFile(null);
    setError(null);
    if (input.current) input.current.value = "";
  };

  return (
    <Page>
      <PageHeader title="Data Import" description="See how inventory data would be brought into PROBAHO, without connecting a real system." badge={<Badge>Prototype</Badge>} />
      <InlineAlert><strong>Preview only — no data is sent to an external system.</strong> Files are read in this browser and are not stored.</InlineAlert>
      <section aria-label="Data sources">
        <ul className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 @4xl:grid-cols-5">
          <li className="rounded-xl border-2 border-primary bg-primary-soft p-4">
            <FileSpreadsheet aria-hidden className="size-5" /><p className="mt-2 font-semibold">CSV upload</p><p className="text-xs text-secondary">Active in this prototype</p>
          </li>
          {PLANNED.map(({ name, icon: Icon }) => (
            <li key={name} className="rounded-xl border border-line bg-surface p-4">
              <Icon aria-hidden className="size-5 text-muted" /><p className="mt-2 font-semibold">{name}</p>
              <p className="mt-1"><StatusBadge status="not-connected" /></p><p className="mt-1 text-xs text-muted">Planned integration</p>
            </li>
          ))}
        </ul>
      </section>
      <Card title="1. Choose a file" description=".csv only · up to 2 MB and 5,000 rows"
        action={<div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={() => load("probaho-sample-inventory.csv", SAMPLE_CSV)}>Use sample file</Button>
          <Button size="sm" variant="ghost" onClick={() => { download("probaho-sample-inventory.csv", SAMPLE_CSV); toast("Sample CSV downloaded"); }}><Download aria-hidden className="size-4" />Download sample CSV</Button>
        </div>}>
        <div onDrop={drop} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
          className={`rounded-lg border-2 border-dashed p-6 text-center ${over ? "border-primary bg-primary-soft" : "border-line-strong"}`}>
          <Upload aria-hidden className="mx-auto size-6 text-muted" />
          <p className="mt-2 font-medium">{busy ? "Reading file…" : "Drag a CSV file here"}</p>
          <input ref={input} id={inputId} type="file" accept=".csv,text/csv" className="peer sr-only" onChange={(e) => void read(e.target.files?.[0])} />
          <label htmlFor={inputId} className={buttonClass("primary", "md", "mt-3 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary")}>Choose file</label>
          <p className="mt-2 text-xs text-muted">Expected columns: sku_code, site, on_hand, allocated, avg_daily_demand, expiry_date (optional)</p>
        </div>
        {error ? <div className="mt-3"><InlineAlert tone="danger">{error}</InlineAlert></div> : null}
      </Card>
      {file ? <Preview key={file.n} name={file.name} parsed={file.parsed} suggested={file.mapping} skuCodes={skuCodes} siteIds={siteIds} onClear={clear} /> : null}
    </Page>
  );
}
