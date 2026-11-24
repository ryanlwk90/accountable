# Spec: the Accountable MVP

The requirements and design for the MVP described in `docs/intent.md`. The look follows `docs/BRAND.md`.

## Concerns (resolved)

These were raised when the spec was written and accepted as proposed.

1. **Fonts offline.** Brand fonts come from Google Fonts, but the app must work with no internet. Fonts are bundled with `@fontsource` packages; nothing is fetched from Google at runtime.
2. **Six stages, five brand colours.** Raspberry is also the alert colour for late and overdue. Stage colours: New Cerulean, Qualified Marigold, Proposal Coral, Negotiation Midnight tint `#3D6A78`, Won Sea Green, Lost muted grey `#9FB3B9`. Raspberry is kept for late, overdue and destructive actions only.
3. **Stage-change entries.** Activity types are note, call and email, but stage changes also appear in timelines. They use a fourth, system-only type `stage_change`: never created, edited or deleted by hand, and deleted with their deal.
4. **Moving a deal back out of Won or Lost.** The close date is kept as it is. If it is before today, the deal shows as late.
5. **Stage and probability changed in the same edit.** If the user changes the stage and also types a probability in the same Save, the typed probability wins. If only the stage changes, the deal takes the new stage's usual probability.
6. **A deal's main contact from another organization.** The contact picker lists only contacts at the deal's organization. If a contact later moves to another organization, deals already saved are left alone.
7. **"Today".** The computer's local date, since the browser and the server run on the same machine. Dates are stored as `YYYY-MM-DD`, activity times as local ISO date-times.
8. **Money precision.** Whole US dollars, stored as integers and shown as `US$12,500` in JetBrains Mono.
9. **One command for non-technical users.** Node 24+ and uv must be installed first. `docs/STATUS.md` lists both installs, and `npm run dev` checks they are present and prints a plain-language message if not.
10. **Pipeline card order.** Each deal stores a numeric `position` within its stage. A drop sets it to the midpoint of its new neighbours; the server renumbers a column when gaps get too small.

## Requirements

### Records

| Record | Fields | Required | Rules |
|---|---|---|---|
| Organization | name, website, industry, notes | name | Website must be a valid URL when given. Can't be deleted while it has deals. When deleted, its contacts are kept with no organization. |
| Contact | name, email, phone, job title, organization, status (lead, qualified, customer) | name, status | Email must be a valid format when given. Deleting a contact deletes its activities; deals that had them as main contact keep going with none. |
| Deal | name, organization, main contact, stage, value (USD), probability (0 to 100), close date, position | name, organization, stage, value | Usual probability per stage: New 10, Qualified 25, Proposal 50, Negotiation 75, Won 100, Lost 0. Moving to Won or Lost sets close date to today (editable afterwards). Late means open (not Won or Lost) and close date before today. Deleting a deal deletes its activities. |
| Activity | type, contact, deal, description, occurred at, follow-up date, done | type, description, occurred at, and at least one of contact or deal | Shows in every timeline it is linked to. `stage_change` entries ("Moved from Proposal to Negotiation") are created automatically whenever a deal's stage changes, from the board or the edit dialog. |

Expected revenue for a deal is value times probability. Open totals leave out Won and Lost.

### Screens

**Dashboard** (landing page, `/`)
- Headline figures: open pipeline value, expected revenue of open deals, deals won this month, revenue won this month.
- Line chart: revenue won per month for the last 6 months, this month included, grouped by close date.
- Bar chart: number of deals won per month over the same 6 months.
- Cumulative funnel: New, Qualified, Proposal, Negotiation, Won. Each stage shows the value of deals at that stage or further along. Lost is left out.
- Recent activity: the latest 10 entries, stage changes included.
- Follow-ups: Overdue (follow-up date before today) and Coming up (today to 7 days from now), not done. Each has a one-click Mark done.

**Organizations, Contacts, Deals** (tables)
- Search box, sortable columns, browser-side paging (25 rows per page), Add, and Edit and Delete on every row.
- Contacts have a status filter (All, Lead, Qualified, Customer).
- Late deals get a Raspberry "Late" badge.

**Record pages**
- Organization: details, its contacts, its deals, and a combined timeline of activities linked to its contacts or deals, without duplicates.
- Contact: details, link to its organization, timeline, Log activity.
- Deal: details, link to organization and main contact, timeline, Log activity.
- Timelines are newest first. Every entry except stage changes can be edited and deleted; follow-ups can be marked done.

**Pipeline**
- Six columns, one per stage. A card can be dropped anywhere in any column, including its own, and stays where it was dropped after a refresh.
- Each column has Add deal, which opens the deal dialog with that stage set.
- Board header shows open total value and expected revenue; each column shows its own. Figures update as soon as a card moves (optimistic update).
- Late cards show the Late badge.

**Dialogs and deletes**
- Add and Edit open a dialog with Save and Cancel. Errors show next to their fields. The server checks the same rules again.
- Delete asks first and explains the effect with counts, for example "This deletes Jane Lee and her 4 activities. 2 deals will have no main contact." An organization with deals is blocked: "Acme has 3 deals. Move or delete them first."

