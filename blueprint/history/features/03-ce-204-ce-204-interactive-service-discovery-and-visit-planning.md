# Feature: CE-204: CE-204 Interactive Service Discovery and Visit Planning

**From build-plan:** feature 3
**Build attempt:** 1
**Branch:** feature/ce-204-ce-204-interactive-service-discovery-and-visit-planning
**Status:** verified

Source ticket: `ticket/CE-204.md` (CE-204, Interactive Service Discovery and Visit Planning).

## Goal

Turn the static homepage service cards and preparation information into two cooperating interactive sections. Service Discovery lets customers filter, search, sort and compare the existing three services, and hand one to the Visit Planner with a "Plan this visit" button. The Visit Planner shows the chosen service, lets the customer pick a preferred open day and time period, tracks an interactive preparation checklist, shows a visit summary, and remembers valid preferences across refreshes. The selected service lives in the URL (`?service=<id>`) so refresh, back/forward and direct links all work. It is a planning tool only: no booking, no external calls, no personal or medical data.

## In scope

Service Discovery (`#services`)
- Category filter: All, Examination, Eyewear (button group, `aria-pressed`).
- Search field filtering by title and description (case-insensitive, trimmed, every typed word must match title or summary).
- Sort by Featured (existing catalog order, the default), Name (A to Z) and Duration (shortest first, ties by name).
- Matching count announced in a polite live region.
- Empty state with a "Reset filters" button restoring All, empty search and default sort.
- Compare up to two services (checkbox per card); a third is blocked with a visible message and disabled checkboxes. A compare panel shows title, category, description and duration for each chosen service, with a clear option. Compared services stay in the panel even when a filter hides their card.
- "Plan this visit" link on each card, going to `/?service=<id>#visit`.
- Existing catalog (3 services) and card visual design preserved.

Visit Planner (`#visit`)
- Service select field (with a "Choose a service" empty option). The URL is the source of truth: choosing in the select updates `?service=` with `router.replace`, so planner and URL never disagree.
- Valid `service` query param preselects the service; an invalid or unknown id shows a safe notice, selects nothing and never crashes.
- Selected service details: title, category, description and estimated duration.
- Preferred day (Monday to Sunday) with closed days (Sunday today) disabled and labelled "Closed". Closed days are derived from structured hours data, not parsed from display strings.
- Preferred time period: Morning, Afternoon, Late afternoon, each showing its window clipped to the day's opening hours. A period not available on the chosen day (for example Late afternoon on Saturday) is disabled, and changing day clears an incompatible period.
- Interactive preparation checklist (from the existing `preparationItems`) with a native progress indicator and "N of M ready" text.
- Visit summary: service, preferred day, time period and preparation progress, with "Not chosen yet" placeholders, in a polite live region.
- Reset button clearing day, period, checklist and the service selection (removes `?service=`), and removing stored preferences.
- Preferences (day, period, checked checklist indexes) persisted in `localStorage` under one versioned key, restored after mount and validated field by field.
- Clear planning-tool disclaimer ("This is a planning tool only. It is not a confirmed appointment.") plus the existing "Sample studio only. No appointments are collected or confirmed." note.
- Existing studio hours card kept.

Integration
- One shared catalog (`lib/catalog.ts`) feeds both sections.
- Back/forward and refresh derive the planner service from the current URL on every render (no copy into state).
- Stored preferences never contain or restore a service, so they cannot override a newly selected one.

## Out of scope

- Real booking, availability by date, calendar dates, user accounts, API routes, server actions, external calls, analytics.
- Collecting names, contact details or medical information. Stored data is limited to day id, period id and checklist indexes.
- Adding, renaming or changing catalog services (the catalog test pins 3).
- Changes to `components/header.tsx`, `hero.tsx`, `footer.tsx` and their CSS (owned by CE-205 and CE-206), `app/layout.tsx`, `app/globals.css`, `app/page.tsx`, `package.json`.
- New dependencies, DOM test libraries, Playwright or browser automation.
- Persisting discovery filter, search, sort or compare state (resets on reload by design).

## Build loop

Follow `workflow.stepReview: feature` from `blueprint/config.json`: review once per feature, not per step. `workflow.checkpointCommits` is `disabled`; the user may choose a per-step checkpoint in `/implement`, never automatic. `/complete` makes the final feature commit.

Work test first for each logic step: write the failing test (RED), implement the minimum (GREEN), then tidy (REFACTOR) with all tests still passing. Later notes from the build belong under `## Notes for the AI`, not in the contract sections.

## Build steps

