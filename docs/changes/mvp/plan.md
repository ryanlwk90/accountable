# Build Plan: Accountable MVP

This plan outlines the implementation of the Accountable MVP based on `docs/intent.md`, `docs/spec.md`, `docs/TECH_STACK.md`, and the chosen design **Mockup B: Top nav, editorial** (`docs/mockups/b-top-nav-editorial.html`).

---

## 1. Files that Change

### Configuration & Scripts
- `package.json` — Root npm workspace configuration and scripts (`dev`, `test`, `seed`, `empty`).
- `pyproject.toml` & `uv.lock` — Python dependencies (FastAPI, SQLAlchemy Core, Alembic, Pydantic, pytest, httpx, uvicorn).
- `playwright.config.ts` — Playwright Test configuration for end-to-end tests using Chrome.
- `scripts/dev.mjs` — Dev launcher script (Node 24+ & uv check, concurrent FastAPI + Vite startup).
- `scripts/test.mjs` — Master test runner running backend, frontend, and e2e test suites.
- `scripts/data.mjs` — Database seeding and reset runner (`npm run seed`, `npm run empty`).
- `scripts/setup.mjs` — Shared environment checks and port verification.

### Backend (`backend/accountable/`)
- `main.py` — FastAPI application factory, trusted hosts middleware, router registration, startup migration hook.
- `db.py` — Engine setup, SQLite foreign key enforcement, session lifecycle, connection events.
- `cli.py` — Seed and empty CLI commands.
- `migrations/` — Alembic environment and initial migration scripts.
- `crm/tables.py` — SQLAlchemy Core table schemas (`organizations`, `contacts`, `deals`, `activities`, `stage_changes`).
- `crm/schemas.py` — Pydantic request and response models.
- `crm/rules.py` — Business rules engine: default stage probabilities, close date rules, customer status on won, column position reordering.
- `crm/timeline.py` — Timeline aggregator (merging activities and stage changes, deduplicating, chronological sorting).
- `crm/sample_data.py` — Deterministic sample data generator relative to seed date.
- `crm/routers/meta.py` — `GET /api/meta` for stage definitions, statuses, activity types.
- `crm/routers/organizations.py` — CRUD, detail with relations, delete impact, and timeline.
- `crm/routers/contacts.py` — CRUD, status filter, delete impact, and timeline.
- `crm/routers/deals.py` — CRUD, stage filtering, delete impact, timeline, and `PATCH /api/deals/{id}/move`.
- `crm/routers/activities.py` — CRUD and `POST /api/activities/{id}/done`.
- `crm/routers/dashboard.py` — Aggregated dashboard endpoint (KPI metrics, monthly series, cumulative funnel, follow-ups, recent activity).

### Backend Tests (`backend/tests/`)
- `conftest.py` — Fixtures for isolated test SQLite databases using `ACCOUNTABLE_DB`.
- `test_rules.py` — Stage transitions, probabilities, close dates, customer status updates.
- `test_deletes.py` — Delete rules, blocked org deletes, impact count calculations, cascading unlinks.
- `test_dashboard.py` — Metric aggregations, monthly groupings, cumulative funnel.
- `test_timelines.py` — Chronological timeline generation, stage change entries.
- `test_sample_data.py` — Deterministic seeding validation across date boundaries.

