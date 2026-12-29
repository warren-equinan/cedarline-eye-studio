# Feature: CE-208: CE-208 — Interactive Eyewear Collection and Frame Shortlist

**From build-plan:** feature 7
**Build attempt:** 1
**Branch:** feature/ce-208-ce-208-interactive-eyewear-collection-and-frame-shortlist
**Status:** verified

Source ticket: `.esspi/run/ticket.md` (CE-208).

## Goal

Give visitors an eyewear experience: a `/eyewear` collection of 12 fictional frames with search, filters and sorting; `/eyewear/[slug]` detail pages; a locally persisted shortlist at `/eyewear/saved`; a comparison of up to three frames at `/eyewear/compare`; an Eyewear navigation link and a featured section on the homepage. No payments, checkout, booking, API or personal data. Existing service finder, visit planner and blog must not change.

## In scope

**Acceptance criteria (frozen; C-numbers are referenced by the plan and the delegation)**

- C1. Visitors can browse at least 12 fictional eyewear products at `/eyewear` in a responsive card grid.
- C2. Search by name, the category, shape, colour and price range filters, and sorting by name and price produce accurate results, with a matching-product count, an empty state and a clear-filters action.
- C3. Each `/eyewear/[slug]` page shows the correct name, price, description, specifications and available colours, lets the visitor select an available colour, shows related frames, and offers save, compare and a link to the visit planner.
- C4. Invalid product URLs show a friendly eyewear not-found page (HTTP 404) with a link to the collection.
- C5. Visitors can save and remove frames; a saved indicator shows on product cards and detail pages; `/eyewear/saved` lists saved frames with remove and clear-all; no duplicate entries.
- C6. Saved frames persist after a browser refresh.
- C7. Visitors can compare up to three unique frames; `/eyewear/compare` shows them side by side with price, category, shape, material and colours, with remove and clear-all.
- C8. Comparison selections persist across navigation and browser refresh.
- C9. All collection, detail, shortlist and comparison links work.
- C10. Empty states and the comparison-limit message are displayed correctly.
- C11. Every interactive control is operable with the keyboard, has an accessible name and a visible focus ring.
- C12. The experience works at desktop, tablet and mobile widths; the comparison page never causes page-level horizontal overflow.
- C13. Existing features (service discovery and comparison, visit planner, blog, existing URLs) remain functional.
- C14. Automated tests cover filtering, sorting, saved-frame persistence, comparison limits and invalid product IDs.
- C15. `npm run verify` passes (existing tests, TypeScript check, production build).
- C16. The header and footer navigation link to `/eyewear`, and the homepage has a featured eyewear section whose frames link to their detail pages.

**Behaviour**

- Collection (`/eyewear`): one labelled search input (case-insensitive, trimmed, every typed word must appear in the frame name); labelled selects for category, shape and colour (each with an "All" option); labelled minimum and maximum price number inputs (inclusive, blank or invalid means no bound; a minimum above the maximum matches nothing and the empty state says so); a sort select with Name A to Z (default), Name Z to A, Price low to high, Price high to low; all filters combine with AND; a polite live region with "N frames", "1 frame" or "No frames found"; "Clear filters" resets search, filters, price and sort (disabled when everything is default); the empty state has its own clear button. Grid: 1 column on mobile, 2 on tablet, 3 on desktop.
- Detail (`/eyewear/[slug]`): name (`h1`), price, category, description, saved indicator, specifications (shape, material, lens width, bridge width, temple length, weight), a `fieldset` of native radio buttons to choose a colour (first colour preselected, chosen colour named in text, reset when moving to another frame), Save and Compare buttons, a "Plan a visit" link to `/#visit`, links back to the collection and to the saved and compare pages, and exactly 3 related frames (never itself). `generateStaticParams`, `generateMetadata`, `notFound()` and a segment `not-found.tsx` with Header, Footer and a link to `/eyewear`.
- Saved (`/eyewear/saved`): loading state until storage has been read, "N saved frames" live count, frames with a Remove control and a Compare control, "Clear shortlist", and an empty state linking to `/eyewear`.
- Compare (`/eyewear/compare`): loading state; a table with a column per frame (frame name linking to its page, illustration) and rows Price, Category, Shape, Material, Available colours, with `th scope` headers; a Remove button per frame, "Clear comparison", and an empty state linking to `/eyewear`. With one frame, a hint to add more. The table sits in a focusable, labelled region that scrolls horizontally inside itself when too narrow; the page never scrolls sideways.
- Comparison limit: a fourth frame is not added; the Compare button stays focusable and pressing it shows "You can compare up to 3 frames. Remove one to add another." in a `role="status"` region with a link to the compare page. The message disappears once a slot is free. Removing a selected frame always works.
- Featured section: three frames flagged `featured`, shown with the shared frame card, with a link to the full collection; placed on the homepage between Services and Visit.
- Saved and compare state is shared by every card, detail page and shortlist page, and across tabs through the `storage` event.
- Missing or throwing `localStorage` never breaks the UI (state is kept in memory for the session). Stored values that are malformed, of another version, duplicated or unknown are ignored.