Work is split into contracts (written and committed by the lead first), two parallel worker slices ("discovery" and "planner", no dependency between them) and lead-owned integration. A worker edits only the files it owns; it never edits `blueprint/context/current-feature.md` (the lead ticks the step checkboxes after integration). A worker records anything it learned in its hand-off report; the lead copies it under `## Notes for the AI`.

- [x] 1. Contracts (lead): `lib/plan-link.ts` and `tests/plan-link.test.ts`. Run `npm ci --ignore-scripts` if `node_modules` is missing, then read the Next.js 16 guides under `node_modules/next/dist/docs/` for `useSearchParams`, `useRouter` and `Link`.
  - Exact exported surface (imports only `./catalog.ts`, explicit `.ts` extension):
    - `export const SERVICE_PARAM = "service"`
    - `export const PLAN_ANCHOR = "visit"`
    - `export type ServiceParamInput = string | readonly string[] | null | undefined`
    - `export type ServiceParamResult = { status: "none" } | { status: "valid"; service: Service } | { status: "invalid" }`
    - `export function parseServiceParam(value: ServiceParamInput): ServiceParamResult` (array: first element; undefined, null, empty array and empty string give `none`; otherwise an exact `getService` match gives `valid`, anything else gives `invalid`; never throws)
    - `export function buildPlanHref(serviceId: string): string` returning `/?service=<encodeURIComponent(id)>#visit`
    - `export function withServiceParam(searchParams: { toString(): string }, serviceId: string | null): string` returning a query string without the leading `?` (empty string when nothing remains), preserving other params, replacing `service`, removing it for `null`
  - Tests first in `tests/plan-link.test.ts`.
  - Done when: `npm test` passes valid, none, invalid, array, empty string, encoded or hostile values such as `<script>` and `../`, `buildPlanHref` encoding and round trip through `parseServiceParam`, and `withServiceParam` set, replace, remove and preserve; `npm run typecheck` passes. The lead commits this before the workers start.

- [x] 2. Slice "discovery" (worker, parallel with step 3): service discovery logic and UI. Owns `lib/discovery.ts`, `tests/discovery.test.ts`, `components/service-discovery.tsx`, `components/service-compare.tsx`, `components/services.tsx`, `components/services.module.css`. Reads only `lib/catalog.ts` and `lib/plan-link.ts`.
  - Logic (tests first in `tests/discovery.test.ts`): `lib/discovery.ts` (imports only `./catalog.ts`; never imports planner code): `CategoryFilter`, `SortKey`, `DEFAULT_DISCOVERY`, `parseCategory`, `parseSort` (unknown values fall back to defaults), `filterByCategory`, `searchServices`, `sortServices` (stable, non-mutating), `discoverServices(list, { category, query, sort })`, `formatResultCount`, `MAX_COMPARE = 2`, `toggleCompare(ids, id)` returning `{ ids, blocked }` (never exceeds 2, rejects unknown or duplicate ids), `pruneCompare`, `getComparedServices`.
  - UI: `components/services.tsx` stays a server component (same export, no props, keeps `id="services"`) and renders the client component `components/service-discovery.tsx` (named export `ServiceDiscovery`, no props; state: category, query, sort, compare ids; cards keep existing markup and classes plus a `next/link` "Plan this visit" whose `href` is exactly `buildPlanHref(service.id)` and a labelled compare checkbox). `components/service-compare.tsx` renders the compare panel. Extend `components/services.module.css` (controls, count, empty state, compare panel, focus states, 820px, 640px and 420px breakpoints, 44px touch targets).
  - Done when: `npm test` passes the discovery tests (each category; search by title, description, case, whitespace, multi-word, no match; sort by name and duration with ties and original order unchanged; combined filter + search + sort; count singular and plural; compare add, remove, third blocked, unknown ignored, duplicates ignored, pruning; invalid category or sort falling back); `npm run typecheck` and `npm run build` pass; in `npm run dev` filters, search, sort, count, empty state with reset, compare limit and the links behave as in the In scope list at desktop and mobile widths, with all state transitions coming from `lib/discovery.ts`.

