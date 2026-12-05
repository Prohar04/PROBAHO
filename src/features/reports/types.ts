import type { ReportSummary } from "@/lib/types";

export type ReportListItem = { summary: ReportSummary; ranges: Record<number, { from: string; to: string }> };
