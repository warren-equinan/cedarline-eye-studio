# Project Plan

> One of the two planning docs you provide. Use as much detail as the project
> needs, including rationale, constraints, examples, edge cases, and explicit
> exclusions that should guide later feature work. Draft it directly, develop it
> through any AI conversation, or optionally run `/discovery` for a guided deep
> planning session. The content is always yours to direct. When it is filled in,
> run `/overview` to generate the project overview from this plus `build-plan.md`.

## 1. Problem - What problem are we solving?

Cedarline Eye Studio is a fictional neighborhood eye-care studio website, kept as a clean test repository for the ESSPI AI-Dev workflow (README). The site presents the studio's eye exam and eyewear services and helps a visitor compare services and prepare for a visit. It has no booking backend, patient data or external services (README).

## 2. Users - Who is this for?

Customers of the studio who want to discover and compare its services and plan a visit (the CE-204 ticket calls them "customers"). Developers using the repository to exercise the ESSPI workflow are a secondary audience (README).

## 3. Features - What does the MVP need?

Shipped (CE-204, verified, archived in `blueprint/history/features/`):
- Service discovery over the existing catalog of three services: category filter, search, sorting, match count, empty state with reset, compare up to two services, and a "Plan this visit" link on each card.
- Visit planner: service selection kept in the `?service=<id>` URL parameter, preferred day and time period with closed days disabled, preparation checklist with progress, visit summary, reset, preferences remembered in the browser, and a notice that it is a planning tool and not a confirmed appointment.

Documented but not yet built (tickets in `ticket/`): CE-205 hero copy refresh and CE-206 footer navigation. See `build-plan.md`.

## 4. Data - What are we storing?

No server-side data and no database. The service catalog, opening hours and preparation checklist are static TypeScript data (`lib/catalog.ts`, `lib/visit.ts`). The only stored data is the visitor's planning preferences (day, time period and checked checklist items) in the browser's `localStorage` under the versioned key `cedarline.visit-plan.v1` (`lib/planner.ts`). The selected service lives in the URL, not in storage. No personal or medical information is collected (CE-204).

## 5. Tech - What stack are we using?

Next.js 16 (App Router) with React 19 and TypeScript 5.9, styled with CSS Modules and `app/globals.css`. Runtime dependencies are only `next`, `react` and `react-dom`. Tests use Node's built-in test runner (`node --test tests/*.test.ts`). Node 24 (`.nvmrc`; README minimum 22.18). Verify command: `npm run verify` (typecheck, tests, production build). The GitHub Actions workflow `Verify` (`.github/workflows/verify.yml`) runs `npm run verify` on pull requests and on pushes to `main`.

## 6. Monetize - How will this make money?

Unspecified.

## 7. UI/UX - How should this look and feel?

A light page background (`--page`) with deep green (`--green`) and soft green (`--accent`) accents, Georgia serif headings, Arial body text and a 1160px content container (`app/globals.css`). Interactive parts follow accessible and responsive design practices and preserve the existing visual design (CE-204).

## 8. Deployment - Where and how will this ship?

Unspecified.

## 9. Usage model and constraints (optional)

Established by the repository: a fictional demo site with no booking backend, no patient data and no external services (README). CE-204 additionally rules out real appointment booking, external API calls and unnecessary dependencies. Expected user count, availability and compliance needs are unspecified.
