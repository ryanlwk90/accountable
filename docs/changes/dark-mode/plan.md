# Plan: dark mode

## Files that change

### Theme state and flash prevention

- `frontend/index.html` — Inline script in `<head>` reads `accountable-theme` from `localStorage` before first paint (defaulting to `"light"`, ignoring OS preference) and sets `data-theme="dark"` on `<html>` when stored as `"dark"`.
- `frontend/src/lib/theme.ts` *(new)* — Theme state helpers (`getTheme`, `setTheme`, `useTheme`) that toggle `data-theme="dark"` on `document.documentElement` and read/write `localStorage` safely.

### Theme tokens and global styles

- `frontend/src/styles.css` — Single source of truth for all light and dark color tokens:
  - Keep existing `@theme` tokens intact so light mode is unchanged.
  - Add fixed-contrast and semantic tokens (`--color-midnight` for text that must stay `#073B4C` on bright fills, `--color-won-fill`, `--color-won-ink`, `--color-alert-text`, `--color-info-text`, `--color-revenue-fill`, `--color-funnel-line`, `--color-drop-gap`, `--color-overlay`, and shadow tokens `--color-shadow-dialog`, `--color-shadow-popover`, `--color-shadow-tooltip`, `--color-shadow-card`).
  - Define `[data-theme="dark"]` overrides for surface, text, chart, overlay, and shadow tokens (`#04232E` page, `#093342` panel, `#CDD8DB` ink, `#8FB0BA` muted, `#06D6A0` Sea Green text, `#FFC145` Marigold text, `#56C2E6` info text, `#FF7A99` alert text, `#321523` late tint, `#154657` grid, `#6D8E99` soft bar, `#045C46` revenue area fill, `#CDD8DB` / `#073B4C` Won stage).
  - Set `color-scheme: light` on `:root` and `color-scheme: dark` on `[data-theme="dark"]` so native date/datetime pickers and scrollbars match the active mode.
  - Update `.btn-primary` to use `var(--color-midnight)` and `.input[aria-invalid="true"]` to use `var(--color-alert-text)`.

### App shell, dialogs, pickers and chips

- `frontend/src/components/Shell.tsx` — Render the light/dark mode icon toggle button (using `lucide-react` `Sun`/`Moon`) in the top bar beside today's date with accessible label and pressed state; keep active `NavLink` text on `var(--color-midnight)`; pass the active `theme` to Sonner's `<Toaster>` so toast messages follow dark mode.
- `frontend/src/components/Chip.tsx` — Keep `seaGreen`, `marigold`, and `coral` text on `text-midnight` (`#073B4C`) in both modes, and switch `midnight` (`Won`) to `bg-won-fill text-won-ink`.
- `frontend/src/components/Field.tsx` — Switch validation error text from `text-chip-alert` to `text-alert-text` so error messages meet WCAG AA contrast on dark panels (`5.43:1`).
- `frontend/src/components/FormDialog.tsx` — Replace `bg-ink/40` overlay and hardcoded `rgba(7,59,76,0.24)` shadow with CSS token classes (`bg-overlay` and `--color-shadow-dialog`).
- `frontend/src/components/ConfirmDelete.tsx` — Same overlay and dialog shadow tokens as `FormDialog.tsx`.
- `frontend/src/components/RecordPicker.tsx` — Replace hardcoded popover shadow `rgba(7,59,76,0.2)` with `--color-shadow-popover`.

### CRM board, timelines and charts

- `frontend/src/crm/Timeline.tsx` — Keep `call`, `email`, and `note` icon badges on `text-midnight` (`#073B4C`).
- `frontend/src/crm/board/Column.tsx` — Keep `new`, `qualified`, and `proposal` column headers on `text-midnight`; switch `won` header to `bg-won-fill text-won-ink`; switch drop-gap highlight from `bg-sea-mist/50` to `bg-drop-gap`.
- `frontend/src/crm/board/DealCard.tsx` — Replace lifted card shadow `rgba(7,59,76,0.22)` with `--color-shadow-card`.
- `frontend/src/crm/charts/stageColors.ts` — Use `var(--color-midnight)` for `new`, `qualified`, and `proposal` text and `var(--color-won-fill)` / `var(--color-won-ink)` for `won`.
- `frontend/src/crm/charts/RevenueChart.tsx` — Use `var(--color-revenue-fill)` for the `<Area>` fill and `var(--color-panel)` for `EndDot` stroke instead of `#fff`.
- `frontend/src/crm/charts/SalesFunnel.tsx` — Use `var(--color-funnel-line)` for the dashed connector line.
- `frontend/src/crm/charts/ChartTooltip.tsx` — Replace hardcoded `rgba(7,59,76,0.18)` shadow with `--color-shadow-tooltip`.

