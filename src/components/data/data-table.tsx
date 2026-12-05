"use client";

import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { useState, type MouseEvent, type ReactNode } from "react";

export type Column<Row> = {
  key: string;
  header: string;
  cell: (row: Row) => ReactNode;
  sort?: (row: Row) => number | string;
  align?: "right";
};

type SortState = { key: string; descending: boolean };

export function DataTable<Row>({ caption, columns, rows, rowKey, initialSort, onRowClick, empty }: {
  caption: string;
  columns: Column<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string;
  initialSort?: SortState;
  /** Mouse convenience only; every row also needs a link or button for keyboard users. */
  onRowClick?: (row: Row) => void;
  empty?: ReactNode;
}) {
  const [sort, setSort] = useState<SortState | undefined>(initialSort);
  const accessor = columns.find((c) => c.key === sort?.key)?.sort;
  const sorted = accessor
    ? [...rows].sort((a, b) => {
        const x = accessor(a);
        const y = accessor(b);
        const order = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y));
        return sort!.descending ? -order : order;
      })
    : rows;

  if (!rows.length && empty) return <>{empty}</>;

  const click = (row: Row) => (e: MouseEvent) => {
    if (!(e.target as HTMLElement).closest("a,button,input,label")) onRowClick?.(row);
  };

  return (
    <div className="relative max-w-full overflow-x-auto" tabIndex={0} role="region" aria-label={caption}>
      <table className="data-table w-full border-collapse text-left text-[13px]">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-line-strong">
            {columns.map((c) => {
              const active = sort?.key === c.key;
              const Icon = !active ? ArrowUpDown : sort.descending ? ArrowDown : ArrowUp;
              return (
                <th key={c.key} scope="col" aria-sort={active ? (sort.descending ? "descending" : "ascending") : undefined}
                  className={`px-3 py-2 text-xs font-semibold whitespace-nowrap text-muted ${c.align ? "text-right" : ""}`}>
                  {c.sort ? (
                    <button type="button" onClick={() => setSort({ key: c.key, descending: active ? !sort.descending : false })}
                      className={`inline-flex items-center gap-1 rounded-sm hover:text-foreground ${active ? "text-foreground" : ""}`}>
                      {c.header}<Icon aria-hidden className="size-3" />
                    </button>
                  ) : c.header}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row) => (
            <tr key={rowKey(row)} onClick={onRowClick ? click(row) : undefined} className={`border-b border-line last:border-0 hover:bg-subtle ${onRowClick ? "cursor-pointer" : ""}`}>
              {columns.map((c) => <td key={c.key} className={`h-[52px] px-3 py-2.5 whitespace-nowrap tabular-nums ${c.align ? "text-right" : ""}`}>{c.cell(row)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
