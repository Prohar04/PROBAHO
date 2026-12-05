# PROBAHO — Phase 2: Design and Architecture Plan

Status: **approved on 4 December 2026** (see section 13). Conflict numbers (C1–C13) refer to `01-resource-audit.md`.

## 1. Information architecture and sidebar

**Main:** Operations Overview · Demand Intelligence · Inventory Intelligence · Production Intelligence · Scenario Simulator · Reports & Analytics
**Workspace:** Data Import · Settings · Help & Documentation
**Footer:** PROBAHO Demo Workspace · Demo Data status · user menu (Demo User / Planner)
**Topbar:** breadcrumbs · local search across SKUs, lines, machines and reports · demo notifications · appearance (Light/Dark/System) · user menu · Demo Data badge. Date range appears only on pages whose data supports it.

Brand: প্রবাহ, PROBAHO and "INTELLIGENCE FROM FACTORY TO SHELF" in the sidebar header and page metadata; the Bangla tagline and the Market → Demand → Inventory → Production → Factory → Shelf flow on Overview and Help.

## 2. Routes

| Route | Page |
|---|---|
| `/` | Redirects to `/overview` |
| `/overview` | Operations Overview |
| `/demand`, `/demand/skus/[skuId]` | Demand Intelligence, SKU demand detail |
| `/inventory`, `/inventory/skus/[skuId]` | Inventory Intelligence, SKU inventory detail |
| `/production` | Production Intelligence |
| `/production/lines/[lineId]` | Line detail |
| `/production/machines/[machineId]` | Machine detail (added, C8) |
| `/production/schedule/[scheduleId]` | Schedule detail |
| `/scenarios`, `/scenarios/[scenarioId]` | Simulator, scenario result |
| `/reports`, `/reports/[reportId]` | Reports, report detail |
| `/data-import` | Data Import |
| `/settings?tab=` | Profile, Organization, Preferences, Notifications, Team, Appearance |
| `/help` | Help Center |

Unknown IDs show a not-found state. Each section has loading and error boundaries.

## 3. Design tokens

Base: the tables in spec 02 (light and dark) as CSS variables mapped into Tailwind's theme. Changes:

- Light-theme contrast fixes from C5; primary hover `#92400E`.
- Tile tones for the KPI row: `ink` (dark lead tile), `surface`, `tone-1`, `tone-2`, with dark-theme values.
- Chart tokens as specified, plus a hatch pattern for capacity bars.
- Radius 8 / 10 / 14 / 16 / pill. Buttons and segmented controls use pill. Spacing base 4 px.
- Motion 140–240 ms, disabled under reduced motion.

## 4. Typography

Inter (variable) for UI; Noto Sans Bengali (variable) for Bangla; both bundled, no runtime font requests. Scale as in spec 02: 30/24/16/14/13/12/11 px. Tabular numerals on quantities and dates.

## 5. Stack and dependencies

| Package | Version | Why |
|---|---|---|
| Next.js (App Router), React | 16.5.0, 19.3.1 | Required |
| TypeScript (strict) | 6.0.3 | C13 |
| Tailwind CSS | 4.3.5 | Required |
| Recharts | 3.11.3 | Charts |
| lucide-react | 1.87.0 | Icons |
| next-themes | 0.4.6 | Light/Dark/System without hydration flash |
| zod | 4.6.7 | Scenario bounds, forms, CSV rows |
| papaparse | 5.7.1 | Safe CSV parsing |
| `@fontsource-variable/inter`, `@fontsource-variable/noto-sans-bengali` | 5.3.0 | Local fonts |
| ESLint 9, eslint-config-next, Vitest, Playwright | latest compatible | Quality checks |

Deliberately not added: React Hook Form (forms here are small), a table library (one typed sortable table is enough), a dialog library (native `<dialog>` gives modal focus handling and Escape). Versions are re-checked at install.

## 6. Folder structure and components