## Out of scope

- Payments, checkout, cart, booking, accounts, APIs, route handlers, server actions, analytics, personal data.
- Filter or sort state in the URL, pagination, persisting the chosen colour, a different picture per colour (the illustration shows the first colour and the chosen colour is shown in text), a material filter.
- New dependencies; changes to `package.json`, `package-lock.json`, `next.config.ts`, `tsconfig.json`, `app/globals.css`, `app/layout.tsx`, `lib/discovery.ts`, `lib/catalog.ts`, `lib/plan-link.ts`, `lib/planner.ts`, `lib/blog/**`, `components/blog/**`, `components/service-*.tsx`, `tests/helpers/**`, and existing tests other than `tests/blog-site-latest.test.ts`.

## Build loop

Follow `workflow.stepReview: feature` from `blueprint/config.json`: review once per feature. `workflow.checkpointCommits` is `disabled`; a per-step checkpoint is the user's choice in `/implement`, never automatic. `/complete` makes the final feature commit.

Work test first for each logic step: failing test (RED), minimum implementation (GREEN), tidy (REFACTOR). A worker edits only the files it owns and never edits this spec; the lead ticks the checkboxes after integration.

## Build steps

The lead writes and commits step 1 before any worker starts. Steps 2 to 4 run in parallel with no dependencies on each other. Each worktree runs `npm ci` first, and reads the relevant guides under `node_modules/next/dist/docs/` before writing code (as `AGENTS.md` requires).

- [x] 1. Contracts (lead): `lib/eyewear/**`, `public/eyewear/**`, `components/eyewear/shared/**`, `tests/eyewear-contract-*.test.ts`, exactly as under Data / contracts. *Done when:* `npm test` and `npm run typecheck` pass, with tests for catalogue integrity, unknown ids and slugs, related and featured lookups, parse/serialize of stored lists, dedupe, cap 3, persist and reload with fake storage, two subscribers in sync, throwing storage, and static renders of the shared components.
- [x] 2. Collection (worker `collection`): `app/eyewear/page.tsx` (server component with metadata "Eyewear | Cedarline Eye Studio"), `components/eyewear/listing/**` (`query.ts` with pure search/filter/sort/price logic, a client explorer holding state in `useState`, a view, CSS module), `tests/eyewear-listing-*.test.ts`. The page shows `ShortlistLinks`. *Done when:* tests cover search, each filter, combined filters, inclusive price bounds, reversed bounds, all four sorts without mutating the input, count text, and static renders of the default grid (12 cards) and empty state; typecheck and build pass.
- [x] 3. Shortlist (worker `shortlist`): `app/eyewear/saved/page.tsx`, `app/eyewear/compare/page.tsx` (metadata "Saved frames | Cedarline Eye Studio" and "Compare frames | Cedarline Eye Studio"), `components/eyewear/shortlist/**` (client containers over presentational views taking `ready`, frames and callbacks, CSS modules), `tests/eyewear-shortlist-*.test.ts`. *Done when:* tests render loading, empty and populated states of both views (compare with 1 and 3 frames, all five rows, frame links, remove and clear controls, scroll region); typecheck and build pass.
- [x] 4. Detail and site (worker `detail`): `app/eyewear/[slug]/**`, `components/eyewear/detail/**`, `components/featured-eyewear.tsx` and `.module.css`, `components/header.tsx`, `components/header.module.css`, `components/footer.tsx`, `components/footer.module.css`, `app/page.tsx`, `tests/blog-site-latest.test.ts` (only the expected order becomes `["Hero","Services","FeaturedEyewear","Visit","LatestArticles"]`), `tests/eyewear-detail-*.test.ts`, `tests/eyewear-site-*.test.ts`. Header and footer get one "Eyewear" link to `/eyewear` in their nav; tagline, demo notice and existing links unchanged. *Done when:* tests render the detail view for every frame, assert colour radios, related frames, `/#visit` link, metadata for known and unknown slugs, static params (12, never `saved` or `compare`), not-found content, header and footer links, and featured section links; typecheck and build pass with 12 prerendered detail routes.
- [x] 5. Integration (lead): merge in the order collection, shortlist, detail; run `npm run verify`; in `npm run dev` check links, save and compare across pages and refresh, the limit message, a bad slug, keyboard order and widths of about 1280, 820 and 375 px. *Done when:* `npm run verify` passes, and only checks actually performed are recorded as such.

