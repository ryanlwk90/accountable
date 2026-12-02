# Architecture, data & operations

## Sample data

- **M1.** A new database is filled with sample data on creation.
- **M2.** Sample dates are worked out from the day of seeding, so a fresh copy always looks current.
- **M3.** Fictional, realistic content: ~24 organizations across at least 6 industries, ~75 contacts across all statuses, ~80 deals across stages (with at least 5 late), and ~300 activities.
- **M4.** Every sample deal has stage history for timelines and funnel.
- **M5.** Emails and websites use the reserved `.example` domain.
- **M6.** Sample Won and Lost columns start newest first.

## Running and keeping data

- **C1.** `npm run dev` is the one documented command. With Node 24+ and uv installed, it starts the app and prints its address.
- **C2.** Running the app requires an internet connection for Supabase. The tests still run without one.
- **C3.** Every change survives a browser refresh and a restart.
- **C4.** `npm run seed` resets to sample data. `npm run empty` clears every record. Both require typing `yes`.
- **C5.** After `npm run empty`, every screen still works and invites the first record.
- **C6.** Both commands are safe to run while the app is running.
- **C7.** Data lives in `data/accountable.db`. Copying that file is the backup.

## Architecture

```
Browser                       http://localhost:5173
  React app  ---- /api ---->  Vite dev server (proxies /api)
                                    |
                              FastAPI on 127.0.0.1:8765
                                    |
                              SQLAlchemy Core + Alembic
                                    |
                              data/accountable.db (SQLite)
```

The browser only ever talks to one address, so the backend needs no cross-origin setup.

```
package.json, package-lock.json   root scripts, npm workspace for frontend/
pyproject.toml, uv.lock           backend/accountable/ as an installable package
playwright.config.ts
shared/                           expected-revenue-cases.json and website-cases.json, read by both unit test suites
scripts/
  setup.mjs                       shared setup, Node built-ins only
  dev.mjs                         npm run dev
  test.mjs                        npm test
  data.mjs                        npm run seed and npm run empty
  test-plan.mjs                   worker allocation for tests
  test-servers.mjs                per-worker server launcher
  test-report.mjs                 test summary reporter
backend/accountable/
  main.py                         FastAPI app, trusted hosts, JSON-only check, startup, routers
  db.py                           engine, metadata, foreign keys, write lock, migrations on start
  cli.py                          seed and empty commands
  migrations/                     Alembic migrations
  crm/
    tables.py                     SQLAlchemy Core tables
    schemas.py                    Pydantic models
    rules.py                      stage-change rules, probabilities, expected revenue
    timeline.py                   merged timelines and last-activity queries
    sample_data.py                deterministic sample records
    routers/                      meta, organizations, contacts, deals, activities, dashboard
backend/tests/
frontend/src/
  main.tsx, App.tsx, styles.css
  lib/                            fetch client, formatting, useToday, validation
  components/                     Shell, DataTable, RecordPicker, ConfirmDelete, LoadFailed, Chip
  crm/
    queries.ts, deals.ts, Timeline.tsx
    forms/                        organization, contact, deal and activity forms
    board/                        Board, Column, DealCard
    charts/                       RevenueChart, DealsWonChart, SalesFunnel, PipelineBand
    pages/                        Dashboard, Organizations, Contacts, Deals, Pipeline
e2e/
data/                             SQLite database folder
```

### Layout rules

- **`crm/` holds everything specific to the sales CRM, on both sides.**
- **The top level holds only what every area needs.** `crm/` can import `db.py`, but `db.py` never imports `crm/`.
- **One database setup.** All tables share one `metadata` and migration history. No raw SQL.
- **A router file holds its routes and queries.**
- **`components/` and `lib/` hold only what any area could use.**
- **Only `lib/api.ts` talks to the backend.**
- **No extra layers.** No unnecessary repository or service classes.

## Libraries