```text
src/
  app/(app)/…            routes; layout holds the shell; shared loading, error and not-found
  app/globals.css        tokens and theme
  components/layout/     app-shell, sidebar, topbar (breadcrumbs, search, notifications, menus), page-header, nav
  components/ui/         button, fields (input, select, search, switch, segmented), card, badge,
                         overlay (modal, drawer, popover), toast, states (empty, alert, skeleton)
  components/data/       kpi-card, data-table, simple-table, chart-card, timeline, job-table, job-flag
  components/charts/     demand-chart, movement-chart, risk-bar, capacity-bars, grouped-bars, chart-parts
  features/<module>/     overview, demand, inventory, production, scenarios, reports, import, settings, help
  lib/types/  lib/mock-data/  lib/services/  lib/scenario/  lib/import/  lib/config/
  lib/{format,rules,filters,export-csv,store,preferences}.ts
tests/unit/              domain rules, scenario maths, CSV
tests/e2e/               routes and widths, not-found, shell, module interactions
```

Server components by default; client components only where there is interaction. Pages call typed services; only services read fixtures.

## 7. Page-by-page plan

| Page | Content | Working behaviour |
|---|---|---|
| Overview | 4 KPI tiles; actual-vs-forecast chart; inventory risk split; line capacity bars; priority actions; sample activity | Range selector, tiles deep-link with filters, "Create scenario" carries the issue |
| Demand | 4 KPIs; forecast chart; sortable SKU table | Horizon 7/14/30/60/90, search, 4 filters, reset, CSV export |
| SKU demand | History and forecast, accuracy and bias, illustrative drivers, inventory and production links, provenance | Horizon, create scenario |
| Inventory | 4 KPIs; Healthy/Watch/At Risk/Critical bar; table | Site, category, risk, cover filters; sort; quick-view drawer; link to import |
| SKU inventory | Stock breakdown, cover formula shown, movement trend, batches and expiry, plain-language risk reason | Links to demand and production |
| Production | 4 KPIs; line cards; Gantt timeline with list alternative; shifts; changeovers; exceptions | Date, shift, site, line, family, status filters; view schedule |
| Line / Machine | Capability, machines, BOM for supported SKUs, shift assumptions, jobs, constraints | Cross-links |
| Schedule detail | Metadata, timeline, sequence, assignments, capacity, changeovers, exceptions | "Open in Scenario Simulator" |
| Scenarios | Bounded inputs (including disruption: downtime, material availability) beside baseline-vs-scenario and schedule comparison; assumptions; persistent disclaimer | Run, reset, save on this device, compare saved |
| Scenario result | Inputs, before/after, impact, affected SKUs and lines | Return to simulator, export CSV |
| Reports | Demand Summary, Inventory Risk, Production Readiness, Scenario Comparison | Type and period filters |
| Report detail | Charts and tables from the same services | Date range, CSV export, link to source module |
| Data Import | Source cards (only CSV active; others Not connected), dropzone, preview, mapping, validation, status | Local parsing only; sample file download |
| Settings | Six tabs | Validated local saves with toast; theme preview; invite disabled with reason |
| Help | Topic search, five topic cards, FAQ, "Prototype environment" panel | Search and accordion; no ticketing |

Every data view covers loading, empty, filtered-empty, error (with retry) and success states.

## 8. Responsive behaviour

| Width | Navigation | Layout |
|---|---|---|
| ≥1025 | Sidebar 236 px, collapsible to 68 px | 12-column dashboards; panels go full width as space narrows |
| 769–1024 | Collapsed 68 px rail by default, expandable | Panels stacked; KPIs 2–4 up |
| 641–768 | Drawer from the topbar | 20–24 px padding; filters wrap |
| ≤640 | Drawer | 16 px padding; KPIs stack or 2-up; tables scroll inside their container; Gantt switches to list; drawers go full screen |

## 9. Mock data

- One fictional manufacturer: about 24 SKUs in 4 categories, 2 sites, 4 lines, about 10 machines, BOMs, 3 shifts.
- Fixed demo "today" of 4 December 2026, Asia/Dhaka. A seeded generator gives 180 days of history and 90 of forecast; no `Math.random` or current time.
- Everything derives from one dataset: available = on-hand − allocated; days of cover = available ÷ average daily demand; forecast totals = sum of points; overview counts = list counts. Units are explicit.
- Illustrative thresholds, in one config file and labelled as demo assumptions: cover under 5 days Critical, under 10 At Risk, under 15 Watch; over 60 days Excess; expiry exposure = batch units unlikely to sell before expiry.
- Scenario function (pure, deterministic):
  - demand = baseline × (1 + demand change)
  - capacity = baseline × (1 + capacity change) − downtime hours × hourly line rate, never below 0; zero for affected jobs when material is unavailable
  - days of cover = available ÷ simulated daily demand
  - load = required production ÷ capacity (shown as "no capacity" when capacity is 0)
  - Bounds: demand −30 to +50 %, capacity −50 to +20 %, downtime 0–72 h, horizon 7/14/30/60/90.