## Files / areas

- Lead: `lib/eyewear/**`, `public/eyewear/**`, `components/eyewear/shared/**`, `tests/eyewear-contract-*.test.ts`.
- collection: `app/eyewear/page.tsx`, `components/eyewear/listing/**`, `tests/eyewear-listing-*.test.ts`.
- shortlist: `app/eyewear/saved/**`, `app/eyewear/compare/**`, `components/eyewear/shortlist/**`, `tests/eyewear-shortlist-*.test.ts`.
- detail: `app/eyewear/[slug]/**`, `components/eyewear/detail/**`, `components/featured-eyewear.tsx`, `components/featured-eyewear.module.css`, `components/header.tsx`, `components/header.module.css`, `components/footer.tsx`, `components/footer.module.css`, `app/page.tsx`, `tests/blog-site-latest.test.ts`, `tests/eyewear-detail-*.test.ts`, `tests/eyewear-site-*.test.ts`.

## Data / contracts

Conventions: `lib/**` and any `.ts` logic imported by tests use explicit `.ts` extensions in relative imports and `import type` for types (no enums, namespaces or parameter properties); `.tsx` files use extensionless imports. CSS Modules with the `app/globals.css` tokens; no inline styles; touch targets at least 44px.

**`lib/eyewear/types.ts`** (types and constants)

```ts
export const EYEWEAR_PATH = "/eyewear";
export const SAVED_FRAMES_PATH = "/eyewear/saved";
export const COMPARE_PATH = "/eyewear/compare";
export const PLAN_VISIT_HREF = "/#visit";
export const MAX_COMPARE = 3;
export const COMPARE_LIMIT_MESSAGE = "You can compare up to 3 frames. Remove one to add another.";
export const CATEGORIES = [ {id:"optical",label:"Optical"}, {id:"sunglasses",label:"Sunglasses"}, {id:"reading",label:"Reading"}, {id:"sport",label:"Sport"} ] as const;
export const SHAPES = [ round, rectangle, square, oval, "cat-eye" (label "Cat-eye"), aviator ] as const;          // same {id,label} form
export const MATERIALS = [ acetate, metal, titanium, "flexible-nylon" (label "Flexible nylon") ] as const;       // same form
export const COLOURS = [ black, tortoise, crystal, navy, green, rose, gold, silver, burgundy ] as const;          // same form
export type CategoryId, ShapeId, MaterialId, ColourId;  // derived from the arrays' id
export interface FrameSpecifications { lensWidthMm: number; bridgeWidthMm: number; templeLengthMm: number; weightGrams: number }
export interface FrameImage { src: string; alt: string; width: number; height: number }
export interface Frame {
  id: string; slug: string; name: string; category: CategoryId; shape: ShapeId; material: MaterialId;
  price: number;                    // whole US dollars
  colours: readonly ColourId[];     // non-empty, first is the default and the one illustrated
  description: string; specifications: FrameSpecifications; image: FrameImage; featured: boolean;
}
```

**`lib/eyewear/catalog.ts`** is the only source of frame data: `FRAMES: readonly Frame[]`, ids `ew-001` to `ew-012`, slug = lowercase name, `image.src` = `/eyewear/<slug>.svg`:

