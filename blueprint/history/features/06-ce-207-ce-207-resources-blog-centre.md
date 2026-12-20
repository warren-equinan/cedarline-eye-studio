# Feature: CE-207: CE-207 — Resources & Blog Centre

**From build-plan:** feature 6
**Build attempt:** 1
**Branch:** feature/ce-207-ce-207-resources-blog-centre-2
**Status:** verified

Source ticket: `.esspi/run/ticket.md` (CE-207, Resources & Blog Centre).

## Goal

Give visitors a Resources & Blog Centre: a `/blog` landing page with featured, latest and popular articles and a searchable, filterable, sortable and paginated article grid whose state lives in the URL; dynamic `/blog/[slug]` article pages (table of contents, reading progress, related articles, article-specific SEO, friendly not-found); and a `/blog/saved` page for bookmarked articles persisted in `localStorage` and synchronised across cards and detail pages. Content is 14 original, general, informational articles held as typed local TypeScript data, separate from presentation. The existing site gets a Blog link in the header (desktop and mobile) and footer, and a Latest Articles section on the homepage. No CMS, API, authentication, payments or personal data. Existing service discovery and visit planning must not change.

## In scope

**Acceptance criteria (frozen; C-numbers are referenced by the plan and the delegation)**

- C1. Visitors can reach the Blog Centre from the desktop and the mobile navigation (header) and from the footer.
- C2. At least 12 articles exist (14 are built) across the four categories Eye Care, Eyewear, Lifestyle and Studio Updates, at least 3 per category.
- C3. Article search, category filtering, sorting (newest, oldest, reading time) and pagination work correctly, with a matching-article count and a clear-filters button.
- C4. The URL parameters `q`, `category`, `sort` and `page` preserve and restore search, filter, sort and page (direct load, refresh, back/forward).
- C5. Every article opens its own detail page at `/blog/<slug>`.
- C6. An invalid article URL shows a friendly not-found page (HTTP 404) with a way back to the Blog.
- C7. Each article page has an automatically generated table of contents whose links jump to the headings, and a reading progress indicator that tracks scrolling.
- C8. Related articles on a detail page are relevant (explicit relations first, then shared tags and category), never include the article itself, and have no duplicates.
- C9. Articles can be saved and removed from cards, from detail pages and from the saved page; the total number of saved articles is shown.
- C10. Saved articles persist after a browser refresh (`localStorage`) and stay in sync across all cards and the detail page.
- C11. The homepage shows a Latest Articles section with the three most recent articles and a "View all articles" link to `/blog`.
- C12. Each article page has its own SEO title and description (and a friendly title for an unknown slug).
- C13. All new pages work and look consistent (typography, spacing, colours) at desktop, tablet and mobile widths, with semantic HTML and keyboard navigation.
- C14. Existing functionality is unchanged: service discovery, visit planner, hero, existing URLs (`/?service=<id>#visit`) and their tests.
- C15. Focused automated tests cover every new functional area.
- C16. `npm run verify` passes.

**Blog landing page `/blog`**

- Featured article section (the one article flagged `featured`), Latest section (3 newest, excluding the featured one) and Popular section (3 highest `popularity`, excluding the featured one). These three sections are shown only when no search or category filter is active and the page is 1.
- "All articles" results area: responsive card grid (1 column on mobile, 2 on tablet, 3 on desktop). Each card shows the cover thumbnail, category, title, summary, publication date, estimated reading time and a save button; the title links to the detail page.
- Real-time search by title and summary (case-insensitive, trimmed, every typed word must appear in title or summary), category filter buttons (All, Eye Care, Eyewear, Lifestyle, Studio Updates, `aria-pressed`), sort select (Newest first, Oldest first, Reading time shortest first), result count in a polite live region ("14 articles", "1 article", "No articles found"), and a "Clear filters" button that resets search, category, sort and page (disabled while everything is already default).
- Pagination: 6 articles per page with Previous, Next and numbered page links (`nav aria-label="Pagination"`, `aria-current="page"`), driven by the `page` URL parameter. A page number beyond the last page shows the last page.
- Loading state: a static skeleton inside the `Suspense` boundary that wraps the client explorer (`role="status"`, accessible "Loading articles" text). Empty state: friendly message with a Clear filters button when nothing matches.
- A link "Saved articles (N)" to `/blog/saved`.
- URL state: `q`, `category` (category id), `sort` (`newest` | `oldest` | `reading-time`), `page`. Default values are omitted from the URL. Invalid values fall back to defaults. Changing search, category or sort resets `page` to 1. Other query parameters are not preserved.

