# Spec: Accountable

This file summarizes Accountable as it stands today. The detailed requirements and design live by product area in `docs/specs/`. A change edits only the area files it affects (and this summary if the product overview changes), so that once the change is merged, the spec describes the product with that change in it. Each change's own intent and plan are in `docs/changes/<branch name>/`. Originally specified as Spec: the Accountable MVP.

The look is set by `docs/BRAND.md` and the design reference `docs/mockups/b-top-nav-editorial.html`. The stack is in `docs/TECH_STACK.md`.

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

## Area specs

| File | Covers |
|---|---|
| [`docs/specs/app-shell.md`](specs/app-shell.md) | Terms, app shell, visual design, design reference, quality |
| [`docs/specs/records.md`](specs/records.md) | Tables, adding and editing, deleting, record pages |
| [`docs/specs/deals.md`](specs/deals.md) | Stage changes, pipeline, backend rules |
| [`docs/specs/activities.md`](specs/activities.md) | Activities and timelines |
| [`docs/specs/dashboard.md`](specs/dashboard.md) | Dashboard |
| [`docs/specs/architecture.md`](specs/architecture.md) | Sample data, running and keeping data, architecture, libraries, data model, API, commands, security, testing |
