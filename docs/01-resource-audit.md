# PROBAHO — Phase 1: Resource Audit

Audit date: 4 December 2026

## 1. Method and coverage

| Material | How it was inspected |
|---|---|
| Drive folder | Listed through the Drive connector (all pages). Three files, no subfolders, no other materials. |
| Specification ZIP | Extracted. All 10 Markdown files read in full. |
| Design ZIP | Extracted. All six HTML files viewed as rendered snapshots in headless Chrome with network requests blocked. |
| Live reference behaviour | The React bundle inlined in the Dashboard export was run offline to open overlays, tabs, dark mode, 768 px and 390 px layouts. |
| Screen recording | 38.2 s, 2916×1438, no audio. Reviewed at one frame per second, so easing and timing between frames were not measured. |

## 2. Discovered files

**Drive folder**

| File | Size |
|---|---|
| `NEXORA_Frontend_Specification.zip` | 29 KB |
| `Design.zip` | 1.1 MB |
| `Screen Recording 2026-12-04 at 1.52.23 AM.mov` | 131.6 MB |

**Specification ZIP** (`NEXORA_Frontend_Specification/`): `README.md`, `01-PRODUCT-AND-SCOPE.md`, `02-DESIGN-SYSTEM.md`, `03-INFORMATION-ARCHITECTURE.md`, `04-PAGE-SPECIFICATIONS.md`, `05-COMPONENT-SPECIFICATION.md`, `06-DATA-MODEL-AND-API-CONTRACTS.md`, `07-THIRD-PARTY-INTEGRATIONS.md`, `08-FRONTEND-IMPLEMENTATION-GUIDE.md`, `09-QUALITY-AND-ACCEPTANCE.md`

**Design ZIP** (`Design/`, plus six macOS `__MACOSX` metadata files with no design content):

| File | Page | Content |
|---|---|---|
| `Vite + React + TS.html` | Dashboard | Full UI |
| `Vite + React + TS 2.html` | Orders | Full UI |
| `Vite + React + TS 3.html` | Products | Placeholder with skeleton preview |
| `Vite + React + TS 4.html` | Automations | Placeholder with skeleton preview |
| `Vite + React + TS 5.html` | Settings | Full UI |
| `Vite + React + TS 6.html` | Help center | Placeholder with skeleton preview |

The exports reference a `_files/` folder that is not in the ZIP. Rendering did not need it.

## 3. Specification summaries

| Doc | Substance |
|---|---|
| README | Reading order; Corbel is a design language, not content; no invented integrations; all data simulated. |
| 01 Product & scope | Intelligence layer over ERP/POS/WMS, not a replacement. MVP: demand, inventory, production, scenarios, overview, reports, import, settings. Four illustrative personas. Quiet persistent demo-data indicator. |
| 02 Design system | Light and dark tokens with an amber accent; Inter; 4 px spacing; 236 px / 68 px sidebar; 14 px card radius; 1 px borders; no glassmorphism; solid-actual / dashed-forecast charts; 140–240 ms motion. |
| 03 Information architecture | 15 routes with priorities P0–P2; sidebar groups Main and Workspace; global header; filter and cross-link rules. |
| 04 Page specs | Header copy, KPIs, columns, interactions and states for every page; scenario inputs and disclaimers; CSV preview rules; five settings tabs. |
| 05 Components | Component groups and contracts (KpiCard, StatusBadge, DataTable, ChartCard, dialog, toast, empty states, skeletons). |
| 06 Data & API | Core TypeScript types, mock service boundary, future HTTP contract and error shape (reference only). |
| 07 Integrations | None selected. Future categories shown as "Not connected" with disabled actions. Read-only by default. |
| 08 Implementation | App Router file structure, theming, mock data layout, code quality, build order. |
| 09 Acceptance | Per-module checklist, seven viewports (adds 1280 px to your list), WCAG 2.2 AA target, data consistency rules. |

## 4. The six HTML references

- **Dashboard.** Segmented channel tabs, period label, secondary and primary pill actions. Four KPI tiles in graded solid tones (black, white, two greys), each with a mini-visual, delta chip, dashed divider and text link. A black score-gauge panel beside a 12-month bar chart (hatched history, solid current month, dashed-outline forecast, average line, dark tooltip, year toggle). A weekday/time heatmap and a donut with legend.
- **Orders.** Four summary tiles (first one dark), status segmented control with counts, channel chips, right-aligned search, roomy table (about 52 px rows) with avatar initials and dot-plus-text status.
- **Settings.** Segmented tabs (Profile, Store, Notifications, Team). Large cards with title and description. Appearance (theme and colour palette) sits inside Profile. Team has a seat meter, invite row and role selects.
- **Products, Automations, Help center.** Two-column "what this page holds" placeholder: dark feature card with bullets beside a skeleton mock. They describe product cards, a flow builder, and help search, topics, FAQ and status bars.

## 5. Screen recording

| Time (s) | Shown |
|---|---|
| 0 | Dashboard with bar tooltip |
| 1–5 | Transition to Orders, table scroll; top bar stays fixed |
| 6–19 | Products, Customers, Messages, Analytics, Automations placeholders |
| 20–22 | Workspace placeholder (kanban skeleton), opened from the dock |
| 23–25 | Settings: profile and appearance |
| 26–28 | Help center |
| 29–30 | Notifications popover with "Mark all read" |
| 31–33 | Dark theme on and off |
| 34–37 | Idle; macOS capture toolbar at the end |