### Frontend (`frontend/`)
- `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html` — Frontend build setup.
- `src/main.tsx`, `src/App.tsx`, `src/styles.css` — App entry, routing, and Tailwind brand theme tokens.
- `src/lib/api.ts` — API client configured with Vite proxy to `/api`.
- `src/lib/format.ts` — Money formatting (`US$12,500`), date-fns formatters, JetBrains Mono styling.
- `src/lib/useToday.ts` — Local date tracker hook updating every minute.
- `src/components/Shell.tsx` — Floating top navigation bar matching Mockup B (wordmark, pill tabs, search, Add deal).
- `src/components/DataTable.tsx` — TanStack Table implementation with sorting, searching, and pagination.
- `src/components/RecordPicker.tsx` — Searchable modal picker for organizations and contacts.
- `src/components/ConfirmDelete.tsx` — Impact-aware delete dialog with exact record counts.
- `src/components/Badge.tsx` — Status tags, stage pills, and Raspberry Late chips.
- `src/crm/queries.ts` — TanStack Query hooks for cache management and optimistic updates.
- `src/crm/Timeline.tsx` — Vertical timeline component with colored event icons.
- `src/crm/forms/OrganizationForm.tsx`, `ContactForm.tsx`, `DealForm.tsx`, `ActivityForm.tsx` — React Hook Form + Zod dialogs.
- `src/crm/board/Board.tsx`, `Column.tsx`, `DealCard.tsx` — dnd-kit kanban board with tinted column surfaces.
- `src/crm/charts/WonComboChart.tsx` — Dual-series 6-month combo chart (bars for deal count, line for revenue).
- `src/crm/charts/SalesFunnel.tsx` — Stepped trapezoid cumulative sales funnel.
- `src/crm/pages/DashboardPage.tsx` — Editorial hero, Expected Revenue spotlight, combo chart, funnel, follow-ups, activity.
- `src/crm/pages/OrganizationsPage.tsx`, `OrganizationDetailPage.tsx`
- `src/crm/pages/ContactsPage.tsx`, `ContactDetailPage.tsx`
- `src/crm/pages/DealsPage.tsx`, `DealDetailPage.tsx`
- `src/crm/pages/PipelinePage.tsx` — Full 6-stage kanban view.

### Frontend Tests (`frontend/src/`)
- `lib/format.test.ts` — Currency and date formatting tests.
- `lib/calculations.test.ts` — Expected revenue and pipeline totals unit tests.
- `crm/forms/validation.test.ts` — Zod schema validation checks.

### End-to-End Tests (`e2e/`)
- `start.spec.ts` — Landing on dashboard with seed data.
- `records.spec.ts` — Tables search, sort, paging, add, edit, delete impacts, and contact status filter.
- `pipeline.spec.ts` — Card drag-and-drop, stage changes, probability adjustments, close dates on Won/Lost, position persistence.
- `activities.spec.ts` — Activity logging, multi-timeline propagation, 1-click mark done.
- `dashboard.spec.ts` — Dashboard figures, combo chart, sales funnel drop-offs.
- `quality.spec.ts` — Zero console errors, layout checks at 1280px+, brand visual verification against Mockup B.

### Documentation & Status
- `docs/STATUS.md` — Updated with progress and instructions for running the app.
- `docs/plan.md` — The committed implementation plan.

---

## 2. Order of Work

### Phase 1: Environment, Workspaces & Tooling
1. Set up the root `package.json` with npm workspaces (`frontend`), scripts (`dev`, `test`, `seed`, `empty`), and tool dependencies.
2. Configure `pyproject.toml` with uv for the backend package and dependencies.
3. Implement `scripts/setup.mjs`, `scripts/dev.mjs`, `scripts/test.mjs`, and `scripts/data.mjs` using Node built-ins.
4. Verify that running scripts checks for Node 24+ and uv and outputs clear guidance when missing.

### Phase 2: Database Layer & Business Rules Engine
1. Configure SQLite connection with SQLAlchemy Core in `backend/accountable/db.py`, ensuring SQLite foreign keys are enabled via `sqlite3.SQLITE_DBCONFIG_ENABLE_FKEY`.
2. Define SQLAlchemy tables in `backend/accountable/crm/tables.py` for `organizations`, `contacts`, `deals`, `activities`, and `stage_changes`.
3. Set up Alembic migrations in `backend/accountable/migrations/` and verify table generation.
4. Implement business rules in `backend/accountable/crm/rules.py`:
   - Stage default probabilities (New: 10, Qualified: 25, Proposal: 50, Negotiation: 75, Won: 100, Lost: 0).
   - Moving to Won or Lost automatically sets close date to today.
   - Moving to Won updates the main contact's status to `customer`.
   - Automatic creation of system `stage_change` records.
   - Column position calculation and mid-point renumbering.
5. Write and execute backend unit tests (`test_rules.py`, `test_deletes.py`).

### Phase 3: Sample Data Seeder & CLI Commands
1. Implement `backend/accountable/crm/sample_data.py` to seed:
   - 15 organizations across multiple industries.
   - 50 contacts across lead, qualified, and customer statuses.
   - 40 deals across all 6 stages (including Won/Lost over past 6 months, and at least 4 late deals).
   - 120 activities with at least 5 overdue and 5 upcoming follow-ups.
   - Relative dates anchored to seeding date.
2. Implement CLI hooks in `cli.py` for `seed` and `empty` commands.
3. Verify `npm run seed` populates clean sample data and `npm run empty` resets safely.