- Saved scenarios and settings use `localStorage`, labelled "saved on this device"; two sample scenarios are preloaded.
- CSV import: `.csv`, up to 2 MB and 5,000 rows; columns `sku_code, site, on_hand, allocated, avg_daily_demand, expiry_date` (last optional). Exports neutralise spreadsheet formula prefixes.
- All simulated views carry "Demo Data", "Simulated Forecast" or "Example Production Schedule" labels. No customer, pilot, performance or deployment claims.

## 10. Testing

| Check | Tool |
|---|---|
| Types, lint, production build | `tsc --noEmit`, ESLint, `next build` |
| Data consistency, scenario maths and bounds, CSV validation and export | Vitest |
| Every route and nav link, not-found states, key flows, forms | Playwright |
| 360, 390, 430, 768, 1024, 1280, 1440 px: no page overflow; screenshots | Playwright |
| Console errors, hydration warnings, no off-origin requests | Playwright |
| Keyboard, focus, contrast, reduced motion | Manual pass plus automated checks |

## 11. Build order

1. Initialise, tokens, fonts, shell, primitives, mock data and services; confirm the build passes.
2. Overview, Demand, Inventory, Production and their detail pages.
3. Scenario Simulator and results.
4. Reports, Data Import, Settings, Help.
5. Quality pass and fixes.

## 12. Decisions needing approval

1. **Look:** spec structure with Corbel styling (C1–C3, C6). Alternative: reproduce Corbel faithfully with top nav, dock, monochrome and glass.
2. **Colour:** darker light-theme tokens (C5). Alternative: keep `#D97706` with dark text on buttons and adjust only the text tokens.
3. **Font:** Inter plus Noto Sans Bengali (C4). Alternative: Urbanist, closer to the reference.
4. **Scope:** add the machine route and Preferences tab, include Help, exclude reference-only pages (C8–C11).
5. **Hackathon:** is building a static frontend with mock data permitted today? Please share the rulebook if it limits more than your brief does.

## 13. Approved decisions

1. Specification page structure and navigation, with Corbel's visual language, card styling, typography hierarchy, spacing and interaction patterns. The sales dashboard is not reproduced literally.
2. Amber identity kept; darker amber on primary buttons and accessible text tokens; consistent light and dark themes.
3. Inter for English, Noto Sans Bengali for Bangla.
4. All specified modules, machine details and Preferences. Help Center included. Unrelated sales pages excluded.
5. Static frontend with deterministic mock data and documentation is permitted. No backend, database, external integration or real AI/ML before the authorized build phase. The existing GitHub repository is the intended one and stays private unless the submission rules require otherwise.

## 14. Implementation notes (changes from the plan above)

- **Charts:** Recharts draws only the demand and stock-movement time series. Capacity, scenario comparison and report bars are plain HTML with direct value labels.
- **Dark theme:** the chart accent is `#d97706` in both themes. The neutral "actual / baseline" series is deliberately grey, so the dataviz palette check reports it as below its chroma floor; line style, legend, labels and table views carry the distinction.
- **Saved scenarios:** only the two sample scenarios are prerendered. Device-saved ones are resolved in the browser. The Scenario Comparison report covers the two samples only.
- **Report periods** differ by report. A report with one period shows no period control.
- **Device storage:** `lib/store.ts` and `lib/preferences.ts` read `localStorage` (prefix `probaho:`) with validation. Organization time zone and unit are saved but not applied to figures.
- **Layout:** sidebar rail and drawer switch at 1025 px and 769 px; the drawer is used at 768 px and below. Below 640 px the inventory table repeats risk status under the SKU name.
- **States:** loading and error views are shared at route level; empty and filtered-empty states are per view.
- **Tool-written files:** `next typegen` adjusts `tsconfig.json`, and `next build` writes `AGENTS.md`. Both are Next.js defaults and are left as they are.
- **Testing:** `npm run check` runs types, lint, unit tests and build; `npm run e2e` needs that build and an installed Google Chrome. Contrast and reduced-motion were checked with a one-off script that is not in the repository.
