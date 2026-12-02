# Plan: sign-in, search and a user menu

## Files that change

Grouped by part so each part can be built independently without two parts editing the same file:

### Part 1: Backend database, auth & attribution
- `pyproject.toml`, `uv.lock` (only if a JWT/Postgres driver dependency is needed, e.g. `psycopg[binary]`, `PyJWT` / `cryptography`)
- `backend/accountable/db.py` (Postgres + SQLite engine support via `DATABASE_URL`, Alembic migrations on start)
- `backend/accountable/auth.py` (new: Supabase JWT verification, `get_current_user` dependency, test/dev bypass for unit/e2e tests)
- `backend/accountable/migrations/versions/*_add_attribution.py` (new: `created_by` and `updated_by` columns on `organizations`, `contacts`, `deals`, `activities`)
- `backend/accountable/crm/tables.py` (`created_by`, `updated_by` columns)
- `backend/accountable/crm/schemas.py` (`created_by`, `updated_by` fields in response models)
- `backend/accountable/crm/timeline.py` (include `created_by` on timeline entries)
- `backend/accountable/crm/routers/organizations.py`, `contacts.py`, `deals.py`, `activities.py`, `dashboard.py`, `meta.py` (require `get_current_user`, set `created_by`/`updated_by` from token)
- `backend/accountable/main.py` (serve built frontend static files in production, `TrustedHostMiddleware` for Render host)

### Part 2: Frontend auth, sign-in & API client
- `frontend/package.json` (only if `@supabase/supabase-js` is added)
- `frontend/src/lib/supabase.ts` (new: Supabase client using `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`, plus test-mode stub)
- `frontend/src/lib/api.ts` (attach `Authorization: Bearer <token>` header; handle `401` by triggering sign-out)
- `frontend/src/pages/SignIn.tsx` (new: email + password sign-in form)
- `frontend/src/App.tsx` (auth gate: show `SignIn` when signed out, app routes when signed in)

### Part 3: Backend & frontend search
- `backend/accountable/crm/routers/search.py` (new: `GET /api/search?q=` case-insensitive `ilike` query across organizations, contacts, deals)
- `frontend/src/components/GlobalSearch.tsx` (new: top-bar search input with live dropdown of matching organizations, contacts, and deals)

### Part 4: User menu, theme & record attribution UI
- `frontend/src/components/UserMenu.tsx` (new: initials button, Light / Dark / System theme selector persisted in `localStorage`, Sign out action)
- `frontend/src/components/Shell.tsx` (replace dark mode toggle with `GlobalSearch` and `UserMenu`)
- `frontend/src/lib/theme.ts` (new or extracted: Light / Dark / System theme application + `prefers-color-scheme` listener)
- `frontend/src/crm/pages/OrganizationDetail.tsx`, `ContactDetail.tsx`, `DealDetail.tsx` (display `created_by` / who added it)
- `frontend/src/crm/Timeline.tsx` (display `created_by` / who added each entry)

### Part 5: Deployment & environment config
- `render.yaml` (new: Render free-plan web service, build & start commands, env var placeholders)
- `.env.example` (document `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`)

---

## Order of work

### Phase 1: Sign-in and the database
1. **Backend DB & migrations:** Support `DATABASE_URL` (Postgres on Supabase in production, SQLite in tests), add `created_by` and `updated_by` columns via Alembic migration, and update `tables.py` and `schemas.py`.
2. **Backend auth & attribution:** Add `auth.py` to verify Supabase JWTs on every `/api` route (with a clean test-mode override so tests never touch Supabase), and record `created_by`/`updated_by` in all CRM routers and `timeline.py`.
3. **Frontend auth & sign-in:** Add Supabase client (`lib/supabase.ts`), attach bearer tokens in `lib/api.ts`, build `SignIn.tsx`, and gate `App.tsx` on authentication.
4. **Attribution UI:** Show who added each record on organization, contact, and deal detail pages and on timeline entries.

### Phase 2: Search
1. **Backend search:** Add `GET /api/search?q=` using SQLAlchemy `ilike` so it behaves identically on SQLite and Postgres.
2. **Frontend search:** Build `GlobalSearch.tsx` in the top bar to query `/api/search` and navigate to the selected organization, contact, or deal.

### Phase 3: User menu & deployment
1. **Theme & user menu:** Add `UserMenu.tsx` under the user's initials in `Shell.tsx` with Light / Dark / System theme switching (listening to `prefers-color-scheme` when System is selected) and Sign out.
2. **Render deployment:** Configure `main.py` to serve the built frontend, add `render.yaml`, and verify the built app runs locally against Supabase.

---

## Risks

- **SQLite vs. Postgres differences:** `ilike` and datetime/boolean types must behave identically on both engines; all queries must stick to standard SQLAlchemy Core expressions.
- **Test isolation & speed:** Tests must never touch Supabase or require internet access, and every unit test must stay under 1 second.
- **Cold-start & migrations on Render:** Running Alembic migrations on startup must be idempotent and fast so Render's free-tier health check does not time out.
- **Token expiry:** Long-lived browser sessions need `api.ts` to read the current/refreshed Supabase session token and redirect to sign-in on `401`.

---

## Proof

### Backend unit tests (`pytest`)
- `test_auth.py`: missing/invalid token returns `401` on all `/api` routes; valid token sets `created_by` and `updated_by` from the token (ignoring any user field in the request body).
- `test_search.py`: `GET /api/search?q=` finds organizations, contacts, and deals by partial name, case-insensitively, and returns empty results for blank or non-matching queries.
- Existing CRM tests updated to pass auth headers and verify `created_by`/`updated_by` on records and timelines.

### Frontend unit tests (`Vitest`)
- `SignIn.test.tsx`: renders email/password form, shows validation/auth errors, signs in on submit.
- `GlobalSearch.test.tsx`: debounces/queries search, renders grouped results, navigates on click.
- `UserMenu.test.tsx`: renders user initials, switches between Light, Dark, and System (persisting to `localStorage` and following `prefers-color-scheme`), and calls sign-out.

### End-to-end tests (`Playwright`)
- Signed-out visit to any route shows the sign-in screen; signing in (via test auth stub, no Supabase) loads the Dashboard.
- Creating/editing an organization, contact, deal, and activity displays who added it.
- Top-bar search finds an organization, contact, and deal by partial name in any case and navigates to it.
- User menu switches theme to Dark, Light, and System (persisted across reload) and signs out back to the sign-in screen.
