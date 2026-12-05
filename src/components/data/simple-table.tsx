import type { ReportTable } from "@/lib/types";

/** Read-only table for report output and chart text alternatives. */
export function SimpleTable({ table }: { table: ReportTable }) {
  return (
    <div className="relative max-w-full overflow-x-auto" tabIndex={0} role="region" aria-label={table.title}>
      <table className="data-table w-full text-left text-[13px]">
        <caption className="sr-only">{table.title}</caption>
        <thead>
          <tr className="border-b border-line-strong">
            {table.columns.map((c) => <th key={c} scope="col" className="px-3 py-2 text-xs font-semibold whitespace-nowrap text-muted">{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, i) => (
            <tr key={i} className="border-b border-line last:border-0">
              {row.map((cell, j) => <td key={j} className="px-3 py-2.5 whitespace-nowrap tabular-nums">{typeof cell === "number" ? cell.toLocaleString("en-US") : cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