### Tests and documentation

- `frontend/src/lib/theme.test.ts` *(new)* — Unit tests for theme default, toggle, `localStorage` persistence, invalid stored values, and ignoring OS `prefers-color-scheme`.
- `frontend/src/components/Shell.test.tsx` — Unit tests for the top-bar toggle button, toggling `data-theme`, and persistence across re-renders.
- `frontend/src/layout.test.ts` — Guardrail check ensuring components do not scatter Tailwind `dark:` overrides outside `styles.css`.
- `e2e/theme.spec.ts` *(new)* — End-to-end test proving default light mode, toggle across sections/dialogs/charts/toasts, persistence across `page.reload()`, and capturing light/dark screenshots of Dashboard and Pipeline.
- `e2e/quality.spec.ts` — Verify Tab-order checks still pass with the new top-bar toggle button.
- `docs/changes/dark-mode/dashboard-light.png`, `dashboard-dark.png`, `pipeline-light.png`, `pipeline-dark.png` *(new)* — Required verification screenshots.
- `docs/STATUS.md` — Update status once dark mode is complete.

---

## Order of work

### Phase 1: Token architecture and theme state

1. Create `frontend/src/lib/theme.ts` and add the pre-paint script in `frontend/index.html` so `data-theme="dark"` is applied before CSS/JS loads without flashing light mode.
2. Refactor `frontend/src/styles.css` to separate semantic ink (`--color-ink`, flipping to Sea Mist in dark mode) from fixed Midnight (`--color-midnight`, staying `#073B4C` on bright fills), add the new surface/chart/overlay/shadow tokens, and define the `[data-theme="dark"]` block with `color-scheme: dark`.

### Phase 2: Shell toggle, messages, dialogs and chips

1. Update `frontend/src/components/Shell.tsx` to add the top-bar toggle button beside today's date, update the active nav pill text to `text-midnight`, and bind Sonner's `<Toaster>` to the active theme.
2. Update `Chip.tsx`, `Field.tsx`, `FormDialog.tsx`, `ConfirmDelete.tsx`, and `RecordPicker.tsx` to use the fixed-contrast, alert-text, overlay, and shadow tokens.

### Phase 3: Pipeline, timelines and charts

1. Update `Timeline.tsx`, `Column.tsx`, and `DealCard.tsx` for fixed Midnight text on bright fills, inverted `won` fill/ink, `bg-drop-gap`, and card shadow token.
2. Update `stageColors.ts`, `RevenueChart.tsx`, `SalesFunnel.tsx`, and `ChartTooltip.tsx` so every chart and tooltip meets WCAG AA contrast in dark mode while leaving light mode identical.

### Phase 4: Verification, screenshots and status

1. Add unit tests (`theme.test.ts`, `Shell.test.tsx`, `layout.test.ts`) and run `npm run check:quick`.
2. Add `e2e/theme.spec.ts`, capture the four required screenshots in `docs/changes/dark-mode/` (and visually inspect them), and verify `e2e/quality.spec.ts` (including keyboard focus rings and zero console errors in both modes).
3. Run the full `npm run check` suite and update `docs/STATUS.md`.

---

## Risks