### Phase 4: Backend REST API
1. Implement FastAPI app in `backend/accountable/main.py` with trusted host restrictions (`localhost`, `127.0.0.1`).
2. Build CRUD and detail endpoints for Organizations, Contacts, and Deals.
3. Build delete impact endpoints (`/api/{record}/{id}/delete-impact`) returning linked item counts and blocking organization deletion if deals exist.
4. Implement `PATCH /api/deals/{id}/move` endpoint executing rules in a single transaction.
5. Implement Activity endpoints (`POST`, `PATCH`, `DELETE`, and `POST /activities/{id}/done`).
6. Implement `GET /api/dashboard` calculating headline metrics, 6-month won monthly series, cumulative funnel values, overdue/upcoming follow-ups, and latest 10 activities.
7. Write and run pytest test suite across all API routes (`backend/tests/`).

### Phase 5: Frontend Foundations & App Shell (Mockup B)
1. Initialize Vite + React 19 + TypeScript app in `frontend/`.
2. Install offline font packages (`@fontsource-variable/instrument-sans`, `@fontsource/instrument-serif`, `@fontsource-variable/jetbrains-mono`) and Tailwind CSS.
3. Implement `src/components/Shell.tsx` matching Mockup B: floating top navigation bar, pill tabs, search input, and primary "Add deal" button.
4. Configure TanStack Query client and API wrapper in `src/lib/api.ts`.
5. Build shared components: `DataTable.tsx`, `RecordPicker.tsx`, `ConfirmDelete.tsx`, and `Badge.tsx`.

### Phase 6: Organizations, Contacts & Deals (CRUD & Detail Pages)
1. Build `OrganizationsPage.tsx` and `OrganizationDetailPage.tsx` with contact/deal lists and merged timeline.
2. Build `ContactsPage.tsx` with status filter (All, Lead, Qualified, Customer) and `ContactDetailPage.tsx`.
3. Build `DealsPage.tsx` with Late badges and `DealDetailPage.tsx`.
4. Implement dialog forms (Zod + React Hook Form) with field-level validation and delete confirmation dialogs.

### Phase 7: Pipeline Kanban Board
1. Implement `src/crm/board/Board.tsx`, `Column.tsx`, and `DealCard.tsx` using `@dnd-kit/core`.
2. Apply Mockup B styling: soft pastel column tints (New `#E1F1F7`, Qualified `#FFF3D6`, Proposal `#FDE7DF`, Negotiation `#DDE7EA`, Won `#DAF7EE`, Lost `#E6ECEE`).
3. Wire drag-and-drop stage updates and within-column reordering with optimistic updates.
4. Display column totals, expected revenues, and Raspberry Late badges on overdue cards.
5. Add "+ Add deal" action at the bottom of each column prefilling the stage.

### Phase 8: Dashboard Page (Mockup B Layout)
1. Build `DashboardPage.tsx` matching Mockup B:
   - Editorial hero greeting with *Instrument Serif* and spotlight on Expected Revenue (`US$409,075`).
   - Four KPI cards (Open pipeline, Late deals, Revenue won this month, Deals won this month).
   - Dual-series combo chart (`WonComboChart.tsx`) displaying deal counts and revenue over 6 months.
   - Stepped trapezoid cumulative sales funnel (`SalesFunnel.tsx`).
   - Follow-ups panel with Raspberry overdue badges and 1-click "Mark done" buttons.
   - Chronological vertical timeline (`Timeline.tsx`) with colored event icons.

### Phase 9: End-to-End Testing & Visual Verification
1. Configure Playwright with Google Chrome in `playwright.config.ts`.
2. Write and execute end-to-end tests for all success criteria:
   - `start.spec.ts`, `records.spec.ts`, `pipeline.spec.ts`, `activities.spec.ts`, `dashboard.spec.ts`, `quality.spec.ts`.
3. Verify zero console errors and strict offline operation (no external HTTP calls).
4. Inspect visual alignment against `docs/mockups/b-top-nav-editorial.png`.
5. Update `docs/STATUS.md` with final instructions and test outputs.

---

## 3. Risks & Mitigations

1. **dnd-kit Re-rendering Performance during Drags**
   - *Risk:* Frequent re-renders during drag movements across large columns can lead to stutter or sluggishness.
   - *Mitigation:* Use `@dnd-kit/core` with memoized deal cards and lightweight drop placeholders; avoid `@dnd-kit/sortable` overhead.