| Name | Category | Shape | Material | Price | Colours |
| --- | --- | --- | --- | --- | --- |
| Aster (featured) | optical | round | acetate | 145 | tortoise, black, crystal |
| Birch | optical | rectangle | metal | 129 | black, silver, navy |
| Cove | sunglasses | square | acetate | 165 | black, tortoise |
| Dune (featured) | sunglasses | aviator | metal | 155 | gold, silver, black |
| Elm | optical | oval | titanium | 210 | silver, gold, rose |
| Fern | reading | rectangle | flexible-nylon | 79 | green, black, tortoise |
| Grove | reading | round | acetate | 85 | burgundy, tortoise |
| Harbour (featured) | sunglasses | cat-eye | acetate | 175 | burgundy, black, rose |
| Iris | optical | cat-eye | metal | 139 | rose, gold |
| Juniper | sport | rectangle | flexible-nylon | 119 | navy, black, green |
| Kestrel | sport | square | titanium | 230 | black, silver |
| Linden | reading | oval | metal | 95 | gold, silver, navy |

**`lib/eyewear/lookup.ts`**: `getFrameById(id: string): Frame | undefined`; `getFrameBySlug(slug: string): Frame | undefined` (exact match); `getAllFrameSlugs(): string[]`; `getFramesByIds(ids: readonly string[]): Frame[]` (input order, unknown and duplicate ids skipped); `getFeaturedFrames(limit = 3): Frame[]` (catalogue order); `getRelatedFrames(slug: string, limit = 3): Frame[]` (excludes itself; score 2 for same category plus 1 for same shape, then smaller price difference, then name; unknown slug gives `[]`); `frameHref(slug: string): string`.

**`lib/eyewear/format.ts`**: `formatPrice(price: number): string` ("$145"); `getCategoryLabel(id)`, `getShapeLabel(id)`, `getMaterialLabel(id)`, `getColourLabel(id)` returning `string`; `formatFrameCount(count: number): string` ("No frames found", "1 frame", "N frames").

**`lib/eyewear/shortlist.ts`** (pure): `SAVED_FRAMES_KEY = "cedarline.eyewear.saved.v1"`, `COMPARE_FRAMES_KEY = "cedarline.eyewear.compare.v1"`; `type AddResult = "added" | "duplicate" | "limit" | "unknown"`; `parseFrameIds(raw: string | null, max?: number): string[]`; `serializeFrameIds(ids: readonly string[], max?: number): string`; `addFrameId(ids: readonly string[], id: string, max?: number): { ids: string[]; result: AddResult }`; `removeFrameId(ids: readonly string[], id: string): string[]`. Stored value `{"version":1,"ids":["ew-001"]}`, in the order added; parsing drops non-strings, unknown ids and duplicates and keeps the first `max`. `max` defaults to no limit; comparison passes `MAX_COMPARE`. The blog key and `lib/blog/**` are not used or edited.

**`lib/eyewear/store.ts`**: `interface FrameStorage { getItem(key: string): string | null; setItem(key: string, value: string): void }`; `interface StorageEventTarget` (add/remove `"storage"` listener); `interface FrameListSnapshot { ready: boolean; ids: readonly string[] }`; `createFrameListStore(storage: FrameStorage | null, options: { key: string; max?: number; events?: StorageEventTarget | null }): FrameListStore` with `subscribe(listener): () => void`, `getSnapshot()`, `getServerSnapshot()` (constant `{ready:false, ids:[]}`), `add(id): AddResult`, `remove(id): void`, `toggle(id): AddResult | "removed"`, `clear(): void`; `getSavedStore()` and `getCompareStore()` browser singletons. Snapshots are referentially stable until the list changes; storage is re-read on the first subscribe (unless storage is missing or the last write failed).

**`lib/eyewear/hooks.ts`** (`"use client"`, `useSyncExternalStore`): `interface FrameList { ready: boolean; ids: readonly string[]; has(id): boolean; add(id): AddResult; remove(id): void; toggle(id): AddResult | "removed"; clear(): void }`; `useSavedFrames(): FrameList`; `useCompareFrames(): FrameList & { isFull: boolean }`.

**`components/eyewear/shared/`** (workers import these, never copy them)

