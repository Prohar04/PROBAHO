import { describe, expect, it } from "vitest";
import { HORIZONS, TODAY } from "@/lib/config/demo";
import { csvCell, toCsv } from "@/lib/export-csv";
import { signedPct } from "@/lib/format";
import { fileProblem, parseCsv, SAMPLE_CSV, suggestMapping, validateRows } from "@/lib/import/inventory-csv";
import { DEMAND } from "@/lib/mock-data/demand";
import { classifyRisk, daysOfCover, expiryExposure, sum } from "@/lib/rules";
import { DEFAULT_INPUT, inputFromQuery, scenarioSchema, simulate } from "@/lib/scenario/simulate";
import { getDemandSummary } from "@/lib/services/demand";
import { getInventoryBySku, getInventorySummary } from "@/lib/services/inventory";
import { getOverviewSummary } from "@/lib/services/overview";
import { currentSchedule, getProductionContext, getSchedules } from "@/lib/services/production";
import { getScenarioContext } from "@/lib/services/scenario";

describe("data consistency", () => {
  it("forecast totals equal the sum of forecast points", async () => {
    const { rows, series } = await getDemandSummary();
    for (const row of rows) {
      for (const h of HORIZONS) {
        expect(row.horizons[h].units).toBe(sum(DEMAND.get(row.sku.id)!.future.slice(0, h).map((p) => p.forecast!)));
      }
    }
    const future = series.filter((p) => p.forecast !== undefined);
    expect(future[0]!.date).toBe(TODAY);
    expect(sum(future.slice(0, 30).map((p) => p.forecast!))).toBe(sum(rows.map((r) => r.horizons[30].units)));
  });

  it("available and days of cover follow the displayed figures", async () => {
    const { positions } = await getInventorySummary();
    for (const p of positions) {
      expect(p.available).toBe(p.onHand - p.allocated);
      expect(p.daysOfCover).toBeCloseTo(p.available / p.averageDailyDemand, 8);
      const detail = (await getInventoryBySku(p.sku.id))!;
      expect(sum(detail.batches.map((b) => b.units))).toBe(p.onHand);
      expect(detail.movement.at(-1)!.closing).toBe(p.onHand);
    }
    expect(new Set(positions.map((p) => p.risk)).size).toBe(4);
  });

  it("overview counts reconcile with the lists", async () => {
    const overview = await getOverviewSummary();
    const { positions } = await getInventorySummary();
    expect(overview.skusAtRisk).toBe(positions.filter((p) => p.risk !== "healthy").length);
  });

  it("jobs reference valid lines, machines and SKUs; only the intended overload exists", async () => {
    const context = await getProductionContext();
    const schedules = await getSchedules();
    for (const s of schedules) {
      for (const j of s.jobs) {
        const line = context.lines.find((l) => l.id === j.lineId)!;
        expect(line.supportedSkuIds).toContain(j.skuId);
        expect(context.machines.find((m) => m.id === j.machineId)!.lineId).toBe(line.id);
        expect(j.endHour).toBeGreaterThan(j.startHour);
      }
    }
    const overloads = schedules.flatMap((s) => s.exceptions.filter((e) => e.kind === "overload"));
    expect(overloads).toHaveLength(1);
    const kinds = new Set(currentSchedule().exceptions.map((e) => e.kind));
    expect([...kinds].sort()).toEqual(["changeover", "delay", "maintenance", "material", "overload"]);
  });
});

describe("rules", () => {
  it("counts only units that cannot sell before expiry", () => {
    expect(expiryExposure([{ id: "a", units: 100, expiresOn: "2026-12-14" }], 6, "2026-12-04")).toBe(40);
    expect(expiryExposure([{ id: "a", units: 100, expiresOn: "2027-12-14" }], 1, "2026-12-04")).toBe(0);
  });
  it("never signs a value that rounds to zero", () => {
    expect(signedPct(-0.04)).toBe("0.0%");
    expect(signedPct(-0.06)).toBe("−0.1%");
  });
  it("classifies cover thresholds", () => {
    expect(classifyRisk(4, 0, 100).level).toBe("critical");
    expect(classifyRisk(8, 0, 100).level).toBe("at-risk");
    expect(classifyRisk(12, 0, 100).level).toBe("watch");
    expect(classifyRisk(30, 0, 100).level).toBe("healthy");
    expect(classifyRisk(90, 0, 100).types).toContain("excess");
  });
});

