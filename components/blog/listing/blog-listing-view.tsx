import { useId } from "react";
import type { MouseEvent } from "react";
import { formatResultCount, isDefaultQuery, paginate, queryArticles } from "../../../lib/blog/logic/query";
import { buildBlogHref } from "../../../lib/blog/logic/url-params";
import { CATEGORIES, SAVED_PATH, SORT_OPTIONS } from "../../../lib/blog/types";
import type { ArticleSummary, BlogQuery, CategoryFilter, SortKey } from "../../../lib/blog/types";
import { ArticleCard } from "../shared/article-card";
import { getDiscoverySections, getPageItems } from "./listing-helpers";
import styles from "./blog-listing.module.css";

export interface BlogListingViewProps {
  articles: readonly ArticleSummary[];
  query: BlogQuery;
  searchText: string;
  savedCount: number;
  onSearchChange(text: string): void;
  onCategoryChange(category: CategoryFilter): void;
  onSortChange(sort: SortKey): void;
  onClear(): void;
  onPageChange(page: number): void;
}

const CATEGORY_OPTIONS: readonly { id: CategoryFilter; label: string }[] = [
  { id: "all", label: "All" },
  ...CATEGORIES,
];

const MAX_SEARCH_LENGTH = 100;

function CardGrid({ items, priorityFirst = false }: { items: readonly ArticleSummary[]; priorityFirst?: boolean }) {
  return (
    <div className={styles.grid}>
      {items.map((article, index) => (
        <ArticleCard key={article.slug} article={article} priority={priorityFirst && index === 0} />
      ))}
    </div>
  );
}

export function BlogListingView({
  articles,
  query,
  searchText,
  savedCount,
  onSearchChange,
  onCategoryChange,
  onSortChange,
  onClear,
  onPageChange,
}: BlogListingViewProps) {
  const searchId = useId();
  const sortId = useId();
  const categoryLabelId = useId();

  const results = queryArticles(articles, query);
  const page = paginate(results, query.page);
  const current: BlogQuery = { ...query, page: page.page };
  const showDiscovery = query.q === "" && query.category === "all" && page.page === 1;
  const discovery = showDiscovery ? getDiscoverySections(articles) : null;
  const pristine = isDefaultQuery(query) && searchText === "";

  function pageHref(target: number): string {
    return buildBlogHref({ ...current, page: target });
  }

  function handlePageClick(event: MouseEvent<HTMLAnchorElement>, target: number) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    onPageChange(target);
  }

  return (
    <div className={styles.explorer}>
      <p className={styles.savedLink}>
        <a href={SAVED_PATH}>Saved articles ({savedCount})</a>
      </p>

      <div className={styles.controls}>
        <div className={styles.field}>
          <span className={styles.label} id={categoryLabelId}>
            Category
          </span>
          <div className={styles.filters} role="group" aria-labelledby={categoryLabelId}>
            {CATEGORY_OPTIONS.map((option) => (
              <button
                type="button"
                key={option.id}
                className={styles.filter}
                aria-pressed={query.category === option.id}
                onClick={() => onCategoryChange(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={searchId}>
            Search articles
          </label>
          <input
            id={searchId}
            className={styles.input}
            type="search"
            value={searchText}
            maxLength={MAX_SEARCH_LENGTH}
            placeholder="Try glasses or screens"
            autoComplete="off"
            onChange={(event) => onSearchChange(event.target.value)}
          />
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={sortId}>
            Sort by
          </label>
          <select
            id={sortId}
            className={styles.select}
            value={query.sort}
            onChange={(event) => onSortChange(event.target.value as SortKey)}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <button type="button" className={styles.clearButton} disabled={pristine} onClick={onClear}>
          Clear filters
        </button>
      </div>

      {discovery?.featured && (
        <section className={styles.section} aria-labelledby="featured-title">
          <h2 id="featured-title" className={styles.sectionTitle}>
            Featured article
          </h2>
          <div className={styles.featured}>
            <ArticleCard article={discovery.featured} priority />
          </div>
        </section>
      )}
      {discovery && discovery.latest.length > 0 && (
        <section className={styles.section} aria-labelledby="latest-title">
          <h2 id="latest-title" className={styles.sectionTitle}>
            Latest articles
          </h2>
          <CardGrid items={discovery.latest} />
        </section>
      )}
      {discovery && discovery.popular.length > 0 && (
        <section className={styles.section} aria-labelledby="popular-title">
          <h2 id="popular-title" className={styles.sectionTitle}>
            Popular articles
          </h2>
          <CardGrid items={discovery.popular} />
        </section>
      )}

      <section id="all-articles" className={styles.section} aria-labelledby="all-articles-title">
        <h2 id="all-articles-title" className={styles.sectionTitle}>
          All articles
        </h2>
        <p className={styles.count} aria-live="polite" aria-atomic="true">
          {formatResultCount(page.totalItems)}
        </p>

        {page.totalItems === 0 ? (
          <div className={styles.empty}>
            <p>No articles match your search. Try different words or clear the filters.</p>
            <button type="button" className={styles.clearButton} onClick={onClear}>
              Clear filters
            </button>
          </div>
        ) : (
          <CardGrid items={page.items} />
        )}

        {page.totalPages > 1 && (
          <nav className={styles.pagination} aria-label="Pagination">
            <ul>
              <li>
                {page.page > 1 ? (
                  <a
                    className={styles.pageLink}
                    href={pageHref(page.page - 1)}
                    rel="prev"
                    onClick={(event) => handlePageClick(event, page.page - 1)}
                  >
                    Previous
                  </a>
                ) : (
                  <span className={`${styles.pageLink} ${styles.pageDisabled}`} aria-hidden="true">
                    Previous
                  </span>
                )}
              </li>
              {getPageItems(page.page, page.totalPages).map((item, index) => (
                <li key={item === "ellipsis" ? `gap-${index}` : item}>
                  {item === "ellipsis" ? (
                    <span className={styles.pageGap} aria-hidden="true">
                      &hellip;
                    </span>
                  ) : (
                    <a
                      className={styles.pageLink}
                      href={pageHref(item)}
                      aria-current={item === page.page ? "page" : undefined}
                      aria-label={`Page ${item}`}
                      onClick={(event) => handlePageClick(event, item)}
                    >
                      {item}
                    </a>
                  )}
                </li>
              ))}
              <li>
                {page.page < page.totalPages ? (
                  <a
                    className={styles.pageLink}
                    href={pageHref(page.page + 1)}
                    rel="next"
                    onClick={(event) => handlePageClick(event, page.page + 1)}
                  >
                    Next
                  </a>
                ) : (
                  <span className={`${styles.pageLink} ${styles.pageDisabled}`} aria-hidden="true">
                    Next
                  </span>
                )}
              </li>
            </ul>
          </nav>
        )}
      </section>
    </div>
  );
}
