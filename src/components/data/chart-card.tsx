"use client";

import { useState, type ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { ReportTable } from "@/lib/types";
import { SimpleTable } from "./simple-table";

/** Chart with a caption and a table view of the same numbers. */
export function ChartCard({ title, description, caption, action, table, children, className }: { title: string; description?: string; caption: string; action?: ReactNode; table: ReportTable; children: ReactNode; className?: string }) {
  const [asTable, setAsTable] = useState(false);
  return (
    <Card title={title} description={description} className={className}
      action={<div className="flex flex-wrap items-center gap-2">{action}<Button variant="ghost" size="sm" aria-pressed={asTable} onClick={() => setAsTable(!asTable)}>{asTable ? "Show chart" : "Show table"}</Button></div>}>
      {asTable ? <div className="max-h-72 overflow-y-auto"><SimpleTable table={table} /></div> : children}
      <p className="mt-3 text-xs text-muted">{caption}</p>
    </Card>
  );
}