- `save-frame-button.tsx` (client): `SaveFrameButton({ frameId, frameName, mode = "toggle" }: { frameId: string; frameName: string; mode?: "toggle" | "remove" })`. Toggle: text "Save"/"Saved", `aria-label="Save frame: <name>"`, `aria-pressed`. Remove: text "Remove", `aria-label="Remove <name> from saved frames"`.
- `compare-button.tsx` (client): `CompareButton({ frameId, frameName }: { frameId: string; frameName: string })`. Text "Compare"/"Comparing", `aria-label="Compare frame: <name>"`, `aria-pressed`; includes the always-present `role="status"` limit region described above.
- `saved-indicator.tsx` (client): `SavedIndicator({ frameId }: { frameId: string })`, renders "In your shortlist" only when saved.
- `colour-swatches.tsx`: `ColourSwatches({ colours }: { colours: readonly ColourId[] })`, a list of swatch plus visible colour name.
- `frame-card.tsx` (server compatible): `FrameCard({ frame, headingLevel = 3, saveMode = "toggle", priority = false }: { frame: Frame; headingLevel?: 2 | 3 | 4; saveMode?: "toggle" | "remove"; priority?: boolean })`, an `<article>` with illustration, saved indicator, category, name link to the detail page, shape and material, price, swatches, Save and Compare buttons.
- `shortlist-links.tsx` (client): `ShortlistLinks()`, `<nav aria-label="Your frames">` with "Saved frames (N)" and "Compare frames (N of 3)".

`public/eyewear/<slug>.svg`: 12 distinct original local drawings (no text, scripts or external references).

**Boundaries.** The only persisted data is the two frame-id lists above. No network, authentication or personal data. Frame data is static and rendered through React escaping. `saved` and `compare` are never frame slugs.

## Testing

- `npm test` (`node --test tests/*.test.ts`); new files are top-level `tests/eyewear-<owner>-*.test.ts` with owner `contract`, `listing`, `shortlist`, `detail` or `site`.
- Render tests use `renderToStaticMarkup` and import `./helpers/tsx-hooks.ts` first, then dynamic `import()`. They do not click; interaction logic is tested through the pure functions and the store.
- Gates: `npm run typecheck`, `npm test`, `npm run build`, `npm run verify`. No browser runner exists: keyboard, responsive, real refresh persistence and 404 status are manual with `npm run dev`.
- Planning baseline: Verify was not run (no `node_modules` in the worktree).

## Notes for the AI

- Follow the in-repo patterns (`lib/blog/saved/store.ts`, `app/blog/[slug]/page.tsx`): `params` is a `Promise`. Confirm against the bundled Next docs after `npm ci`.
- Plain `<img>` for local SVGs, as the blog cards do. Add `"use client"` only where hooks or handlers need it.
- Keep header and footer edits minimal; CE-205 and CE-206 may touch the footer and hero.
- Later notes from the build go here, not into the contract sections.
- Completion record: `npm run verify` passed (555 tests). Internal links returned 200 and bad frame slugs 404 against `next start`. The step 5 manual browser checks (click and keyboard flows, limit message, real refresh, widths of about 1280, 820 and 375 px) were not performed by the AI.
- Known P3 from verification: pressed Save and Compare buttons read "Saved" and "Comparing" while their accessible names stay "Save frame: <name>" and "Compare frame: <name>", as specified.


<!-- blueprint:completion {"schemaVersion":2,"specBytes":20142,"specSha256":"bb78486f10c39a2b0c9f997acc6f2f85938edb7a759bb6f51feab969e05a798d","branch":"refs/heads/feature/ce-208-ce-208-interactive-eyewear-collection-and-frame-shortlist","head":"dc656cc132a44cc2d1dd2bfc52b7d96e3bbe69f8","baseRef":"refs/heads/main","baseCommit":"fb03d79050220550bf76900faf74affd28ad3694","sourceTree":"9f5eefdad6821927bc20b54660ca1a7f47d4b5ec","landing":"pull-request","absentOptional":[]} -->

## Try it now

Run or do:

Run `npm run dev`, open http://localhost:3000/eyewear/aster, press Compare and Save, then refresh the page.

Expected:

The buttons read "Comparing" and "Saved", and "In your shortlist" is shown.

This proves:

Saved and compare choices for a frame persist across a refresh. It does not show the comparison limit, filtering or the responsive layout.