**Article detail `/blog/[slug]`**

- Back to Blog link (top and bottom), category, `h1` title, summary, cover image with alt text, author name and role, publication date (`<time datetime>`), reading time, save button, tags.
- Body rendered from structured content blocks (headings h2/h3, paragraphs, lists, quotes) as plain text through React (no `dangerouslySetInnerHTML`, no HTML or Markdown parsing). Headings get stable `id` attributes and a `scroll-margin-top`.
- Table of contents (`nav aria-label="Table of contents"`) generated from the h2/h3 headings; links are in-page anchors.
- Reading progress indicator: fixed bar at the top of the viewport (`role="progressbar"`, `aria-label="Reading progress"`, `aria-valuemin/max/now`), updated on scroll and resize, 0 when server rendered, no animation under `prefers-reduced-motion`.
- Related articles section (up to 3 cards). A general-information note: "This article offers general information only and is not personal medical advice. For questions about your own eyes, speak with a qualified eye care professional."
- `generateStaticParams` for all slugs, `generateMetadata` with article title and summary, `notFound()` for unknown slugs, and a segment `not-found.tsx` with Header, Footer, friendly message and a link to the Blog.

**Saved articles `/blog/saved`**

- Save button on every card and on the detail page (toggle button with `aria-pressed`, visible text "Save" / "Saved"). On the saved page the card button reads "Remove" and removes the article.
- Saved page shows "N saved articles" (live region), the saved cards (most recently saved first), a loading state until `localStorage` has been read, and a friendly empty state with a link to browse articles.
- Persistence in `localStorage` key `cedarline.saved-articles.v1`; a single external store keeps every button and the saved page in sync in the same tab (and across tabs via the `storage` event). Storage that is missing or throws never crashes the UI (falls back to memory for the session).

**Content and data**

- 14 original articles: at least 3 per category (Eye Care 4, Eyewear 4, Lifestyle 3, Studio Updates 3), unique slugs (never `saved`), titles, summaries, publication dates (2026-01 to 2026-12, none after 2026-12-20, all distinct), authors (fictional studio staff), cover images (one SVG per article in `public/blog/covers/`), tags from one reusable vocabulary, explicit related slugs, `popularity` score, exactly one `featured`, and structured content with at least 3 h2 headings each. Lengths vary (roughly 350 to 900 words, at least 3 distinct reading times).
- Content is general and informational. No diagnoses, no treatment recommendations, no medical statistics, no claims about specific people.
- Reading time is calculated from content: words / 200 per minute, rounded up, minimum 1.

**Site integration**

- Header: Blog link in the main navigation (the nav already wraps on mobile). Existing in-page links become `/#services` and `/#visit` so they also work from blog pages.
- Footer: Blog link; footer tagline text unchanged. Footer in-page links become `/#services` and `/#visit`.
- Homepage: Latest Articles section after the Visit section (`id="articles"`), three newest article cards and a "View all articles" link to `/blog`.

## Out of scope

- CMS, external APIs, route handlers, server actions, authentication, accounts, payments, comments, newsletters, analytics, personal data collection.
- Real popularity analytics (popularity is an editorial score in the data), tag pages or tag filtering, article search by body text, RSS, sitemap, OpenGraph images, `metadataBase`.
- A hamburger menu (the existing wrapping nav is the mobile navigation), an active-page indicator in the header, sticky/active-section TOC highlighting.
- Changes to `app/globals.css`, `app/layout.tsx`, `package.json`, `next.config.ts`, the hero, service discovery, visit planner, `lib/catalog.ts`, `lib/discovery.ts`, `lib/plan-link.ts`, `lib/planner.ts`, `lib/visit.ts`, `tests/helpers/**` and every existing test file.
- New dependencies, DOM test libraries, Playwright or browser automation, `next/image` (SVG covers use plain `<img>`).

## Build loop

Follow `workflow.stepReview: feature` from `blueprint/config.json`: review once per feature, not per step. `workflow.checkpointCommits` is `disabled`; the user may choose a per-step checkpoint in `/implement`, never automatic. `/complete` makes the final feature commit.

Work test first for each logic step: write the failing test (RED), implement the minimum (GREEN), then tidy (REFACTOR) with all tests still passing. The contract sections of this spec are frozen once the plan is approved: later notes from the build belong under `## Notes for the AI`, never in the contract sections. A worker edits only the files it owns and never edits this spec; the lead ticks the step checkboxes after integration.