### Sample data

About 15 organizations across several industries, 50 contacts at every status, 40 deals and 120 activities:
- won and lost deals spread over the past 6 months
- open deals expected to close in the months ahead, at least 4 of them late
- follow-ups with about 5 overdue and 5 coming up

All dates are relative to the day of seeding. Generation uses a fixed random seed so the data is the same each time.

### Persistence and commands

- SQLite file at `backend/data/accountable.db`, created and seeded when missing.
- `npm run dev` starts backend and frontend together. `npm run seed` resets the data to the sample data. `npm test` runs all tests.
- Tests use their own database, chosen with the `ACCOUNTABLE_DB` environment variable, so they never change your data.

### Out of scope

As listed under Constraints in `docs/intent.md`.

## Design

### Architecture

- **Backend**: FastAPI in `backend/`, SQLAlchemy Core (no raw SQL), Pydantic models. Business rules live in a service layer: stage probability, close date, stage-change entries, delete rules and counts, card positions. Dashboard figures are calculated on the server.
- **Frontend**: React, Vite and TypeScript in `frontend/`. The Vite dev server proxies `/api` to the backend.
- **Libraries**: React Router (routes), TanStack Query (data and optimistic updates), TanStack Table (tables), Recharts (charts), dnd-kit (pipeline), Radix UI Dialog and AlertDialog, React Hook Form with Zod (forms), date-fns (dates), `@fontsource` (fonts), `concurrently` (one dev command).

### API (JSON, under `/api`)

| Method and path | Purpose |
|---|---|
| `GET, POST /organizations` | List, create |
| `GET, PATCH, DELETE /organizations/{id}` | Detail (with contacts, deals, timeline), update, delete |
| `GET, POST /contacts`; `GET, PATCH, DELETE /contacts/{id}` | Same pattern |
| `GET, POST /deals`; `GET, PATCH, DELETE /deals/{id}` | Same pattern; list accepts `?stage=` |
| `GET /{organizations,contacts,deals}/{id}/delete-impact` | Counts for the confirm dialog |
| `PATCH /deals/{id}/move` | Body `{stage, before_id, after_id}`; sets position, applies stage rules, records the stage change |
| `POST /activities`; `PATCH, DELETE /activities/{id}`; `POST /activities/{id}/done` | Log, edit, delete, mark done |
| `GET /dashboard` | Headline figures, monthly series, funnel, recent activity, follow-ups |

Errors: 422 with `{field: message}` for validation, 409 for a blocked delete, 404 for a missing record.

### Chosen design

The project owner chose **Mockup B: Top nav, editorial** (`docs/mockups/b-top-nav-editorial.html`, screenshot `b-top-nav-editorial.png`).

Key reasons:
- Floating top navigation bar maximizes horizontal width for multi-column layouts, especially the 6-stage pipeline board.
- Strong editorial hierarchy with an Instrument Serif greeting and bold Expected Revenue spotlight.
- Integrated combo chart presenting both deal counts and revenue won side by side over the 6-month window.
- Stepped trapezoid sales funnel with clean stage-by-stage cumulative values.
- Chronological vertical timeline for recent activities and distinct card-based follow-ups.
- Soft pastel column background tints matching stage colors to give the pipeline immediate visual clarity.

### Look

- **Layout**: floating top navigation bar with the Accountable mark, pill navigation tabs for the five sections (Dashboard, Organizations, Contacts, Deals, Pipeline), inline search, and primary Add deal button. Content sits on the `#F0F4F5` page background in rounded white panels (up to 20px corners), no outline and soft shadow. Desktop and laptop only (1280px and wider), light mode.
- **Type**: Instrument Sans for headings and body; Instrument Serif for the editorial greeting, hero statement, and panel titles; JetBrains Mono for money, percentages, dates, metrics, and identifiers.
- **Colour**: primary buttons Sea Green `#06D6A0` with Midnight text. Sea Green text uses `#04A57B`, Marigold text `#B8860B`. Cerulean `#118AB2` for information, links, and New stage. Coral `#F78C6B` for Proposal stage. Midnight tint `#3D6A78` for Negotiation stage. Raspberry `#EF476F` strictly for late, overdue, and destructive actions. Pipeline columns feature gentle stage tints (New `#E1F1F7`, Qualified `#FFF3D6`, Proposal `#FDE7DF`, Negotiation `#DDE7EA`, Won `#DAF7EE`, Lost `#E6ECEE`). No borders on one edge of panels and no single-line border across the top of the page.
- **Tone**: short plain labels ("Add deal", "Mark done", "Overdue"). Money always shows its currency (`US$12,500`). No exclamation marks.

### Testing

- pytest: business rules and API, including delete rules, stage moves, positions and dashboard figures.
- Vitest: formatters, late and follow-up logic, form validation.
- Playwright Test with the installed Chrome and its own database: each success criterion in `docs/intent.md` end to end, failing on any browser console error.
