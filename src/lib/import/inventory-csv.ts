import Papa from "papaparse";
import { z } from "zod";

export const LIMITS = { bytes: 2 * 1024 * 1024, rows: 5000 } as const;

export const FIELDS = [
  { key: "sku_code", label: "SKU code", required: true },
  { key: "site", label: "Site", required: true },
  { key: "on_hand", label: "On-hand units", required: true },
  { key: "allocated", label: "Allocated units", required: true },
  { key: "avg_daily_demand", label: "Average daily demand", required: true },
  { key: "expiry_date", label: "Expiry date (YYYY-MM-DD)", required: false },
] as const;

export type FieldKey = (typeof FIELDS)[number]["key"];
export type Mapping = Partial<Record<FieldKey, string>>;
export type ParsedFile = { columns: string[]; rows: Record<string, string>[] };
export type Issue = { row: number; column: string; message: string };
export type Validation = { total: number; valid: number; invalid: number; missing: string[]; issues: Issue[] };

export const SAMPLE_CSV = [
  "sku_code,site,on_hand,allocated,avg_daily_demand,expiry_date",
  "PB-EO-01,SITE-DHK,32000,1800,1450,2027-06-30",
  "PB-BS-03,SITE-CTG,24000,5200,5400,2027-03-15",
  "PB-BV-02,SITE-DHK,41000,900,1100,",
  "PB-HC-02,SITE-DHK,5200,980,940,2027-09-01",
  "PB-XX-99,SITE-DHK,100,400,-5,31/12/2027",
].join("\r\n");

export function fileProblem(file: { name: string; size: number }): string | null {
  if (!file.name.toLowerCase().endsWith(".csv")) return "Only .csv files are accepted in this prototype.";
  if (file.size === 0) return "The file is empty.";
  if (file.size > LIMITS.bytes) return "The file is larger than the 2 MB preview limit.";
  return null;
}

export function parseCsv(text: string): ParsedFile | { error: string } {
  const result = Papa.parse<Record<string, string>>(text.replace(/^﻿/, ""), { header: true, skipEmptyLines: "greedy" });
  const columns = (result.meta.fields ?? []).filter((c) => c.trim() !== "");
  if (!columns.length) return { error: "No header row was found." };
  if (!result.data.length) return { error: "The file has a header row but no data rows." };
  if (result.data.length > LIMITS.rows) return { error: `The preview is limited to ${LIMITS.rows.toLocaleString("en-US")} rows.` };
  return { columns, rows: result.data };
}

export function suggestMapping(columns: string[]): Mapping {
  const normal = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const mapping: Mapping = {};
  for (const field of FIELDS) {
    const found = columns.find((c) => normal(c) === normal(field.key) || normal(c) === normal(field.label));
    if (found) mapping[field.key] = found;
  }
  return mapping;
}

const quantity = z
  .string()
  .trim()
  .min(1, "Value is required")
  .refine((v) => /^\d+(\.\d+)?$/.test(v), "Must be a number of 0 or more");

const isoDate = z
  .string()
  .trim()
  .refine((v) => v === "" || (/^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v)), "Use a real date as YYYY-MM-DD");

export function validateRows(parsed: ParsedFile, mapping: Mapping, knownSkuCodes: string[], knownSites: string[]): Validation {
  const known = new Set(knownSkuCodes);
  const sites = new Set(knownSites);
  const schema: Record<FieldKey, z.ZodType> = {
    sku_code: z.string().trim().min(1, "Value is required").refine((v) => known.has(v), "SKU code is not in the demo catalogue"),
    site: z.string().trim().min(1, "Value is required").refine((v) => sites.has(v), "Site is not in the demo workspace"),
    on_hand: quantity,
    allocated: quantity,
    avg_daily_demand: quantity,
    expiry_date: isoDate,
  };
  const missing = FIELDS.filter((f) => f.required && !mapping[f.key]).map((f) => f.label);
  const issues: Issue[] = [];
  const bad = new Set<number>();
  if (!missing.length) {
    parsed.rows.forEach((row, index) => {
      const line = index + 2; // header is line 1
      const report = (column: string, message: string) => {
        issues.push({ row: line, column, message });
        bad.add(line);
      };
      for (const field of FIELDS) {
        const column = mapping[field.key];
        if (!column) continue;
        const check = schema[field.key].safeParse(row[column] ?? "");
        if (!check.success) report(column, check.error.issues[0]!.message);
      }
      const onHand = Number(row[mapping.on_hand!]);
      const allocated = Number(row[mapping.allocated!]);
      if (allocated > onHand) report(mapping.allocated!, "Allocated cannot exceed on-hand");
    });
  }
  const total = parsed.rows.length;
  const invalid = missing.length ? total : bad.size;
  return { total, valid: total - invalid, invalid, missing, issues };
}