## Build steps

Work is split into a lead contract step, three worker slices (W1 `content` then W2 `listing` then W3 `detail`, W2 and W3 depend on earlier slices as stated) and lead-owned integration. Run `npm ci --ignore-scripts` first if `node_modules` is missing. Before writing code each worker reads the Next.js 16 docs under `node_modules/next/dist/docs/app/` (resolve from the main checkout when the worktree has no `node_modules`): `api-reference/file-conventions/dynamic-routes.md`, `not-found.md`, `api-reference/functions/generate-metadata.md`, `generate-static-params.md`, `use-search-params.md`, `use-router.md`, `getting-started/server-and-client-components.md`.

- [x] 1. Contracts (lead): create `lib/blog/types.ts` exactly as given under Data / contracts (types and constants only). *Done when:* `npm run typecheck` passes and the file contains no functions.

- [x] 2. Slice W1 "content" (worker; depends on step 1). Owns `lib/blog/content/**`, `lib/blog/logic/**`, `public/blog/covers/**`, `tests/blog-data-*.test.ts`. Data and logic only, no UI, no React.
  - Content (`lib/blog/content/`): `authors.ts` (3 fictional authors), `tags.ts` (the tag vocabulary), one source file per category (`eye-care.ts`, `eyewear.ts`, `lifestyle.ts`, `studio-updates.ts`) and `index.ts` exporting `articleSources`. 14 articles as specified under In scope. 14 SVG covers `public/blog/covers/<slug>.svg` (1200x630 viewBox, abstract shapes in the existing brand palette, no text, no external references).
  - Logic (`lib/blog/logic/`), exact exported surface in Data / contracts. Tests first in `tests/blog-data-*.test.ts` (for example `blog-data-content.test.ts`, `blog-data-query.test.ts`, `blog-data-url.test.ts`, `blog-data-related.test.ts`, `blog-data-toc.test.ts`).
  - *Done when:* `npm test` passes: content integrity (at least 12, exactly 14, at least 3 per category, unique slugs, slug pattern `[a-z0-9-]+` and never `saved`, valid ISO dates not in the future and unique, every `cover.src` file exists in `public/`, every tag in the vocabulary, every `related` slug exists and is not the article itself, exactly one `featured`, at least 3 h2 per article, at least 3 distinct reading times, no empty text); reading time (known word counts, rounding up, minimum 1, same content gives same result); search (title match, summary match, case, whitespace, multi-word AND, no match); category filter; the three sorts with ties and non-mutation; pagination (first, middle, last, clamped beyond last, empty result gives 1 page); count text singular, plural and zero; URL parse (valid, missing, invalid, arrays, huge or negative or non-numeric page, hostile `<script>` and `../` values) and serialize (defaults omitted, stable order, encoding) with a parse(serialize(x)) round trip; `updateBlogQuery` resets page unless given; related (explicit first, then tag/category score, no self, no duplicates, limit respected, deterministic ties, unknown slug gives empty); TOC (h2 and h3 in order, unique ids with duplicate headings, id characters safe); featured, latest, popular (limits, exclusions, ordering); `npm run typecheck` passes.