**Compared with the HTML:** the visual language matches. The recording adds Customers, Messages, Analytics and Workspace, which have no HTML file. It never shows the lower dashboard, other settings tabs, the order drawer or small screens; those came from running the reference. Pages enter with a short fade and stagger.

## 6. Extracted design system (from the reference)

| Aspect | Observed |
|---|---|
| Palette | Monochrome "Mono" by default (canvas `#efefed`, ink `#121212`, surface `#fcfcfb`; dark `#0b0b0b` / `#161616` / `#ededeb`). Pastel, Ocean and Sage alternatives. Green, red and amber only for status. |
| Type | Stack `Urbanist, Avenir Next, Avenir, …`; no font file is embedded in the export. Page title about 35 px / 600. |
| Shape | KPI tiles 22 px radius; pill buttons (40 px, 13.5 px / 600), tabs and nav |
| Surfaces | Soft gradient-mesh canvas, translucent cards, inset hairline rims, long soft shadows, blurred overlay backdrop |
| Navigation | Top pill nav, floating dark icon dock on the left with tooltips; no labelled sidebar |
| Breakpoints | 640, 768, 1024, 1280, 1536; reduced-motion rule present |
| Mobile / tablet | Top brand and avatar; floating bottom dock; "More" sheet; KPI tiles 2-up |

## 7. Important interactions observed

Segmented controls; chart bar tooltips and year toggle; export with a bottom toast; table status/channel filters and search; row click opening a right-side drawer (progress stepper, line items, activity, primary action); settings tabs, switches, role selects; notifications popover; dock tooltips; light/dark and palette switching; mobile "More" sheet. I did not confirm what the avatar button opens.

## 8. Conflicts and proposed resolutions

| # | Conflict | Proposed resolution |
|---|---|---|
| C1 | Reference: top pill nav plus icon dock. Spec and your brief: persistent labelled sidebar (the spec explicitly rejects top tabs). | Labelled sidebar, styled in the Corbel language: dark-pill active state, tooltips when collapsed. |
| C2 | Reference: mesh background, translucent cards, 22 px radius. Spec: solid surfaces, 1 px borders, 14 px radius, no glassmorphism. | Spec geometry and surfaces. Keep Corbel's pill controls, tonal KPI tiles (one dark lead tile), hatched bars, dark tooltips and drawer. No mesh or glass cards. |
| C3 | Reference is monochrome. Spec adds an amber accent. The spec says its hex values are its own, not extracted. | Corbel-style ink tiles and neutrals; amber for primary action, active state and forecast series. No extra palettes. |
| C4 | Reference type is Urbanist/Avenir; spec says Inter. Inter has no Bengali glyphs. | Inter for UI, Noto Sans Bengali for প্রবাহ and the Bangla tagline, both bundled locally. |
| C5 | Spec tokens miss the spec's own AA target for text in light theme: white on `#D97706` 3.19; muted text on canvas 3.62; warning on soft 3.36; success on soft 4.17; info on soft 4.43; danger on soft 4.49. Dark theme pairs tested all pass (5.07 or higher). | Light theme: primary `#B45309` (5.02 with white), muted `#646B74` (5.02), warning `#8A5A12` (5.46), success `#116B49` (5.81), info `#3D6678` (5.50), danger `#B03232` (5.48). `#D97706` stays for chart lines. |
| C6 | Reference has a score gauge, a "live now" counter and forecast as bars. Spec forbids unexplained gauges and fake live counts, and wants a dashed forecast line. | No gauge, no live counter (the Demo Data badge takes that spot). Forecast uses lines; hatched bars are used for capacity. |
| C7 | Spec says NEXORA throughout. | PROBAHO everywhere; workspace "PROBAHO Demo Workspace". |
| C8 | Your brief asks for Machine Details, BOM, shifts, changeovers. Spec has no machine route and no Machine, BOM, Shift or Changeover types. | Add `/production/machines/[machineId]` and those types. |
| C9 | Settings: spec tabs are Profile, Organization, Notifications, Team, Appearance. Brief also names Preferences. | Six tabs: the five plus Preferences. Profile = User Profile; Organization = Organization Profile. |
| C10 | Brief lists seven primary items; spec places Data Import, Settings and Help in a Workspace group. | Six in Main; Data Import, Settings and Help under Workspace. All of your seven are present. |
| C11 | Reference-only pages (Customers, Messages, Analytics, Workspace, Automations, Products) and palettes. | Excluded: not in the spec and outside the product scope. |
| C12 | Brief says there is no repository. The folder is a git repository with an `origin` remote; the remote is private and empty, and there are no commits. | Build here. Commit or push only on your instruction. |
| C13 | Latest TypeScript is 7.0.2, but `eslint-config-next` needs below 6.1; the React and a11y lint plugins stop at ESLint 9. | Pin TypeScript 6.0.3 and ESLint 9; run the ESLint CLI directly. |

## 9. Missing information

- **Aethermind 2026 rulebook and timeline:** not in the folder. I cannot check compliance beyond the restrictions you listed.
- **Logo:** none supplied. A typographic wordmark with a simple mark will be used.
- **UI language:** assumed English, with Bangla for brand name and tagline only.
- **Demo risk thresholds, scenario formulas, CSV columns:** not defined; proposed in the plan.
- **Undefined contract types:** `OverviewSummary`, `DemandSummary`, `InventorySummary`, `ProductionSummary`, `ReportSummary`, `ImportPreview` are referenced but not specified.
- **Deployment target:** not stated; none assumed.
- **Reference licence:** the Dashboard export was saved from a third-party template preview (21st.dev) that advertises a "full template". The plan reproduces the visual language and copies none of its code or assets.