1. **Contrast inversion on `--color-ink`:** Overriding `--color-ink` from `#073B4C` to `#CDD8DB` without decoupling `--color-midnight` would turn text on Sea Green, Marigold, and Coral fills (`btn-primary`, active nav link, stage headers, chips, activity badges) into light-on-bright (`~1.3:1` contrast). Decoupling `--color-midnight` for those fills prevents this.
2. **Chart legibility in `RevenueChart`:** Light mode places `#073B4C` X-axis labels directly over a solid `#06D6A0` Sea Green `<Area>`. In dark mode, `#CDD8DB` labels and line stroke over `#06D6A0` would fail contrast (`1.32:1`). Using a dedicated `--color-revenue-fill` token (`#06D6A0` in light mode, `#045C46` in dark mode) keeps light mode identical while giving `5.50:1` contrast in dark mode.
3. **Won stage disappearing into dark surfaces:** `Won` currently uses `bg-ink text-sea-mist` (`#073B4C` on `#CDD8DB`). In dark mode, `#073B4C` has only `1.15:1` contrast against `#093342` panels. Using `--color-won-fill` / `--color-won-ink` (inverting to `#CDD8DB` fill / `#073B4C` text in dark mode) keeps `Won` unmistakable.
4. **Modal backdrop and native controls:** `bg-ink/40` on dialog overlays would turn pale in dark mode if left tied to `--color-ink`, and `<input type="date">` / `<input type="datetime-local">` pickers render light popups unless `color-scheme: dark` is set. Dedicated `--color-overlay` and `color-scheme` handle both.
5. **Pre-existing Tab-count assumption in `e2e/quality.spec.ts`:** Adding the toggle button in the top bar inserts one focusable button between the nav links and page content. `tabThrough(page, 18)` in `e2e/quality.spec.ts` should still reach table controls, and must be verified.
6. **Flash of light mode on reload:** Applying `data-theme="dark"` only inside React `useEffect` would flash `#F0F4F5` on reload. The inline script in `frontend/index.html` avoids this, and `npm test` / Vite builds must preserve it cleanly.

---

## Proof

### Unit tests (Vitest)

- `frontend/src/lib/theme.test.ts`:
  - Defaults to `"light"` when `localStorage` is empty, contains an invalid value, or throws, even when `matchMedia("(prefers-color-scheme: dark)")` matches.
  - `setTheme("dark")` and `setTheme("light")` update `document.documentElement.dataset.theme` and persist `"accountable-theme"` in `localStorage`.
- `frontend/src/components/Shell.test.tsx`:
  - Renders the theme toggle button in the top bar on every section route with the expected accessible label and `aria-pressed` state.
  - Clicking the toggle switches `data-theme` between `"light"` and `"dark"`, updates the button label/state, and persists across a fresh render.
- `frontend/src/layout.test.ts`:
  - Asserts no Tailwind `dark:` utility classes are scattered in `frontend/src/**` (all mode colors remain centralized in `frontend/src/styles.css`).
- Existing Vitest suite (including `charts.test.tsx`, `Board.test.tsx`, `DataTable.test.tsx`, `Timeline.test.tsx`, `forms.test.tsx`) continues to pass with >= 80% coverage.

### End-to-end tests (Playwright)

- `e2e/theme.spec.ts`:
  - Opens the app cleanly (fresh storage) and asserts light mode is the default (`data-theme` is not `"dark"`, computed `body` background is `#F0F4F5` / `rgb(240, 244, 245)`).
  - Clicks the top-bar toggle on Dashboard, verifies dark mode applies (`data-theme="dark"`, computed `body` background is `#04232E` / `rgb(4, 35, 46)`, panel background is `#093342` / `rgb(9, 51, 66)`), navigates across sections (including Pipeline), opens a dialog, and triggers a toast message to confirm every area follows the mode with zero console errors.
  - Reloads the page and visits another route to prove dark mode persists via `localStorage`.
  - Toggles back to light mode, reloads, and confirms light mode persists.
  - Emulates `colorScheme: "dark"` with empty `localStorage` to confirm the app still defaults to light mode rather than following the device setting.
- `e2e/quality.spec.ts` + full `npm run check`:
  - Existing keyboard focus ring, reduced motion, no horizontal overflow, and zero console error checks pass alongside Prettier, ESLint, `ruff`, `gitleaks`, `tsc`, `ty`, `pytest`, Vitest, and Playwright.
- Screenshots saved in `docs/changes/dark-mode/` for Dashboard and Pipeline in both light and dark modes (`dashboard-light.png`, `dashboard-dark.png`, `pipeline-light.png`, `pipeline-dark.png`).
