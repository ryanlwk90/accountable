# App shell & visual design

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

- **N1.** A top bar on every screen links to the five sections: Dashboard, Organizations, Contacts, Deals and Pipeline, and includes a search box, today's date, and a user menu under the user's initials. The app opens on the Dashboard.
- **N2.** Every section and record has its own address, so refresh, back and forward all work.
- **N3.** The app opens in light mode by default, supports switching between Light, Dark, and System from the user menu on any screen (including charts, dialogs and messages), and remembers the choice in browser `localStorage` across reloads. System follows the device's dark mode setting. It's designed for 1280px wide and up; there's no phone layout.
- **N4.** Opening a record that no longer exists shows "This deal no longer exists" (or the matching word) with a link back to its section. So does an address that couldn't be a record, such as `/deals/abc`. An unknown address shows "This page no longer exists" with a link to the Dashboard, and keeps the top bar.
- **N5.** If the backend can't be reached, the app says so and says to check that Accountable is still running. It never shows a blank screen.
- **N6.** If a screen's data can't be read for any other reason, the screen says so and offers Try again. What's already showing stays, and a failed read never shows figures or an empty list as if they were real.
- **N7.** A search box in the top bar finds any organization, contact or deal by part of a name, ignoring case, and works the same on SQLite and Postgres.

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

## Quality

- **Q1.** At 1,000 contacts, 500 deals and 5,000 activities: dashboard data arrives in under 200ms, tables open in under 1s, search keystrokes update within 100ms, dragging stays smooth (< 250ms).
- **Q2.** Zero errors in browser console, on any screen, at any time.
- **Q3.** Keyboard accessible with visible focus rings. Respects reduced motion.
- **Q4.** Chrome is the supported and tested browser.
