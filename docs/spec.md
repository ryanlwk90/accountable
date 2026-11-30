# Spec: Accountable

This file describes Accountable as it is today: the problem it solves, what it does (Part 1) and how it's built (Part 2). A change edits this file on its branch, so that once the change is merged, this file describes the product with that change in it. Each change's own intent and plan are in `docs/changes/<branch name>/`. Originally specified as Spec: the Accountable MVP.

The look is set by [Visual design](#visual-design) and the [design reference](#design-reference), `docs/mockups/b-top-nav-editorial.html`. The stack is in `docs/TECH_STACK.md`.

## Problem

A small business keeps track of its customers and sales in spreadsheets, inboxes and people's heads. Nobody can see at a glance which companies we deal with, who our contacts are, what's in the sales pipeline, what happened last with a customer or what needs doing next.

## What Accountable is

Accountable is a business management system: a sales CRM that will grow into a full Business OS, including ERP. Today it's a complete sales CRM for one person, running on their own computer: a private Salesforce that does the everyday CRM essentials really well. It should feel sharp, modern and professional, and be a pleasure to use.

**Who uses it:** one salesperson, using Accountable on their own computer every day with their own real data. They start from the sample data to look around, then clear it and type in their own records. The rest of the sales team joins later. No other systems are involved yet.

**Five sections:**

| Section | What it's for |
|---|---|
| Dashboard | The landing page: how sales are going at a glance, and what needs doing next |
| Organizations | The companies we do business with, each with its contacts, its deals and a combined timeline |
| Contacts | The people we deal with, including leads and customers, each with a timeline |
| Deals | The potential sales, each with its stage, value, close date and timeline |
| Pipeline | The deals as cards on a board, one column per stage, moved by dragging |

**Four kinds of record:**

- **Organization:** a company we do business with. It has many contacts and many deals.
- **Contact:** a person we deal with, at an organization, with a status of lead, qualified or customer.
- **Deal:** a potential sale, with an organization and a main contact, moving through six stages.
- **Activity:** a note, call or email that happened, or needs to happen, with a contact or a deal, with an optional follow-up date.

**Not in Accountable yet:**

- Sign-in, user accounts, several people sharing the same data, or a record of who did what
- Reaching Accountable from anywhere but the computer it runs on
- A layout for phones
- AI features
- Email, calendar or phone integrations
- Currencies other than US dollars
- Reports beyond the dashboard
- Tags or custom fields
- Changing the pipeline stages
- Importing, exporting or backing up data
- Undo

---

# Part 1: Requirements

## Terms

| Term | Meaning |
|---|---|
| Today | The date on the computer running the app |
| Open deal | Stage is New, Qualified, Proposal or Negotiation |
| Closed deal | Stage is Won or Lost |
| Late deal | An open deal whose close date is before today. A deal due today isn't late. |
| Expected revenue | Value times probability, rounded to the nearest dollar for each deal, then added up. Halves round up, on both the backend and the frontend, using whole-number arithmetic. Open deals only. |
| Month won | The calendar month of a Won deal's close date |
| Overdue follow-up | Not done, with a follow-up date before today |
| Upcoming follow-up | Not done, with a follow-up date of today or later |
| Blank link | A deal's organization or main contact, or a contact's organization, cleared by a delete. Shown as "None". |

## App shell

- **N1.** A top bar on every screen links to the five sections: Dashboard, Organizations, Contacts, Deals and Pipeline, and includes a light/dark mode icon toggle beside today's date. The app opens on the Dashboard.
- **N2.** Every section and record has its own address, so refresh, back and forward all work.
- **N3.** The app opens in light mode by default, supports switching to dark mode from any screen (including charts, dialogs and messages), and remembers the choice in browser `localStorage` across reloads without following the device's dark mode setting. It's designed for 1280px wide and up; there's no phone layout.
- **N4.** Opening a record that no longer exists shows "This deal no longer exists" (or the matching word) with a link back to its section. So does an address that couldn't be a record, such as `/deals/abc`. An unknown address shows "This page no longer exists" with a link to the Dashboard, and keeps the top bar.
- **N5.** If the backend can't be reached, the app says so and says to check that Accountable is still running. It never shows a blank screen.
- **N6.** If a screen's data can't be read for any other reason, the screen says so and offers Try again. What's already showing stays, and a failed read never shows figures or an empty list as if they were real.

## Tables

- **T1.** Organizations, Contacts and Deals each have a search box, sortable column headings, an Add button, and Edit and Delete on every row. Clicking a row opens the record.
- **T2.** Search updates as you type, ignores case, and matches any text column.
- **T3.** Clicking a heading sorts ascending, then descending. Blank values sort last either way.
- **T4.** Search, sort and page stay in the address, so coming back from a record returns to the same view.
- **T5.** Tables show 50 rows a page. Search and sort cover every row, not just the current page.
- **T6.** Contacts has a status filter (All, Lead, Qualified, Customer) showing a count for each. It works together with search.
- **T7.** An empty table invites the first record. A search with no matches says so and offers to clear the search.

| Table | Columns | Default sort |
|---|---|---|
| Organizations | Name, Industry, Website, Contacts, Open deals, Open value, Last activity | Name |
| Contacts | Name, Organization, Job title, Email, Phone, Status, Last activity | Name |
| Deals | Name, Organization, Main contact, Stage, Value, Probability, Expected revenue, Close date | Close date, earliest first |

- **T8.** A late deal shows a Late chip beside its close date in the Deals table.
- **T9.** Last activity is the date of the newest entry on that record's timeline.
- **T10.** Clicking a won figure on the dashboard opens Deals showing Won deals only, with a button to show all stages.

## Adding and editing

- **F1.** Add and Edit open the same form in a dialog. The Add buttons on an organization's page, a contact's page and a pipeline column fill in what they already know.
- **F2.** Errors appear beside the field, in plain words such as "Enter a name".

| Record | Required | Other fields | Defaults |
|---|---|---|---|
| Organization | Name | Website, Industry, Notes | |
| Contact | Name, Organization | Email, Phone, Job title, Status | Status: Lead |
| Deal | Name, Organization, Main contact, Stage, Value, Close date | Probability | Stage: New, or the column's stage. Probability: the stage's usual one. Close date: today, if added at Won or Lost. |
| Activity | Type, Description, When, and the contact or deal it relates to | Follow-up date, Done | Type: Note. When: now. |

- **F3.** Organization and contact pickers can be searched. If nothing matches, they offer to add the record in a second dialog, then select it.
- **F4.** In the deal form, choosing an organization narrows the main contact list to that organization's contacts. Choosing a contact first fills in their organization.
- **F5.** A blank link shows as "None" and can stay blank when the record is saved. A link that's set can be changed but not cleared.
- **F6.** Email must look like an email address if given. Website must be an `http` or `https` address, and `https://` is added if it's left off. Value must be a whole number of dollars, zero or more. Probability must be a whole number from 0 to 100.
- **F7.** The close date of a won or lost deal can't be in the future. An open deal's close date can be any date.
- **F8.** Changing the stage in the deal form shows the new probability, and the new close date for Won or Lost, straight away. Both can be overtyped before saving, and what's shown is what's saved. Moving between open stages leaves the close date alone.
- **F9.** Two records can share a name.
- **F10.** A save or delete happens once, however quickly its button is pressed. If it fails, the dialog stays open with what was typed, and says so.
- **F11.** A form that can't read the lists it needs closes and says so, rather than opening with an empty picker.
- **F12.** The activity form's When box holds minutes. Leaving it untouched keeps the activity's exact time.

## Deleting

- **D1.** Delete always asks first, in a dialog that names the record, gives the real counts and says it can't be undone. An activity is named by its description. If the counts can't be read, the dialog says so and won't delete.

| Deleting | What the dialog says happens |
|---|---|
| Organization | Its contacts and deals stay and are left with no organization |
| Contact | Their deals stay and are left with no main contact. Activities logged on the contact are deleted. |
| Deal | Its activities and stage-change entries are deleted. If it was won, its revenue leaves the dashboard. |
| Activity | It's removed from every timeline and from the dashboard |

- **D2.** Won deals stay on the dashboard after their organization or contact is deleted.
- **D3.** Activities logged on a deal stay when that deal's main contact is deleted, because they belong to the deal.

## Stage changes

- **S1.** These rules apply however a stage changes: on the board, in the deal form, or anywhere else.

| Move | Probability | Close date | Main contact | Timeline |
|---|---|---|---|---|
| To an open stage | The new stage's usual one | Unchanged | Unchanged | New entry |
| To Won | 100% | Today | Status becomes Customer | New entry |
| To Lost | 0% | Today | Unchanged | New entry |
| From Won or Lost to an open stage | The new stage's usual one | Unchanged | Unchanged, stays a Customer if they were one | New entry |

- **S2.** The entry reads "Moved from Proposal to Negotiation". It appears on the deal's timeline, on its main contact's timeline, on its organization's timeline and in the dashboard's recent activity.
- **S3.** Moving a card within its own column changes nothing but its place, and adds no entry.
- **S4.** A probability set by hand stays until the stage changes.
- **S5.** A won deal with a blank main contact is still won. There's just no contact to update.
- **S6.** A contact's status can be edited by hand at any time. Nothing else changes it back.
- **S7.** A reopened deal keeps its close date, so it shows as late from the next day until someone sets a new date.
- **S8.** A deal added straight into Won counts as a win, so its main contact becomes a customer. It gets no stage-change entry.
- **S9.** A deal whose stage changes anywhere but the board goes to the top of its new column.

## Activities and timelines

- **A1.** Every contact page and deal page has a Log activity button. An activity relates to one contact or one deal, never both. Once logged, it can't move to another contact or deal.
- **A2.** Activities can be edited and deleted from any timeline they appear on. Stage-change entries can't be edited or deleted, and go only when their deal is deleted.
- **A3.** A follow-up can be ticked done on a timeline or on the dashboard, and unticked on a timeline. Once done, it leaves the dashboard but stays on its timeline, marked done.
- **A4.** Timelines show the newest first. Each entry shows its type, when it happened, its description, any follow-up, and a link to the contact or deal it belongs to.
- **A5.** Timelines show 50 entries at first, with a Show more button that reaches the end, however long the timeline is.
- **A6.** A deal's entries follow its main contact: changing the main contact moves them to the new contact's timeline.

| Timeline on | Shows |
|---|---|
| Deal | Its activities and stage changes |
| Contact | Their activities, plus the activities and stage changes of deals where they're the main contact |
| Organization | Everything from its contacts and its deals, each entry once |

## Record pages

- **R1.** An organization's page shows its details and notes, its contacts, its deals and the combined timeline. It has Add contact and Add deal buttons.
- **R2.** A contact's page shows their details, status and organization, the deals where they're the main contact, and their timeline. It has an Add deal button.
- **R3.** A deal's page shows its details, stage, value, probability, expected revenue, close date, organization and main contact, a Late chip if late, and its timeline.
- **R4.** Each page has Edit and Delete. After a delete, the app returns to the section's table.
- **R5.** The contacts and deals listed on these pages are short linked lists, not tables.

## Pipeline

- **P1.** One column per stage, in order: New, Qualified, Proposal, Negotiation, Won, Lost. Each column is headed by a solid block in its stage color.
- **P2.** Dragging a card to another column changes its stage, following S1. Dragging within a column changes its place. A card can be dropped anywhere and stays there after a refresh and a restart.
- **P3.** The board shows the total value and expected revenue of open deals. Each open column shows its deal count, total value and expected revenue. Won and Lost show their count and total value.
- **P4.** All figures change the moment a card lands, before the server replies. If the save fails, the card returns to where it was and a message says so.
- **P5.** A card shows the deal's name, organization, main contact, value, probability and close date. Clicking it opens the deal.
- **P6.** A late card stands out through a Late chip and a soft Raspberry tint across the whole card (pale in light mode, deep in dark mode).
- **P7.** Each column has an Add deal button that opens the form at that stage.
- **P8.** After a drop on Won or Lost, a message says what else changed, such as "Marked as Won. Close date set to today. Sam Carter is now a customer."
- **P9.** Cards can also be moved with the keyboard. Space picks up, arrow keys move, Space drops, Enter opens the deal.
- **P10.** There's no undo on the board.
- **P11.** Every deal stays on the board, and each column scrolls by itself.

## Dashboard

- **H1.** A one-line summary gives the overdue follow-ups and late deals, such as "6 follow-ups overdue and 5 deals running late."
- **H2.** Four headline figures appear, each linking to where the detail lives:

| Figure | Beside it |
|---|---|
| Revenue won this month | Last month's revenue won |
| Deals won this month | Last month's deals won |
| Open pipeline (total value of open deals) | Number of open deals |
| Expected revenue | As a percentage of the open pipeline |

- **H3.** A **pipeline band** shows the four open stages as blocks sized by value, each with its name, value and deal count. It links to the Pipeline.
- **H4.** A **line chart** shows revenue won per month, and a **bar chart** shows deals won per month. Both cover the last 12 months including the current one, with months of no wins shown as zero. The current month is marked as "so far".
- **H5.** A top-down **sales funnel** shows how much value has reached each stage, narrowing from New at the top to Won at the bottom, with the percentage carried forward from the stage before. A deal counts for every stage up to the furthest one it has been in. Lost isn't on the funnel.
- **H6.** **Follow-ups** lists every follow-up not yet done, overdue first, then upcoming by date. Each shows what it's about, its date, a link to its contact or deal, and a tick box to mark it done.
- **H7.** **Recent activity** lists the 10 newest activities and stage changes, leaving out anything dated in the future.
- **H8.** Every chart and list has a designed empty state, and nothing divides by zero.
- **H9.** Each of the five questions from the Problem section can be answered within two clicks of the dashboard.

## Sample data

- **M1.** A new database is filled with sample data on creation.
- **M2.** Sample dates are worked out from the day of seeding, so a fresh copy always looks current.
- **M3.** Fictional, realistic content: ~24 organizations across at least 6 industries, ~75 contacts across all statuses, ~80 deals across stages (with at least 5 late), and ~300 activities.
- **M4.** Every sample deal has stage history for timelines and funnel.
- **M5.** Emails and websites use the reserved `.example` domain.
- **M6.** Sample Won and Lost columns start newest first.

## Running and keeping data

- **C1.** `npm run dev` is the one documented command. With Node 24+ and uv installed, it starts the app and prints its address.
- **C2.** After first run, the app starts and works with no internet connection.
- **C3.** Every change survives a browser refresh and a restart.
- **C4.** `npm run seed` resets to sample data. `npm run empty` clears every record. Both require typing `yes`.
- **C5.** After `npm run empty`, every screen still works and invites the first record.
- **C6.** Both commands are safe to run while the app is running.
- **C7.** Data lives in `data/accountable.db`. Copying that file is the backup.

## Quality

- **Q1.** At 1,000 contacts, 500 deals and 5,000 activities: dashboard data arrives in under 200ms, tables open in under 1s, search keystrokes update within 100ms, dragging stays smooth (< 250ms).
- **Q2.** Zero errors in browser console, on any screen, at any time.
- **Q3.** Keyboard accessible with visible focus rings. Respects reduced motion.
- **Q4.** Chrome is the supported and tested browser.

---

# Part 2: Design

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

Every table has `id` and `created_at`, and all but `stage_changes` have `updated_at`.

- **organizations**: `name` (required), `website`, `industry`, `notes`.
- **contacts**: `name` (required), `email`, `phone`, `job_title`, `organization_id` (foreign key, nullable), `status` (`lead`, `qualified`, `customer`).
- **deals**: `name` (required), `organization_id` (foreign key, nullable), `main_contact_id` (foreign key, nullable), `stage` (one of six), `value` (integer >= 0), `probability` (0..100), `close_date` (date), `position` (integer).
- **activities**: `type` (`note`, `call`, `email`), `contact_id` (foreign key, nullable), `deal_id` (foreign key, nullable), `description` (required), `occurred_at` (datetime UTC), `follow_up_date` (date, nullable), `follow_up_done` (boolean). Check constraint: exactly one of `contact_id` or `deal_id` is set.
- **stage_changes**: `deal_id` (foreign key), `from_stage`, `to_stage`, `changed_at` (datetime UTC).

## Backend rules

`rules.py` applies stage transitions inside a single database transaction:
1. Add `stage_changes` row.
2. Set probability to new stage's usual probability, unless explicitly provided.
3. On Won or Lost, set close date to today, unless explicitly provided.
4. On Won, set main contact status to `customer`.
5. Position deal at the top of the target column.

A global write lock in `db.py` coordinates concurrent write operations across threads.

## API

All routes under `/api` respond with JSON.

| Method and path | Purpose |
|---|---|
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

## Visual design

The brand skill (`docs/BRAND.md`) is the source for visual design. All colors are defined as CSS theme tokens in `frontend/src/styles.css` and apply across every section, chart, dialog and message. Text in both modes meets WCAG AA contrast (at least 4.5:1 for normal text and 3:1 for large text and UI components).

### Color tokens

| Token | Light | Dark | Use |
|---|---|---|---|
| Page | `#F0F4F5` | `#04232E` | Page background, row hover, recessed inputs |
| Panel | `#FFFFFF` | `#093342` | Panels, cards and dialogs (softer dark surface than `#000000`) |
| Ink | `#073B4C` Midnight | `#CDD8DB` Sea Mist | Body text and headings |
| Muted ink | `#4A6B76` | `#8FB0BA` | Secondary text |
| Primary | `#06D6A0` Sea Green, Midnight `#073B4C` text | `#06D6A0` Sea Green, Midnight `#073B4C` text | Main buttons, current section pill |
| Sea Green text | `#047A5B` | `#06D6A0` | Sea Green text on page/panel backgrounds |
| Marigold text | `#866522` | `#FFC145` | Marigold text on page/panel backgrounds |
| Information | `#118AB2` Cerulean (`#107FA4` on small chips), white text | `#118AB2` Cerulean (`#107FA4` on small chips), white text; `#56C2E6` for text on dark surfaces | Focus rings, stage-change entries, New/Negotiation stage |
| Alert | `#EF476F` Raspberry (`#D23E62` on small chips), white text | `#EF476F` Raspberry (`#D23E62` on small chips), white text; `#FF7A99` for text on dark surfaces | Delete buttons, Late chips, overdue items, field errors |
| Late tint | `#FDECF1` | `#321523` | Late card background tint |
| Grid | `#E4ECEE` | `#154657` | Chart grid lines |
| Soft bar | `#839DA5` | `#6D8E99` | Current-month ("so far") bar on Deals Won chart |

### Stage colors

| Stage | Fill | Text |
|---|---|---|
| New | Sea Green `#06D6A0` / Cerulean `#118AB2` | Midnight `#073B4C` / White |
| Qualified | Marigold `#FFC145` | Midnight `#073B4C` |
| Proposal | Coral `#F78C6B` | Midnight `#073B4C` |
| Negotiation | Cerulean `#118AB2` / Midnight tint `#3D6A78` | White |
| Won | Midnight `#073B4C` (light) / Sea Mist `#CDD8DB` (dark) | Sea Mist `#CDD8DB` (light) / Midnight `#073B4C` (dark) |
| Lost | Raspberry `#EF476F` / Muted grey `#9FB3B9` | White / Midnight `#073B4C` |

### Typography

- **Headings & body:** Instrument Sans (400, 500, 600)
- **Tagline / Greeting accent:** Instrument Serif (400)
- **Numbers, dates, currency & identifiers:** JetBrains Mono (400, 500)

## Design reference

`docs/mockups/b-top-nav-editorial.html` (Mockup B: Top nav, editorial) and its screenshot `b-top-nav-editorial.png` serve as the design reference for the floating top navigation bar, editorial hero dashboard styling, and tinted pipeline columns.

## Commands and first run

| Command | What it does |
|---|---|
| `npm run dev` | Checks environment, starts backend and frontend, prints URL |
| `npm test` | Runs type check, pytest, Vitest, Playwright e2e, and speed tests |
| `npm run seed` | Resets to sample data after typing `yes` |
| `npm run empty` | Clears all records after typing `yes` |

## Security

- Backend and Vite listen on local interface `127.0.0.1` only.
- `TrustedHostMiddleware` allows only `localhost` and `127.0.0.1`.
- Vite `cors: false` and strict `fs.allow` boundary ensure external origins cannot reach local database files.
- Zero raw SQL strings; all inputs validated via Pydantic and Zod.

## Testing

`npm test` executes all suites in order, failing on any failure:
1. TypeScript type check (`tsc --noEmit -p frontend`)
2. Backend pytest unit tests (764 tests)
3. Frontend Vitest unit tests (385 tests)
4. Playwright e2e browser tests (212 tests)
5. Playwright speed benchmark tests (7 tests)