- [x] 3. Slice W2 "listing and saved" (worker; depends on step 1 and slice W1). Owns `lib/blog/saved/**`, `components/blog/shared/**`, `components/blog/listing/**`, `app/blog/page.tsx`, `app/blog/saved/**`, `tests/blog-list-*.test.ts`, `tests/blog-saved-*.test.ts`.
  - Saved logic (tests first in `tests/blog-saved-*.test.ts`): `lib/blog/saved/saved.ts` (pure: parse stored value, serialize, add, remove, toggle, prune against known slugs, cap), `lib/blog/saved/store.ts` (`createSavedStore(storage)` factory plus the browser singleton, subscribe, stable snapshots, `storage` event), `lib/blog/saved/use-saved-articles.ts` (`"use client"` hook over `useSyncExternalStore` with a server snapshot of `{ ready: false, slugs: [] }`). Exact surface in Data / contracts.
  - Shared components (`components/blog/shared/`): `article-card.tsx` (`ArticleCard`), `save-button.tsx` (`SaveButton`, `"use client"`), their CSS modules. Exact props in Data / contracts; W3 consumes both.
  - Listing (`components/blog/listing/`): a presentational `blog-listing-view.tsx` (`BlogListingView`, props and callbacks only, no `next/*` imports so it renders with `react-dom/server`), a `"use client"` container `blog-explorer.tsx` (`BlogExplorer`, derives the query from `useSearchParams()` through `parseBlogQuery`, mirrors the search text in local state so typing is never lost, updates the URL with `router.replace(..., { scroll: false })` through `updateBlogQuery`/`buildBlogHref`), `blog-skeleton.tsx`, `saved-articles.tsx` (`SavedArticles`, `"use client"`), `blog-listing.module.css`. `app/blog/page.tsx` is a server component (does not read `searchParams`, so the route stays static) that passes `getArticleSummaries()` to `<Suspense fallback={<BlogSkeleton />}><BlogExplorer articles={...} /></Suspense>` inside Header, `<main id="main">`, Footer, with `export const metadata` title "Blog | Cedarline Eye Studio". `app/blog/saved/page.tsx` does the same with `SavedArticles` and title "Saved articles | Cedarline Eye Studio".
  - Client bundles must not import `lib/blog/content/**` or `lib/blog/logic/articles.ts`; they receive `ArticleSummary[]` as props and import only `types`, `logic/query`, `logic/url-params` and `logic/format`.
  - *Done when:* `npm test` passes the saved tests (parse of null, malformed JSON, wrong version, wrong types, duplicates and oversize; add, remove, toggle, order, prune of unknown slugs; store persist and reload round trip with a fake storage; subscribers notified once per change; stable snapshot until changed; two readers stay in sync; throwing or missing storage tolerated) and the render tests with `renderToStaticMarkup` (card shows image alt, title link to `/blog/<slug>`, category, `<time>`, reading time, summary and a save button with `aria-pressed="false"`; listing view with results shows count, grid, pagination links with the right hrefs and `aria-current`, discovery sections only in the default state, empty state with Clear filters, Clear filters disabled in default state, skeleton has `role="status"`; saved view loading, empty and populated); `npm run typecheck` and `npm run build` pass; in `npm run dev`, `/blog` search, filters, sort, count, clear, pagination, back/forward and refresh behave as in In scope at desktop, tablet and mobile widths, and saving on `/blog` persists across refresh and appears on `/blog/saved`.

- [x] 4. Slice W3 "detail page and site integration" (worker; depends on step 1, slice W1 and slice W2 for `ArticleCard` and `SaveButton`). Owns `app/blog/[slug]/**`, `components/blog/detail/**`, `lib/blog/detail/**`, `components/latest-articles.tsx`, `components/latest-articles.module.css`, `components/header.tsx`, `components/header.module.css`, `components/footer.tsx`, `components/footer.module.css`, `app/page.tsx`, `tests/blog-detail-*.test.ts`, `tests/blog-site-*.test.ts`.
  - Logic (`lib/blog/detail/`, tests first): `reading-progress.ts` (`calculateReadingProgress`), `metadata.ts` (`buildArticleMetadata`, `buildNotFoundMetadata`). Exact surface in Data / contracts.
  - UI (`components/blog/detail/`): `article-body.tsx` (renders `ContentBlock[]` with heading ids from `getTableOfContents`), `table-of-contents.tsx`, `reading-progress.tsx` (`"use client"`; measures the article element on scroll and resize with a passive listener and `requestAnimationFrame`), `related-articles.tsx`, `article-header.tsx`, `article-detail.module.css`. `app/blog/[slug]/page.tsx` (server component, `params` is a `Promise`, `generateStaticParams`, `generateMetadata`, `notFound()`), `app/blog/[slug]/not-found.tsx` (own Header, Footer, `<main id="main">`).
  - Site: header gets `Blog` (`/blog`) and in-page links `/#services`, `/#visit` (including the Plan a visit button `/#visit`); footer gets `Blog` and `/#services`, `/#visit`, tagline untouched; `components/latest-articles.tsx` (server component, `getLatestArticles(3)`, `ArticleCard` ×3, "View all articles" link to `/blog`) added to `app/page.tsx` after `<Visit />`. Keep every edit to header, footer and the home page minimal so parallel tickets CE-205 and CE-206 merge cleanly.
  - *Done when:* `npm test` passes the detail and site tests (reading progress at top, middle, end, clamped, zero-height article and zero viewport; metadata title, description, tags, published time, unknown slug; render tests with `renderToStaticMarkup`: article body headings carry the same ids that the TOC links point to, lists and quotes render, text containing `<` and `&` is escaped; TOC nav and anchors; progress bar attributes; related section shows up to 3 cards and not the article itself; not-found markup contains the friendly message and `/blog` link; header and footer contain `/blog`, `/#services`, `/#visit` and the existing labels; latest-articles markup has exactly three cards in newest-first order and the `/blog` link; a loop over every slug confirms `getArticleBySlug` resolves and its detail view renders without throwing); `npm run typecheck` and `npm run build` pass, and the build output lists `/blog/[slug]` prerendered for all 14 slugs; in `npm run dev` `/blog/<slug>` shows cover, author, date, reading time, TOC links that jump to the headings, a progress bar that grows while scrolling, related articles, Back to Blog, the save button staying in sync with the cards, `/blog/not-a-real-slug` shows the friendly page with status 404, and the homepage service discovery and visit planner still behave as before.

