# Cedarline Eye Studio - Project Overview

<!-- blueprint:source-hash 08723a6ccb458c8c82b487b141a3b63e4a755d08551f35cd7ea9d1fccf5158d5 -->

> A fictional neighborhood eye-care studio website that presents eye exam and eyewear services and helps a visitor prepare for a visit, with no booking, patient data or external services.

## Problem

The site presents the studio's eye exam and eyewear services and helps a visitor
compare services and prepare for a visit. It is a fictional site kept as a clean
test repository for the ESSPI AI-Dev workflow, with no booking backend, patient
data or external services.

## Users

- **Customers of the studio** - discover and compare services and plan a visit.
- **Developers** (secondary) - use the repository to test the ESSPI workflow.

## Usage model

- Fictional demo site: no booking backend, no patient data, no external services (README).
- CE-204 rules out real appointment booking, external API calls and unnecessary dependencies.
- Expected user count, availability and compliance needs are unspecified.

## Features

Build-plan order. Item 3 is shipped; 4 and 5 are documented tickets in `ticket/`, not yet built.

3. **CE-204: CE-204 — Interactive Service Discovery and Visit Planning** (done, headline feature) - turns the static service cards and preparation info into two cooperating interactive sections: service discovery (category filter, search, sorting, match count, empty state with reset, compare up to two services, "Plan this visit" links) and a visit planner (service selection synced to `?service=<id>`, preferred day and time period with closed days disabled, preparation checklist with progress, visit summary, reset, preferences in `localStorage`, "planning tool, not an appointment" notice).
4. **CE-205: Refresh homepage hero copy** - change only the hero heading and supporting description to the supplied text (`ticket/CE-205.md`).
5. **CE-206: Improve footer navigation** - add a "Back to top" footer link and update the footer tagline (`ticket/CE-206.md`).

Also shipped as the base homepage: header with skip link, hero, services, visit section and footer (single page).

## Data model

No server-side data and no database. Static TypeScript data plus one browser-stored record.

### Service (`lib/catalog.ts`, static)

- `id` (string) - `eye-exam`, `frame-fitting`, `lens-consultation`
- `category` ("Examination" | "Eyewear")
- `title` (string), `summary` (string)
- `minutes` (number) - 45, 30, 30 respectively

### Opening hours and periods (`lib/visit.ts`, static)

- `weeklyHours` - `WeeklyDay { id: DayId, label, hours: { opensAt, closesAt } | null }` in minutes from midnight; Mon-Fri 9:00 AM-6:00 PM, Sat 10:00 AM-4:00 PM, Sun closed (`null`).
- `periods` - `morning` (to 12:00), `afternoon` (12:00-16:00), `late-afternoon` (16:00 on), clipped to the day's hours.
- `preparationItems` - three checklist strings, referenced by index.

### PlannerPreferences (`lib/planner.ts`, `localStorage`)

- Key `cedarline.visit-plan.v1`, payload `{ v: 1, day, period, checked }`.
- `day` (DayId | null) - open days only
- `period` (PeriodId | null) - must be available on the chosen day
- `checked` (number[]) - indices into `preparationItems`

### Discovery and link state

- `DiscoveryState { category: "all" | ServiceCategory, query: string, sort: "featured" | "name" | "duration" }` (`lib/discovery.ts`); compare list holds at most 2 service ids.
- URL param `service=<id>` with anchor `#visit` (`lib/plan-link.ts`); unknown ids are treated as invalid.

> Locked shapes: the storage key/version `cedarline.visit-plan.v1` and the `?service=<id>` param. No personal or medical information is collected.

## Tech stack

- **Next.js 16 (App Router)** with **React 19** - the app framework and UI; next, react and react-dom are the only runtime dependencies
- **TypeScript 5.9** - application and tests
- **CSS Modules + `app/globals.css`** - styling
- **Node built-in test runner** (`node --test tests/*.test.ts`) - tests
- **Node 24** (`.nvmrc`; minimum 22.18) - runtime
- **GitHub Actions `Verify`** (`.github/workflows/verify.yml`) - runs `npm run verify` (typecheck, tests, production build) on pull requests and pushes to `main`

## Monetization

Unspecified.

## UI/UX

Light page background, deep green and soft green accents (`--page`, `--green`, `--accent`), Georgia serif headings, Arial body text, 1160px container. Interactive parts follow accessible and responsive design practices and preserve the existing visual design (CE-204).

- `/` - single-page homepage: header (skip link), hero, `#services` discovery, `#visit` planner, footer
- `/?service=<id>#visit` - pre-selects a service in the planner

## Deployment

> TODO: deployment is unspecified in the project plan.

Known from `package.json` scripts: `npm run build` and `npm run start`. No environment variables, database, storage, workers, cron jobs or health-check path are used today.

## Open questions

- Hosting target, monetization and expected usage (scale, availability, compliance) are unspecified in `project-plan.md`.
- `build-plan.md` numbering starts at 3 (CE-204); IDs 1 and 2 are unused. Existing IDs are kept and never renumbered.
- `build-plan.md` still carries the starter guidance paragraph above `## Your features`; it was left unchanged.
