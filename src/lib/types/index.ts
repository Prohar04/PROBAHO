export type DemoMeta = {
  isDemo: true;
  source: "local-demo";
  disclaimer: "Illustrative data for prototype demonstration";
};

export type RiskLevel = "healthy" | "watch" | "at-risk" | "critical";
export type RiskType = "stockout" | "excess" | "expiry";
export type Horizon = 7 | 14 | 30 | 60 | 90;
export type Trend = "rising" | "falling" | "stable";

export type Sku = {
  id: string;
  code: string;
  name: string;
  category: string;
  unit: string;
  packSize: string;
  lineId: string;
  siteId: string;
};

export type Site = { id: string; name: string };

export type DemandPoint = {
  date: string;
  actual?: number;
  forecast?: number;
  lower?: number;
  upper?: number;
};

export type HorizonFigure = { units: number; changePct: number };

export type SkuDemandRow = {
  sku: Sku;
  recentUnits30d: number;
  horizons: Record<Horizon, HorizonFigure>;
  accuracyPct: number;
  biasPct: number;
  trend: Trend;
  spike: boolean;
  risk: RiskLevel;
};

export type DemandSummary = {
  rows: SkuDemandRow[];
  /** Portfolio total per day: actuals up to yesterday, forecast from today. */
  series: DemandPoint[];
  meta: DemoMeta;
};

export type ForecastSummary = {
  row: SkuDemandRow;
  points: DemandPoint[];
  drivers: string[];
  meta: DemoMeta;
};

export type Batch = { id: string; units: number; expiresOn: string };

export type InventoryPosition = {
  sku: Sku;
  onHand: number;
  allocated: number;
  available: number;
  averageDailyDemand: number;
  daysOfCover: number;
  expiryExposureUnits: number;
  risk: RiskLevel;
  riskTypes: RiskType[];
  reason: string;
};

export type InventorySummary = { positions: InventoryPosition[]; sites: Site[]; meta: DemoMeta };

export type InventoryDetail = {
  position: InventoryPosition;
  site: Site;
  batches: Batch[];
  movement: { date: string; closing: number; received: number; sold: number }[];
  meta: DemoMeta;
};

export type ShiftId = "A" | "B";
export type Shift = { id: ShiftId; name: string; startHour: number; hours: number };

export type ProductionLine = {
  id: string;
  code: string;
  name: string;
  siteId: string;
  family: string;
  supportedSkuIds: string[];
  ratePerHour: number;
};

export type Machine = {
  id: string;
  code: string;
  name: string;
  lineId: string;
  type: string;
  status: "scheduled" | "watch" | "delayed";
  ratedUnitsPerHour: number;
  lastService: string;
  nextService: string;
};

export type BomItem = {
  materialId: string;
  name: string;
  quantityPerUnit: number;
  unit: string;
  available: boolean;
};

export type Bom = { skuId: string; items: BomItem[] };

export type JobStatus = "scheduled" | "in-progress" | "delayed" | "completed";

/** Hours are offsets from the start of the shift. */
export type ProductionJob = {
  id: string;
  scheduleId: string;
  lineId: string;
  machineId: string;
  skuId: string;
  startHour: number;
  endHour: number;
  plannedUnits: number;
  status: JobStatus;
};

export type Block = {
  id: string;
  lineId: string;
  kind: "changeover" | "maintenance";
  startHour: number;
  endHour: number;
  label: string;
};

export type ScheduleException = {
  id: string;
  lineId: string;
  kind: "overload" | "changeover" | "material" | "maintenance" | "delay";
  severity: "watch" | "critical" | "info";
  message: string;
};

export type LineLoad = {
  lineId: string;
  plannedUnits: number;
  availableUnits: number;
  utilizationPct: number;
  status: RiskLevel;
};

export type ProductionSchedule = {
  id: string;
  date: string;
  shift: Shift;
  jobs: ProductionJob[];
  blocks: Block[];
  loads: LineLoad[];
  exceptions: ScheduleException[];
  status: "scheduled" | "watch" | "delayed";
  meta: DemoMeta;
};

export type ProductionContext = {
  lines: ProductionLine[];
  machines: Machine[];
  skus: Sku[];
  sites: Site[];
  boms: Bom[];
  shifts: Shift[];
};

export type PriorityItem = {
  id: string;
  severity: RiskLevel;
  subject: string;
  explanation: string;
  href: string;
  scenarioHref: string;
};

export type ActivityEvent = { id: string; at: string; title: string; detail: string };

export type ScenarioInput = {
  name: string;
  /** "all", "family:<category>" or a SKU id */
  scope: string;
  demandChangePct: number;
  capacityChangePct: number;
  downtimeHours: number;
  materialAvailable: boolean;
  horizonDays: Horizon;
};

export type ScenarioLine = {
  lineId: string;
  name: string;
  baselineDemand: number;
  simulatedDemand: number;
  baselineCapacity: number;
  simulatedCapacity: number;
  baselineLoadPct: number;
  /** null when simulated capacity is zero */
  simulatedLoadPct: number | null;
  baselineHoursPerDay: number;
  simulatedHoursPerDay: number | null;
  availableHoursPerDay: number;
  shortfallUnits: number;
};

export type ScenarioSku = {
  skuId: string;
  name: string;
  baselineDemand: number;
  simulatedDemand: number;
  baselineCover: number;
  simulatedCover: number;
  baselineRisk: RiskLevel;
  simulatedRisk: RiskLevel;
};

export type ScenarioResult = {
  input: ScenarioInput;
  baselineDemandUnits: number;
  simulatedDemandUnits: number;
  baselineCapacityUnits: number;
  simulatedCapacityUnits: number;
  baselineDaysOfCover: number;
  simulatedDaysOfCover: number;
  shortfallUnits: number;
  lines: ScenarioLine[];
  skus: ScenarioSku[];
  notes: string[];
  meta: DemoMeta;
};

export type ScenarioContext = {
  lines: ProductionLine[];
  skus: {
    id: string;
    name: string;
    category: string;
    lineId: string;
    available: number;
    averageDailyDemand: number;
    expiryExposureUnits: number;
    forecast: Record<Horizon, number>;
  }[];
};

export type SavedScenario = { id: string; createdAt: string; input: ScenarioInput; sample?: boolean };

export type ReportType = "demand" | "inventory" | "production" | "scenario";

export type ReportSummary = {
  id: string;
  type: ReportType;
  title: string;
  description: string;
  periods: number[];
  sourceHref: string;
};

export type ReportTable = { title: string; columns: string[]; rows: (string | number)[][] };
