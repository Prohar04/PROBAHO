import type { ReportTable } from "@/lib/types";

/** Quotes every cell and neutralises text that a spreadsheet would run as a formula. */
export function csvCell(value: string | number): string {
  let text = String(value);
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export function toCsv(table: Pick<ReportTable, "columns" | "rows">): string {
  return [table.columns, ...table.rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
}

export function downloadCsv(filename: string, tables: ReportTable[]) {
  const body = tables.map((t) => `${csvCell(`${t.title} — DEMO DATA`)}\r\n${toCsv(t)}`).join("\r\n\r\n");
  download(filename, body);
}

export function download(filename: string, body: string) {
  const url = URL.createObjectURL(new Blob(["﻿", body], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
