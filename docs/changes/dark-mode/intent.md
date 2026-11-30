# Intent: dark mode

## Problem

Accountable only has a light mode, and some people prefer a dark screen.

## Proposed outcome

A dark mode with an icon toggle in the top bar beside today's date, appearing on every page across every section.

## Constraints

- Light mode stays the default, and the app remembers the choice in browser `localStorage` so reloads apply immediately without flashing.
- Light mode looks exactly as it does today, apart from the toggle.
- Colors stay in one place, as tokens, with no scattered overrides.
- Dark mode uses the `#04232E` page background and `#CDD8DB` (Sea Mist) ink from `docs/BRAND.md`, with a softer dark surface for panels and cards instead of pure `#000000`.
- Text in dark mode meets WCAG AA contrast (at least 4.5:1 for normal text and 3:1 for large text and UI components), matching the standard used in `spec.md`.
- Charts, dialogs and messages follow the mode too.
- No new dependencies unless the plan makes the case for one.

## Not in this change

- Following the device's own dark mode setting.
- A layout for phones.

## Success criteria

1. npm run check passes.
2. A new end-to-end test proves that the toggle works and is remembered after a reload.
3. Screenshots of the dashboard and the pipeline in both modes are saved in docs/changes/dark-mode/.