describe("scenario", () => {
  const none = { ...DEFAULT_INPUT, demandChangePct: 0 };

  it("is deterministic and matches the baseline when nothing changes", async () => {
    const context = await getScenarioContext();
    const a = simulate(context, none);
    expect(simulate(context, none)).toEqual(a);
    expect(a.simulatedDemandUnits).toBe(a.baselineDemandUnits);
    expect(a.simulatedCapacityUnits).toBe(a.baselineCapacityUnits);
  });

  it("applies demand, downtime and material assumptions", async () => {
    const context = await getScenarioContext();
    const up = simulate(context, { ...none, demandChangePct: 20 });
    expect(up.simulatedDemandUnits / up.baselineDemandUnits).toBeCloseTo(1.2, 3);
    const down = simulate(context, { ...none, scope: "family:Beverages", downtimeHours: 48, horizonDays: 7 });
    expect(down.lines).toHaveLength(1);
    expect(down.shortfallUnits).toBeGreaterThan(0);
    expect(down.simulatedDaysOfCover).toBeLessThan(down.baselineDaysOfCover);
    const dry = simulate(context, { ...none, scope: "SKU-009", materialAvailable: false });
    expect(dry.shortfallUnits).toBe(dry.simulatedDemandUnits);
  });

  it("handles zero capacity without dividing by zero", async () => {
    const context = await getScenarioContext();
    const r = simulate(context, { ...none, horizonDays: 7, capacityChangePct: -50, downtimeHours: 72 });
    expect(r.lines.every((l) => l.simulatedCapacity >= 0)).toBe(true);
    expect(Number.isFinite(r.simulatedDaysOfCover)).toBe(true);
  });

  it("enforces bounds", () => {
    expect(scenarioSchema.safeParse({ ...DEFAULT_INPUT, demandChangePct: 51 }).success).toBe(false);
    expect(scenarioSchema.safeParse({ ...DEFAULT_INPUT, downtimeHours: -1 }).success).toBe(false);
    expect(inputFromQuery({ demand: "9999", scope: "nope" }, ["all"])).toMatchObject({ demandChangePct: 50, scope: "all" });
  });
});

describe("csv", () => {
  it("validates the sample file and reports the bad row", async () => {
    const parsed = parseCsv(SAMPLE_CSV);
    if ("error" in parsed) throw new Error(parsed.error);
    const context = await getProductionContext();
    const result = validateRows(parsed, suggestMapping(parsed.columns), context.skus.map((s) => s.code), context.sites.map((s) => s.id));
    expect(result).toMatchObject({ total: 5, valid: 4, invalid: 1, missing: [] });
    expect(result.issues.map((i) => i.column).sort()).toEqual(["allocated", "avg_daily_demand", "expiry_date", "sku_code"]);
  });
  it("reports unmapped required fields and rejects bad files", () => {
    expect(validateRows({ columns: ["x"], rows: [{ x: "1" }] }, {}, [], []).missing).toHaveLength(5);
    expect(fileProblem({ name: "a.xlsx", size: 10 })).toMatch(/csv/);
    expect(parseCsv("a,b\n")).toHaveProperty("error");
  });
  it("handles empty input", () => {
    expect(parseCsv("")).toHaveProperty("error");
    expect(fileProblem({ name: "a.csv", size: 0 })).toMatch(/empty/);
    expect(validateRows({ columns: [], rows: [] }, {}, [], [])).toMatchObject({ total: 0, valid: 0, invalid: 0, issues: [] });
    expect(csvCell("")).toBe(`""`);
    expect(toCsv({ columns: ["a"], rows: [] })).toBe(`"a"`);
    expect(expiryExposure([], 5, "2026-12-04")).toBe(0);
    expect(Number.isFinite(daysOfCover(100, 0))).toBe(true);
  });
  it("neutralises formula prefixes but keeps negative numbers", () => {
    expect(csvCell("=1+1")).toBe(`"'=1+1"`);
    expect(csvCell(-4)).toBe(`"-4"`);
  });
});