| Job | Library |
|---|---|
| UI, build | React 19, Vite 8 |
| Pages | React Router 8 |
| Server data | TanStack Query 5 |
| Tables | TanStack Table 9 |
| Charts | Recharts 3 |
| Drag and drop | `@dnd-kit/core` 6 |
| Dialogs | Radix UI |
| Searchable pickers | `cmdk` with Radix Popover |
| Styling | Tailwind CSS 4, with brand theme tokens |
| Forms | React Hook Form 7, Zod 4, `@hookform/resolvers` |
| Dates | date-fns |
| Messages | Sonner 2 |
| Icons | `components/Icon.tsx` and lucide-react |
| Fonts | `@fontsource-variable/instrument-sans`, `@fontsource/instrument-serif`, `@fontsource-variable/jetbrains-mono` |
| Process runner | concurrently |
| Backend | FastAPI, Uvicorn, SQLAlchemy Core, Alembic, Pydantic |
| Test tools | Vitest, Testing Library, jsdom, pytest, httpx, Playwright Test |

## Data model

Every table has `id` and `created_at`, and all but `stage_changes` have `updated_at`, `created_by`, and `updated_by`.

- **organizations**: `name` (required), `website`, `industry`, `notes`.
- **contacts**: `name` (required), `email`, `phone`, `job_title`, `organization_id` (foreign key, nullable), `status` (`lead`, `qualified`, `customer`).
- **deals**: `name` (required), `organization_id` (foreign key, nullable), `main_contact_id` (foreign key, nullable), `stage` (one of six), `value` (integer >= 0), `probability` (0..100), `close_date` (date), `position` (integer).
- **activities**: `type` (`note`, `call`, `email`), `contact_id` (foreign key, nullable), `deal_id` (foreign key, nullable), `description` (required), `occurred_at` (datetime UTC), `follow_up_date` (date, nullable), `follow_up_done` (boolean). Check constraint: exactly one of `contact_id` or `deal_id` is set.
- **stage_changes**: `deal_id` (foreign key), `from_stage`, `to_stage`, `changed_at` (datetime UTC).

A global write lock in `db.py` coordinates concurrent write operations across threads.

## API

All routes under `/api` require a valid Supabase Auth token and respond with JSON.

| Method and path | Purpose |
|---|---|
| `GET /search?q=` | Search organizations, contacts and deals by name |
| `GET /meta` | Stages, usual probabilities, statuses, activity types |
| `GET, POST /organizations` | List all, create |
| `GET, PATCH, DELETE /organizations/{id}` | Detail with relations, update, delete |
| `GET /organizations/{id}/delete-impact` | Impact counts for delete dialog |
| `GET /organizations/{id}/timeline?limit&offset` | Deduplicated merged timeline |
| `/contacts`, `/contacts/{id}` and so on | Same pattern |
| `/deals`, `/deals/{id}` and so on | Same pattern; list accepts `?stage=` |
| `POST /deals/{id}/move` | Move card `{stage, before_deal_id}` |
| `POST /activities` | Log activity |
| `PATCH, DELETE /activities/{id}` | Edit, delete |
| `POST /activities/{id}/done` | Mark follow-up done |
| `GET /dashboard` | Complete dashboard payload |

## Commands and first run

| Command | What it does |
|---|---|
| `npm run dev` | Checks environment, starts backend and frontend, prints URL |
| `npm test` | Runs type check, pytest, Vitest, Playwright e2e, and speed tests |
| `npm run seed` | Resets to sample data after typing `yes` |
| `npm run empty` | Clears all records after typing `yes` |

## Deployment & configuration

- Settings live in `.env` as `DATABASE_URL`, `SUPABASE_URL`, and `SUPABASE_PUBLISHABLE_KEY`.
- Production data lives in Postgres on Supabase through SQLAlchemy Core. Tests keep their own SQLite databases.
- The app deploys to Render's free plan as one web service (`render.yaml`, with Supabase settings entered in Render): FastAPI serves the built frontend and `/api`, runs Alembic migrations on start, and answers at its `.onrender.com` address.

## Security

- In development, backend and Vite listen on `127.0.0.1` only.
- `TrustedHostMiddleware` allows `localhost`, `127.0.0.1`, and the configured Render host.
- Every `/api` route verifies the Supabase Auth token and derives the user from it.
- Zero raw SQL strings; all inputs validated via Pydantic and Zod.

## Testing

`npm test` executes all suites in order, failing on any failure:
1. TypeScript type check (`tsc --noEmit -p frontend`)
2. Backend pytest unit tests (764 tests)
3. Frontend Vitest unit tests (385 tests)
4. Playwright e2e browser tests (212 tests)
5. Playwright speed benchmark tests (7 tests)