- [x] 3. Slice "planner" (worker, parallel with step 2): visit planner logic and UI. Owns `lib/visit.ts`, `lib/planner.ts`, `tests/visit.test.ts`, `tests/planner.test.ts`, `components/visit.tsx`, `components/visit-planner.tsx`, `components/visit-planner-view.tsx`, `components/visit.module.css`. Reads only `lib/catalog.ts` and `lib/plan-link.ts`.
  - Structured hours (tests first in `tests/visit.test.ts`, existing two tests untouched): add to `lib/visit.ts`, alongside the untouched `openingHours` and `preparationItems`, `weeklyHours` (7 days with `id`, `label`, `hours` = `{ opensAt, closesAt }` in minutes since midnight, or `null` when closed), the time-period definitions, and helpers `isDayOpen`, `getAvailablePeriods`, `formatPeriodWindow`; plus a consistency test between `weeklyHours` and `openingHours` (Sunday closed in both, Monday to Friday and Saturday windows match the display strings).
  - Logic (tests first in `tests/planner.test.ts`): `lib/planner.ts` (imports only `./catalog.ts` and `./visit.ts`; never imports discovery code): `PlannerPreferences` (`day`, `period`, `checked`), `emptyPreferences`, `selectDay` (refuses closed or unknown days, clears an incompatible period), `selectPeriod` (refuses unavailable or unknown periods), `toggleChecked` (index validated against `preparationItems`), `getProgress` (`done`, `total`, `percent`), `buildSummary(service | undefined, preferences)`, `parseStoredPreferences(raw)` (null, malformed JSON, wrong version, wrong types, closed day, bad period, out-of-range or duplicate indexes: each invalid field dropped independently, valid fields kept), `serializePreferences`, `loadPreferences(storage)`, `savePreferences(storage, prefs)`, `clearPreferences(storage)` over a minimal `{ getItem, setItem, removeItem }` interface that tolerates a throwing or missing storage. Storage key `cedarline.visit-plan.v1`.
  - UI: `components/visit-planner-view.tsx` (named export `VisitPlannerView` and exported `VisitPlannerViewProps`; presentational, props and callbacks only, no `next/*` imports, renderable with `react-dom/server`): service select, details, day radios with closed days disabled and labelled "Closed", period radios, checklist with native progress and "N of M ready", summary in a polite live region, reset, invalid-service notice, both disclaimers. `components/visit-planner.tsx`: `"use client"` container (named export `VisitPlanner`, no props) that derives the service from `useSearchParams()` through `parseServiceParam` on every render (never copied into state), uses `useRouter().replace` with `withServiceParam` for select and Reset, holds preferences in state, loads in an effect after mount and saves only after that load. `components/visit.tsx` stays a server component (same export, no props, keeps `id="visit"` and the studio hours card) and wraps `<VisitPlanner />` in `<Suspense>` with a static fallback (loading status plus the static preparation list). Extend `components/visit.module.css` (same tokens, two-column layout collapses at 820px, 640px and 420px breakpoints, 44px touch targets).
  - Done when: `npm test` passes the visit and planner tests (day and period selection, closed day rejection, period cleared on incompatible day, checklist toggle, progress 0/1/2/3, summary with and without a service, stored-value validation including corrupted data, storage that throws, save/load round trip, clear); `npm run typecheck` and `npm run build` pass (the build proves the Suspense boundary); in `npm run dev` or `npm start` `/?service=eye-exam` preselects on direct load, `/?service=nope` shows the notice and selects nothing, Sunday cannot be selected, progress and summary update, refresh keeps day, period and checklist, back/forward restores each URL's service, and Reset clears everything.

- [x] 4. Integration logic tests (lead, after steps 2 and 3 are merged, discovery first then planner). Create `tests/integration.test.ts` composing `lib/discovery.ts`, `lib/plan-link.ts` and `lib/planner.ts` with an in-memory fake storage and `URLSearchParams`: discover, take a card's `buildPlanHref`, parse the resulting URL, resolve the service and build the summary; invalid id; direct URL load; refresh (save then load); back/forward sequence of URLs (A, then B, then back to A) always resolving the URL's service while keeping day, period and checklist; stored preferences never changing the service from a newly selected link; reset clearing storage and the `service` param; both sections reading the same `services` objects.
  - Done when: `npm test` passes the integration tests and every ticket integration requirement has at least one named test.

- [x] 5. Render tests (lead). Create `tests/helpers/tsx-hooks.ts` (no new dependency: `node:module` `registerHooks` plus the installed `typescript` `transpileModule` with `jsx: react-jsx`; resolves extensionless relative imports to `.ts` or `.tsx`, stubs `*.module.css` imports with a class-name proxy, and falls back to `.js` for `next/*` subpath imports) and `tests/render.test.ts` using `react-dom/server` `renderToStaticMarkup` on `ServiceDiscovery` and `VisitPlannerView` only (the container using `useSearchParams` is covered by the build step).
  - Done when: `npm test` passes SSR assertions: three cards with "Plan this visit" links whose hrefs match `buildPlanHref`; count text; per-card compare control labels; planner view with a valid service shows its title and "45 min"; with no service shows the choose prompt; with an invalid id shows the notice; Sunday radio is `disabled`; progress text reflects props; the planning-tool disclaimer is present; the server render with default state contains no stored preference values (hydration safe). If `registerHooks` cannot load these modules in the project's Node versions, record the reason in Notes for the AI and cover the same markup facts by inspecting the prerendered `.next/server/app/` output after `npm run build`, without adding dependencies.