- [x] 5. Integration (lead, after steps 2 to 4 are merged in order W1, W2, W3). Reconcile any interface mismatch, tick the checkboxes, run `npm run verify`. *Done when:* `npm run verify` passes (typecheck, all tests including the existing CE-204 tests, production build); a manual check at roughly 1280, 820 and 375 px widths of `/`, `/blog`, `/blog?category=eyewear&sort=oldest&page=1`, `/blog/<slug>`, `/blog/saved` and a bad slug is recorded in the review packet only if it was actually performed.

## Files / areas

Contract (lead): `lib/blog/types.ts`.

W1: `lib/blog/content/**`, `lib/blog/logic/**`, `public/blog/covers/**`, `tests/blog-data-*.test.ts`.

W2: `lib/blog/saved/**`, `components/blog/shared/**`, `components/blog/listing/**`, `app/blog/page.tsx`, `app/blog/saved/**`, `tests/blog-list-*.test.ts`, `tests/blog-saved-*.test.ts`.

W3: `app/blog/[slug]/**`, `components/blog/detail/**`, `lib/blog/detail/**`, `components/latest-articles.tsx`, `components/latest-articles.module.css`, `components/header.tsx`, `components/header.module.css`, `components/footer.tsx`, `components/footer.module.css`, `app/page.tsx`, `tests/blog-detail-*.test.ts`, `tests/blog-site-*.test.ts`.

Untouched: everything else, notably `app/globals.css`, `app/layout.tsx`, `package.json`, existing components, `lib/*.ts` outside `lib/blog/`, and all existing tests.

Repository conventions (verified): files in `lib/**` are plain `.ts` with explicit `.ts` extensions in relative imports and `import type` for types (tests import them directly under Node type stripping, so no enums, no parameter properties, no namespaces); components and app files use extensionless relative imports and one CSS module per area (`components/<name>.module.css`, new blog CSS lives in `components/blog/**` modules); tokens come from `app/globals.css` (`--ink --muted --page --paper --line --green --light-green --accent`, `.container`, `.button`, `.button-secondary`, `.eyebrow`, `.skip`); headings use Georgia, body Arial; breakpoints 820px, 640px and 420px; 44px minimum touch targets; focus ring is global. Render tests import `./helpers/tsx-hooks.ts` first and then load components with dynamic `import()`; the helper stubs `next/link` and CSS modules but not `next/navigation`, which is why containers that use router hooks are split from presentational views.

## Data / contracts

**`lib/blog/types.ts` (lead writes this verbatim; types and constants only).**

```ts
export const BLOG_PATH = "/blog";
export const SAVED_PATH = "/blog/saved";
export const PAGE_SIZE = 6;

export const CATEGORIES = [
  { id: "eye-care", label: "Eye Care" },
  { id: "eyewear", label: "Eyewear" },
  { id: "lifestyle", label: "Lifestyle" },
  { id: "studio-updates", label: "Studio Updates" },
] as const;
export type CategoryId = (typeof CATEGORIES)[number]["id"];
export type CategoryFilter = CategoryId | "all";

export const SORT_OPTIONS = [
  { id: "newest", label: "Newest first" },
  { id: "oldest", label: "Oldest first" },
  { id: "reading-time", label: "Reading time (shortest first)" },
] as const;
export type SortKey = (typeof SORT_OPTIONS)[number]["id"];

export interface BlogQuery {
  q: string;
  category: CategoryFilter;
  sort: SortKey;
  page: number; // 1-based
}
export const DEFAULT_QUERY: BlogQuery = { q: "", category: "all", sort: "newest", page: 1 };

export interface Author { id: string; name: string; role: string }
export interface ArticleCover { src: string; alt: string; width: number; height: number }

export type ContentBlock =
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; ordered: boolean; items: readonly string[] }
  | { type: "quote"; text: string; attribution?: string };

export interface ArticleSource {
  slug: string;
  title: string;
  summary: string;
  category: CategoryId;
  tags: readonly string[];
  publishedAt: string; // YYYY-MM-DD
  author: Author;
  cover: ArticleCover; // src is a site path such as "/blog/covers/<slug>.svg"
  featured?: boolean;
  popularity: number; // editorial score, higher is more popular
  related: readonly string[]; // slugs, ordered by relevance
  content: readonly ContentBlock[];
}
export interface Article extends ArticleSource { readingMinutes: number }
export type ArticleSummary = Omit<Article, "content" | "related">;

export interface TocEntry { id: string; text: string; level: 2 | 3 }
export interface PaginatedResult<T> {
  items: readonly T[];
  page: number; // clamped to 1..totalPages
  pageSize: number;
  totalItems: number;
  totalPages: number; // at least 1
}
```