2. **Timezone & Date Offset Bugs**
   - *Risk:* Javascript `new Date("YYYY-MM-DD")` defaults to UTC midnight, displaying as the previous calendar day in western timezones.
   - *Mitigation:* Parse plain dates strictly with date-fns `parseISO` and format with local calendar awareness; activities use ISO UTC timestamps.

3. **Database Integrity on Complex Deletes**
   - *Risk:* Deleting an organization or contact might accidentally orphan activities or violate foreign key constraints.
   - *Mitigation:* Enforce foreign keys in SQLite connection events; backend service layer runs delete validations and cascades inside an atomic transaction, backed by automated pytest tests.

4. **Offline Font Dependency**
   - *Risk:* If fonts rely on Google CDN, offline starts will fail or show mismatched fonts.
   - *Mitigation:* Bundle fonts via `@fontsource` npm packages directly in the Vite bundle.

5. **Concurrency Port Conflicts**
   - *Risk:* Backend port 8765 or Vite port 5173 may already be in use on the developer's computer.
   - *Mitigation:* `scripts/dev.mjs` checks port availability beforehand and presents plain-language troubleshooting guidance.

---

## 4. Proof (Test Strategy)

### Backend Unit & Integration Tests (`pytest`)
- `test_rules.py`:
  - Default probabilities assigned when changing stages (New 10%, Qualified 25%, Proposal 50%, Negotiation 75%, Won 100%, Lost 0%).
  - Manual probability overrides preserved when saved together with stage change.
  - Setting close date to today when moved to Won or Lost.
  - Automatic promotion of contact status to `customer` when deal reaches Won.
  - Automatic creation of system `stage_change` activity.
- `test_deletes.py`:
  - Deleting an organization with active deals returns 409 conflict.
  - Deleting an organization without deals clears `organization_id` on its contacts.
  - Deleting a contact deletes contact activities and sets `main_contact_id` to null on associated deals.
  - Deleting a deal deletes all linked activities and stage changes.
  - `delete-impact` accurately reports entity counts.
- `test_dashboard.py`:
  - Exact calculation of open pipeline value and expected revenue (excluding Won and Lost).
  - Monthly aggregation for 6-month won series grouped by close date.
  - Cumulative funnel computation (each stage includes deals at that stage or further along).
- `test_timelines.py`:
  - Combined organization timeline merges contact and deal activities without duplicates, ordered newest first.
- `test_sample_data.py`:
  - Validates exact record counts (~15 orgs, ~50 contacts, ~40 deals, ~120 activities), required late deals, and follow-up distribution.

### Frontend Unit Tests (`Vitest`)
- `lib/format.test.ts`:
  - Formats whole US dollars correctly (`US$12,500`).
  - Correctly parses and formats dates without timezone shift.
- `lib/calculations.test.ts`:
  - Verifies frontend expected revenue and pipeline column sum calculations match backend formulas.
- `crm/forms/validation.test.ts`:
  - Form validation rules for required fields, valid email format, and valid website URL format.

### End-to-End Tests (`Playwright Test`)
- `e2e/start.spec.ts`:
  - Starts app with `npm run dev` and verifies landing on `/` with seed data loaded.
- `e2e/records.spec.ts`:
  - Adds, edits, searches, sorts, and pages through Organizations, Contacts, and Deals tables.
  - Filters contacts by status (Lead, Qualified, Customer).
  - Confirms delete modal displays correct impact counts and enforces deletion restrictions.
- `e2e/pipeline.spec.ts`:
  - Drags card from Proposal to Negotiation: stage updates, expected revenue recalculates optimistically, and position persists after page reload.
  - Drags card to Won: close date updates to today, deal drops out of open pipeline totals, and contact becomes Customer.
  - Late deal displays Raspberry Late badge.
- `e2e/activities.spec.ts`:
  - Logs a call, note, and email on a deal; verifies they appear on deal and contact timelines.
  - Ticks follow-up "Mark done" on dashboard; verifies it disappears from dashboard follow-ups.
- `e2e/dashboard.spec.ts`:
  - Validates all 4 headline KPI figures, combo chart SVG rendering, and cumulative sales funnel bars.
- `e2e/quality.spec.ts`:
  - Listens to browser `console.error` across all pages and fails if any console error occurs.
  - Confirms layout integrity and visual parity with Mockup B at 1280px and 1440px desktop resolutions.