- [x] 6. Final verification (lead). Run `npm run verify` (typecheck, test, build). Confirm `git status` shows only the files listed under Files / areas, with no changes to header, hero, footer, `package.json`, `package-lock.json`, `app/*` or `lib/catalog.ts`. Walk the manual checks in Testing at roughly 1280px and 375px widths, fix integration issues, tick the step checkboxes.
  - Done when: `npm run verify` exits 0 and every acceptance criterion maps to a passing test or a recorded manual observation.

## Files / areas

Contracts (the lead writes and commits these first; no worker owns or edits them)
- `lib/plan-link.ts` (create)
- `tests/plan-link.test.ts` (create)

Worker "discovery"
- `lib/discovery.ts` (create)
- `tests/discovery.test.ts` (create)
- `components/service-discovery.tsx` (create)
- `components/service-compare.tsx` (create)
- `components/services.tsx` (edit)
- `components/services.module.css` (edit)

Worker "planner"
- `lib/visit.ts` (edit; add structured hours and periods, existing exports unchanged)
- `lib/planner.ts` (create)
- `tests/visit.test.ts` (edit, extend only)
- `tests/planner.test.ts` (create)
- `components/visit.tsx` (edit)
- `components/visit-planner.tsx` (create)
- `components/visit-planner-view.tsx` (create)
- `components/visit.module.css` (edit)

Lead-owned (after both workers are integrated; never given to a worker)
- `tests/integration.test.ts` (create)
- `tests/render.test.ts` (create)
- `tests/helpers/tsx-hooks.ts` (create)
- `blueprint/context/current-feature.md` (step checkboxes, status, Notes for the AI)

Do not touch: `lib/catalog.ts`, `app/*` (including `app/page.tsx` and `app/globals.css`), `components/header.tsx`, `components/hero.tsx`, `components/footer.tsx` and their CSS, `package.json`, `package-lock.json`.

Interfaces between the slices: only `lib/plan-link.ts` (discovery cards link with `buildPlanHref`; the planner consumes `parseServiceParam` and `withServiceParam`) and the unchanged `Services` and `Visit` component exports used by `app/page.tsx`.

## Data / contracts

- Service identity: `Service.id` from `lib/catalog.ts` (`eye-exam`, `frame-fitting`, `lens-consultation`). Single catalog for both sections.
- URL contract: query param `service=<Service.id>` on `/`; link `/?service=<id>#visit`; exact function signatures in step 1. `parseServiceParam` yields `none` (absent or empty), `valid` or `invalid`. Invalid or unknown ids render a notice and an empty selection; they are never persisted and never replaced by a stored value.
- Precedence: URL service always wins; preferences do not store a service.
- Preferences storage: `localStorage["cedarline.visit-plan.v1"]` = `{"v":1,"day":"monday"|...|null,"period":"morning"|"afternoon"|"late-afternoon"|null,"checked":[0,2]}`. Read only after mount, validated per field, written only after the first load, removed on reset. Failures (missing or throwing storage, bad JSON) fall back to empty preferences silently.
- Structured hours: `weeklyHours` entries `{ id, label, hours: { opensAt, closesAt } | null }`, minutes since midnight. Mon to Fri 540 to 1080 (9:00 AM to 6:00 PM), Saturday 600 to 960 (10:00 AM to 4:00 PM), Sunday `null`. Must stay consistent with `openingHours` (checked by test).
- Periods: Morning (before 12:00 PM), Afternoon (12:00 PM to 4:00 PM), Late afternoon (after 4:00 PM); a period is available on a day when its range overlaps that day's hours.
- Layering: `lib/discovery.ts` and `lib/planner.ts` do not import each other; both depend on `lib/catalog.ts`; the only shared integration surface is `lib/plan-link.ts`. Components with browser state are `"use client"`; `useSearchParams` is only used in `visit-planner.tsx` under `<Suspense>`.
- Slice boundaries: the discovery slice never imports from `lib/planner.ts`, `lib/visit.ts` or the visit components; the planner slice never imports from `lib/discovery.ts` or the services components.
- No new dependencies, API routes, server actions or network calls. Existing exports `services`, `getService`, `preparationItems`, `openingHours` keep their shapes.