**W1 module surface (W2 and W3 code against exactly this).**

- `lib/blog/content/index.ts`: `articleSources: readonly ArticleSource[]`. `authors.ts`: `authors`. `tags.ts`: `tags: readonly string[]`.
- `lib/blog/logic/reading-time.ts`: `WORDS_PER_MINUTE = 200`, `countWords(content: readonly ContentBlock[]): number`, `calculateReadingMinutes(content): number`.
- `lib/blog/logic/articles.ts` (server side only; client code must not import it): `getAllArticles(): readonly Article[]` (newest first, ties by slug), `getArticleBySlug(slug: string): Article | undefined` (exact match), `getAllSlugs(): string[]`, `toSummary(article: Article): ArticleSummary`, `getArticleSummaries(): ArticleSummary[]` (newest first), `getFeaturedArticle(): ArticleSummary`, `getLatestArticles(limit: number, options?: { excludeSlugs?: readonly string[] }): ArticleSummary[]`, `getPopularArticles(limit, options?)` (popularity desc, then newest), `articleHref(slug: string): string` (`/blog/<slug>`).
- `lib/blog/logic/query.ts` (safe for client use): `normalizeSearchText(text: string): string`, `matchesSearch(article: Pick<ArticleSummary, "title" | "summary">, q: string): boolean`, `filterArticles<T extends ArticleSummary>(list: readonly T[], query: Pick<BlogQuery, "q" | "category">): T[]`, `sortArticles<T extends ArticleSummary>(list, sort: SortKey): T[]` (non-mutating; newest = date desc then slug; oldest = date asc then slug; reading-time = shortest first then newest), `queryArticles(list, query: BlogQuery): ArticleSummary[]` (filter then sort, not paginated), `paginate<T>(items: readonly T[], page: number, pageSize?: number): PaginatedResult<T>`, `formatResultCount(count: number): string` ("No articles found", "1 article", "N articles"), `isDefaultQuery(query: BlogQuery): boolean`.
- `lib/blog/logic/url-params.ts` (safe for client use): `parseBlogQuery(params: { get(name: string): string | null } | Record<string, string | string[] | undefined>): BlogQuery`, `serializeBlogQuery(query: BlogQuery): string` (no leading `?`; order `q`, `category`, `sort`, `page`; defaults omitted), `buildBlogHref(query: BlogQuery): string` (`/blog` or `/blog?...`), `updateBlogQuery(query: BlogQuery, patch: Partial<BlogQuery>): BlogQuery` (resets `page` to 1 unless the patch contains `page`).
- `lib/blog/logic/related.ts`: `getRelatedArticles(slug: string, limit?: number): ArticleSummary[]` (default 3; explicit `related` first in given order, then candidates by score `2 * shared tags + (same category ? 1 : 0)` descending, score 0 excluded, ties newest then slug).
- `lib/blog/logic/toc.ts` (safe for client use): `slugifyHeading(text: string): string`, `getTableOfContents(content: readonly ContentBlock[]): TocEntry[]` (document order, ids unique with `-2`, `-3` suffixes on duplicates; the body renderer assigns ids by walking the headings in the same order).
- `lib/blog/logic/format.ts` (safe for client use): `formatPublishedDate(iso: string): string` (en-US, long month, `timeZone: "UTC"`, so server and client agree), `formatReadingTime(minutes: number): string` ("5 min read"), `getCategoryLabel(id: CategoryId): string`.

**W2 module and component surface (W3 codes against exactly this).**

