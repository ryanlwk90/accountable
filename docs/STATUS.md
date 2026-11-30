The MVP is built and its automated tests pass (1,368 tests passed). `docs/spec.md` describes the whole product as it stands today, and `docs/TECH_STACK.md` has the stack. The MVP intent and plan have been archived in `docs/changes/mvp/`.

- `docs/intent.md` refined after an interview: delete rules, required fields, stage probabilities, Won/Lost behaviour, late deals, follow-up windows, dashboard range and funnel, activity links, and sample data size.
- `docs/spec.md` written: requirements and design for the MVP, with the ten design concerns resolved at the top.
- Three dashboard and pipeline mockups in `docs/mockups/` (A sidebar classic, B top nav editorial, C compact), each with a screenshot. Mockup B (top nav, editorial) chosen for the MVP.
- `docs/plan.md` written in nine phases with risks and test proof. All nine phases implemented and verified.

## Coding standards

`docs/STANDARDS.md` holds the project owner's coding standards. `AGENTS.md` points to it, and `docs/REVIEW.md` checks every change against it.

## Code checks

`npm run check` runs Prettier, ESLint (JavaScript, TypeScript, React Hooks, and accessibility rules), ruff format, ruff check, a cyclomatic complexity limit of 15 per function, tsc, ty, and gitleaks, then everything `npm test` runs, failing if any check fails. `npm run check:quick` runs all checks excluding the end-to-end and speed tests, and `npm run format` fixes formatting. Both backend and frontend enforce unit test coverage of at least 80%.

## Hooks

- **Git pre-commit (`lefthook.yml`)**: formats staged files with Prettier and Ruff (re-staging fixes), then runs ESLint, Ruff check, `tsc`, `ty check`, and `gitleaks protect --staged`, skipping tests so commits stay quick.
- **Claude Code hooks (`.claude/settings.json`)**:
  - `Stop` (`.claude/hooks/check-quick-on-stop.mjs`): runs `npm run check:quick` at the end of a turn and sends any failure back to the agent once (`stop_hook_active` prevents looping).
  - `PreToolUse` (`.claude/hooks/block-env-edits.mjs`): denies `Edit`, `Write`, and modifying `Bash` calls targeting `.env`.

## CI

- **GitHub Actions (`.github/workflows/ci.yml`)**: runs on every push to any branch with a `check` job that installs `gitleaks` (`v8.30.1`) and scans git history and files first, installs Node 26 and the latest `uv` (`astral-sh/setup-uv@v10.4.0`), installs dependencies, runs `npm run check` with the runner's preinstalled Chrome, and uploads `playwright-report` on failure.

## Harness improvement

- **`docs/IMPROVE.md`**: added the Deploy-stage retrospective step (after review fixes and before merge), referenced from `AGENTS.md`.

## Review findings and fixes

The `mvp` branch was reviewed against `main` using `docs/REVIEW.md` across three passes: Bugs, Security, and Spec/Plan alignment.

### Important

1. **Orphan scratch file (`test_safe.py`) in root**:
   - *Finding*: A 6-line scratch file was committed to the repository root. Calling `ast.literal_eval("1 + 1")` raised an uncaught `ValueError`.
   - *Fix*: Removed `test_safe.py` from the repository.

### Nits

1. **Untracked review policy (`docs/REVIEW.md`)**:
   - *Finding*: `docs/REVIEW.md` was created for the Stage 5 Deploy review but was untracked.
   - *Fix*: Staged and tracked `docs/REVIEW.md`.
2. **Clarified scope of mobile testing bridge (`scripts/mobile-proxy.mjs`)**:
   - *Finding*: The mobile bridge script binds to `0.0.0.0:5174` for Wi-Fi testing, which should be clearly separated from the primary local-only security policy.
   - *Fix*: Clarified in documentation that `scripts/mobile-proxy.mjs` is an optional developer utility. Standard `npm run dev` and all automated tests remain strictly bound to `127.0.0.1`.

## Build progress

- **Phase 1, environment, workspaces and tooling:** done.
- **Phase 2, database layer, business rules and migrations:** done.
- **Phase 3, sample data seeder and CLI commands:** done.
- **Phase 4, backend REST API:** done.
- **Phase 5, frontend foundations and app shell (Mockup B top nav):** done.
- **Phase 6, organizations, contacts and deals:** done.
- **Phase 7, pipeline Kanban board:** done.
- **Phase 8, dashboard page:** done.
- **Phase 9, end-to-end testing and verification:** done. All 1,368 tests passing across type check, pytest, Vitest, Playwright e2e, and speed benchmarks.
- **Dark mode (`docs/changes/dark-mode/`):** done. Added top-bar light/dark toggle beside today's date, pre-paint `localStorage` persistence (`accountable-theme`), centralized light/dark CSS tokens in `frontend/src/styles.css` across all sections, charts, dialogs, pickers, and toasts, unit + Playwright e2e tests, and verification screenshots (`dashboard-light.png`, `dashboard-dark.png`, `pipeline-light.png`, `pipeline-dark.png`).

## Running Accountable

This runs locally on your computer, with no external connections required.

### Requirements

1. **Node.js**, version 24 or later.
2. **uv**: for Python environment and package management.
3. **Google Chrome**: the supported browser for Accountable.

### Start the app

```bash
npm run dev
```

Starts the backend (FastAPI on port 8765) and frontend (Vite dev server on port 5173). Open:
`http://localhost:5173`

### Stop the app

Press `Ctrl+C` in the terminal.

### Reset or empty data

- `npm run seed`: replaces database with sample data.
- `npm run empty`: clears database to start fresh.

### Running tests

```bash
npm test
```

Runs TypeScript type checking, backend pytest tests, frontend Vitest tests, Playwright browser tests, and speed tests.