## Testing

Runner: `npm test` (`node --test tests/*.test.ts`), plus `npm run typecheck` and `npm run build`. No DOM library is installed and none is added.

- Unit: filter, search, sort, combined behavior, compare (discovery slice); service selection `parseServiceParam` (contracts); preference handling (select, validate, storage), closed days, progress, summary, invalid input (planner slice).
- Integration (logic level): `tests/integration.test.ts` for discovery to planner navigation, refresh, back/forward, reset and precedence (step 4, lead).
- Render: `react-dom/server` assertions on the discovery and planner views (step 5, lead). These are server render checks; they do not exercise client effects.
- Build: `npm run build` proves the Suspense boundary around `useSearchParams` (planner slice, again at final verification).
- Manual (dev server or `npm start`, desktop about 1280px and mobile about 375px, keyboard only for one pass): no horizontal scroll, controls stack, tab order and focus rings, disabled Sunday not reachable as a choice, refresh persistence in the browser, back/forward after several "Plan this visit" clicks, invalid `?service=` URL. Record only what was actually observed; browser behavior is not covered by automated tests.

## Notes for the AI

- AGENTS.md warns this Next.js (16.5.3) differs from older versions: read the relevant guides in `node_modules/next/dist/docs/` after `npm ci`. `searchParams` page props are async; use `useSearchParams` in a client component under `<Suspense>`. Dev does not reveal the missing Suspense error, only `npm run build` does.
- Use CSS Modules and the existing global tokens (`--ink`, `--muted`, `--paper`, `--line`, `--green`, `--light-green`, `--accent`, `.container`, `.button`, `.button-secondary`, `.eyebrow`). The Tailwind advice in `coding-standards.md` does not apply here.
- Lib files imported by tests must use explicit `.ts` extensions for relative imports (Node type stripping). Components keep the existing extensionless style.
- No em dashes and no comments that restate code. No `any`.
- Do not edit `app/globals.css` or other teams' files (CE-205 hero, CE-206 footer). Header links to `#visit` and hero links must keep working.
- Do not commit; `/complete` handles that. If `next dev` re-adds the AGENTS.md block, leave it alone.
- Workers: edit only the files your slice owns (see Files / areas); never edit this spec file. Report anything learned in your hand-off; the lead records it below. Later notes never change the contract sections.
- Assumptions recorded: Reset also clears the service selection; periods and day labels are generic (no calendar dates); the build-plan ID is allocated by ESSPI at plan approval.
- Build notes go below this line.
- Built as a split ticket: the lead committed `lib/plan-link.ts` first, then worker `discovery` and worker `planner` built in parallel and were integrated discovery first, then planner. The lead added the integration and render tests.
- Final `npm run verify` passed: 147 tests, typecheck clean, production build clean (`/` prerendered static, so the Suspense boundary around `useSearchParams` is valid). Independent verification passed with no substantive findings.
- Not exercised in a real browser: `localStorage` across an actual refresh, back/forward, responsive layout at 1280px and 375px, and the markup of the empty state, the compare panel and the disabled third compare box, which appear only after interaction (server-render tests cover the initial state only; the logic behind them is unit tested). Step 6's manual browser walk is left to the developer in the preview and was not performed by the build.
- Minor open points (P3): focus is lost after "Reset filters" because the focused button unmounts; the whole visit summary is one polite live region, so a checklist toggle may re-announce it all.


<!-- blueprint:completion {"schemaVersion":2,"specBytes":23372,"specSha256":"cd81dd56d9dc0e0db0b3f02df65f7f9bb7985200b250483a0f41496ba9198b33","branch":"refs/heads/feature/ce-204-ce-204-interactive-service-discovery-and-visit-planning","head":"38730d1c9f54836df04fc227268a39d6dd30476c","baseRef":"refs/heads/main","baseCommit":"5dd6738c3b4a14fb6e1d490f0a1fdc4d2067adc7","sourceTree":"3be205d1649238573de99ca019803c4d34b0336d","landing":"pull-request","absentOptional":[]} -->

## Try it now

Run or do:

Run `npm run dev`, open http://localhost:3000/ and click "Plan this visit" on the "Comprehensive eye exam" card.

Expected:

The address becomes `/?service=eye-exam#visit`, the page scrolls to the Visit Planner, the service field shows "Comprehensive eye exam" with category "Examination" and "45 min", and Sunday is labelled "Closed" and cannot be chosen.

This proves:

A service chosen in Service Discovery reaches the Visit Planner through the URL, and the closed-day rule is applied. It does not show refresh persistence, back/forward or the responsive layout.