- `lib/blog/saved/saved.ts`: `SAVED_STORAGE_KEY = "cedarline.saved-articles.v1"`, `MAX_SAVED = 100`, `parseSaved(raw: string | null): string[]`, `serializeSaved(slugs: readonly string[]): string`, `addSaved`, `removeSaved`, `toggleSaved(slugs, slug): string[]`, `pruneSaved(slugs, knownSlugs: readonly string[]): string[]`.
- Stored value: JSON `{"version":1,"slugs":["<slug>", ...]}`, slugs in the order saved (oldest first, the saved page displays newest first). Anything else (null, bad JSON, other version, wrong types) parses to `[]`; duplicates and non-strings are dropped; capped at `MAX_SAVED`. No personal data is stored.
- `lib/blog/saved/store.ts`: `createSavedStore(storage: { getItem(k: string): string | null; setItem(k: string, v: string): void } | null)`, returning `{ subscribe(listener): () => void; getSnapshot(): SavedSnapshot; getServerSnapshot(): SavedSnapshot; toggle(slug): void; remove(slug): void }` with `SavedSnapshot = { ready: boolean; slugs: readonly string[] }`; the snapshot object is referentially stable until the saved list changes; the server snapshot is the constant `{ ready: false, slugs: [] }`. A throwing or missing storage keeps the list in memory.
- `lib/blog/saved/use-saved-articles.ts` (`"use client"`): `useSavedArticles(): { ready: boolean; slugs: readonly string[]; isSaved(slug: string): boolean; toggle(slug: string): void; remove(slug: string): void }`.
- `components/blog/shared/article-card.tsx`: `ArticleCard({ article, headingLevel = 3, saveMode = "toggle", priority = false }: { article: ArticleSummary; headingLevel?: 2 | 3 | 4; saveMode?: "toggle" | "remove"; priority?: boolean })`. A server-compatible component that renders an `<article>` containing the cover `<img>` (`alt` from data, `width`/`height`, `loading="lazy"` unless `priority`), category, title link, summary, `<time>`, reading time and a `SaveButton`.
- `components/blog/shared/save-button.tsx`: `SaveButton({ slug, title, mode = "toggle" }: { slug: string; title: string; mode?: "toggle" | "remove" })` (`"use client"`). A native `<button type="button">`. Toggle mode: visible text "Save" / "Saved", fixed `aria-label="Save article: <title>"` and `aria-pressed` carrying the state. Remove mode: visible text "Remove", `aria-label="Remove <title> from saved articles"`, no `aria-pressed`. The server render shows the unsaved toggle state.

**W3 module surface.**

- `lib/blog/detail/reading-progress.ts`: `calculateReadingProgress(input: { scrollY: number; articleTop: number; articleHeight: number; viewportHeight: number }): number`, an integer 0 to 100; `articleTop` is the article's offset from the document top, progress is `(scrollY + viewportHeight - articleTop) / articleHeight` clamped, 0 for non-finite or non-positive heights.
- `lib/blog/detail/metadata.ts`: `buildArticleMetadata(article: Article | undefined): Metadata` (title `<article title> | Cedarline Eye Studio`, description = summary, `keywords` = tags, `openGraph` `{ type: "article", title, description, publishedTime, authors: [author name] }`, no images, no canonical; for `undefined` returns title `Article not found | Cedarline Eye Studio` with a short description).

**Routing.** `/blog/saved` is a static segment and wins over `[slug]`; therefore no article may use the slug `saved` (tested). Unknown slugs call `notFound()`; the default `dynamicParams` stays true.

**Persisted data and boundaries.** The only persisted data is the saved-slug list above, in `localStorage`, read after hydration through `useSyncExternalStore` (no hydration mismatch: server and first client render use the `ready: false` snapshot). Stale slugs that no longer exist are ignored for display and the count. All article text is plain text rendered by React escaping; URL parameters are parsed defensively (unknown values fall back to defaults, never thrown) and always re-encoded with `URLSearchParams` when serialised. There is no network, authentication or tenant boundary.

## Testing

