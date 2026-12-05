"use client";

import { useState } from "react";
import { SimpleTable } from "@/components/data/simple-table";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/fields";
import { InlineAlert } from "@/components/ui/states";
import { downloadCsv } from "@/lib/export-csv";
import { num } from "@/lib/format";
import { FIELDS, validateRows, type FieldKey, type Mapping, type ParsedFile, type Validation } from "@/lib/import/inventory-csv";

const PREVIEW_ROWS = 8;
const ISSUE_ROWS = 50;

export function Preview({ name, parsed, suggested, skuCodes, siteIds, onClear }: { name: string; parsed: ParsedFile; suggested: Mapping; skuCodes: string[]; siteIds: string[]; onClear: () => void }) {
  const [mapping, setMapping] = useState(suggested);
  const [result, setResult] = useState<Validation | null>(null);

  const map = (field: FieldKey, column: string) => {
    setMapping((m) => ({ ...m, [field]: column || undefined }));
    setResult(null);
  };
  const choices = [{ value: "", label: "Not mapped" }, ...parsed.columns.map((c) => ({ value: c, label: c }))];

  return (
    <>
      <Card title="2. File preview" description={`${name} · ${num(parsed.rows.length)} rows · showing the first ${Math.min(PREVIEW_ROWS, parsed.rows.length)}`} action={<Button size="sm" variant="ghost" onClick={onClear}>Clear file</Button>}>
        <SimpleTable table={{ title: "File preview", columns: parsed.columns, rows: parsed.rows.slice(0, PREVIEW_ROWS).map((r) => parsed.columns.map((c) => r[c] || "—")) }} />
      </Card>
      <Card title="3. Map columns" description="Fields marked * are required.">
        <div className="grid gap-3 @xl:grid-cols-2 @4xl:grid-cols-3">
          {FIELDS.map((f) => <Select key={f.key} label={`${f.label}${f.required ? " *" : ""}`} value={mapping[f.key] ?? ""} options={choices} onValue={(v) => map(f.key, v)} />)}
        </div>
        <Button variant="primary" className="mt-4" onClick={() => setResult(validateRows(parsed, mapping, skuCodes, siteIds))}>Validate preview</Button>
      </Card>
      {result ? (
        <Card title="4. Validation summary" action={result.missing.length ? <StatusBadge status="critical" label="Mapping incomplete" /> : result.invalid ? <StatusBadge status="watch" label="Rows need attention" /> : <StatusBadge status="healthy" label="Sample passes checks" />}>
          <dl className="grid grid-cols-2 gap-3 @xl:grid-cols-4">
            {[["Rows parsed", result.total], ["Valid rows", result.valid], ["Rows with issues", result.invalid], ["Missing required fields", result.missing.length]].map(([label, value]) => (
              <div key={label} className="rounded-lg bg-subtle p-3"><dt className="text-xs text-secondary">{label}</dt><dd className="text-2xl font-semibold tabular-nums" data-testid={String(label)}>{value}</dd></div>
            ))}
          </dl>
          {result.missing.length ? <div className="mt-3"><InlineAlert tone="danger">Map these required fields, then validate again: {result.missing.join(", ")}.</InlineAlert></div> : null}
          {result.issues.length ? (
            <div className="mt-4">
              <h3 className="mb-1 font-semibold">Row issues{result.issues.length > ISSUE_ROWS ? ` (first ${ISSUE_ROWS} of ${result.issues.length})` : ""}</h3>
              <SimpleTable table={{ title: "Row issues", columns: ["File line", "Column", "Problem"], rows: result.issues.slice(0, ISSUE_ROWS).map((i) => [i.row, i.column, i.message]) }} />
              <Button size="sm" className="mt-3" onClick={() => downloadCsv("probaho-demo-import-issues.csv", [{ title: "Row issues", columns: ["File line", "Column", "Problem"], rows: result.issues.map((i) => [i.row, i.column, i.message]) }])}>Download issue list</Button>
            </div>
          ) : null}
          <p className="mt-4 text-xs text-muted">Status: preview complete. Nothing was imported — the demo dataset is unchanged.</p>
        </Card>
      ) : null}
    </>
  );
}