- Runner: `npm test` (`node --test tests/*.test.ts`). New files are named `tests/blog-data-*.test.ts` (W1), `tests/blog-list-*.test.ts` and `tests/blog-saved-*.test.ts` (W2), `tests/blog-detail-*.test.ts` and `tests/blog-site-*.test.ts` (W3) so the glob picks them up and ownership stays disjoint. Existing tests must keep passing untouched.
- Logic that needs a test (RED to GREEN to REFACTOR): reading time, search, filter, sort, pagination, URL parse and serialize, related selection, TOC extraction, featured/latest/popular selection, content integrity (W1); saved list parse, mutate, prune and store sync, persistence with a fake storage (W2); reading progress and metadata building (W3).
- Component evidence without new dependencies: presentational components and server components rendered with `react-dom/server` `renderToStaticMarkup` through `tests/helpers/tsx-hooks.ts` (as `tests/render.test.ts` does). Containers using `next/navigation` hooks are covered by `npm run build` and manual checks, not by unit tests.
- Verification gates: `npm run typecheck`, `npm test`, `npm run build`, then `npm run verify`. Browser-level checks (keyboard order, scrolling, progress bar, responsive layouts, localStorage persistence across a real refresh) are manual with `npm run dev`; no browser runner exists, so none is claimed unless performed.

## Notes for the AI

- Next.js 16.5.3 specifics (verified in the bundled docs): `params` and `searchParams` are Promises (`const { slug } = await params`); `generateMetadata` receives the same Promise props and may call `notFound()`; `useSearchParams` in a prerendered route must sit inside a `<Suspense>` boundary; Client Components cannot export metadata; `notFound()` plus a segment `not-found.tsx` renders the 404 UI and returns status 404 before streaming starts. The `/blog` page must not read `searchParams` in the server component.
- `.tsx` files use the automatic JSX runtime (no `import React`). Add `"use client"` only to hooks, event handlers and browser APIs (explorer, saved page, save button, reading progress). Everything else stays a server component.
- No dynamic `new Date()` in render paths that affect markup; format dates only from article data with `timeZone: "UTC"`.
- Reuse the existing look: card style from `components/services.module.css` (paper background, `--line` border, 8px radius), `.container`, `.button`, `.eyebrow`. Do not edit `app/globals.css`.
- Accessibility: one `h1` per page; card titles use the `headingLevel` prop so levels do not skip; every control has a visible label or `aria-label`; counts and saved totals are in `aria-live="polite"` regions; focus is never trapped; interactive targets are at least 44px; reduced motion removes progress and smooth-scroll animation.
- Attempt history: earlier CE-207 attempts on other branches (`feature/ce-207-ce-207-resources-blog-centre`, `worker/ce-207/*`) were abandoned or are unmerged. Do not copy from or rebase onto them; they are not decisions.
- Merge hazards: CE-205 (hero copy) and CE-206 (footer "Back to top" and tagline) are separate tickets that may touch `components/footer.tsx`; keep the footer edit to the nav links only.
- Later notes from the build go here, not into the contract sections above.
- Built as a split ticket: contract step by the lead, then slices W1 (content), W2 (listing and saved) and W3 (detail and site integration) integrated in that order.
- Final `npm run verify` passed: typecheck clean, 421 tests pass, production build lists `/blog/[slug]` prerendered for all 14 slugs. Independent verification passed; one P3 finding was rejected.
- Not performed: the manual browser check of step 5 (widths of roughly 1280, 820 and 375 px for `/`, `/blog`, `/blog?category=eyewear&sort=oldest&page=1`, `/blog/<slug>`, `/blog/saved` and a bad slug), and real-browser behaviour of `localStorage` across a refresh, scrolling progress and keyboard order. The browser-level checks are left to the developer in the preview.


<!-- blueprint:completion {"schemaVersion":2,"specBytes":35270,"specSha256":"67cebe093084b480e832d0491478634aeb674753e6affa40602920fe1e76e2cd","branch":"refs/heads/feature/ce-207-ce-207-resources-blog-centre-2","head":"9c46497af40fce6faf6227fd85c4a7ad3850fa42","baseRef":"refs/heads/main","baseCommit":"d4cb2f2309448b7ba40e98d62ac1bda1f9bcde73","sourceTree":"06a6736b3f89b2873f04d99784e647c561f76ae9","landing":"pull-request","absentOptional":[]} -->

## Try it now

Run or do:

Run `npm run dev`, open http://localhost:3000/blog?category=eyewear&sort=oldest and look at the results area.

Expected:

The result count reads "4 articles", the Eyewear filter button is pressed, the sort select shows "Oldest first", the first card is "Choosing Frames for Your Face Shape", and the Latest and Popular sections are not shown. The address keeps `category=eyewear&sort=oldest` after a refresh.

This proves:

The Blog listing reads category and sort state from the URL and filters and orders the articles accordingly. It does not show saved articles persisting across a refresh, the article detail page or the responsive layout.
