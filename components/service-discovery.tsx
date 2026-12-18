"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { services } from "../lib/catalog";
import {
  DEFAULT_DISCOVERY,
  MAX_COMPARE,
  discoverServices,
  formatResultCount,
  getComparedServices,
  parseCategory,
  parseSort,
  toggleCompare,
  type CategoryFilter,
  type SortKey,
} from "../lib/discovery";
import { buildPlanHref } from "../lib/plan-link";
import { ServiceCompare } from "./service-compare";
import styles from "./services.module.css";

const categoryOptions: readonly { value: CategoryFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "Examination", label: "Examination" },
  { value: "Eyewear", label: "Eyewear" },
];

const sortOptions: readonly { value: SortKey; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "name", label: "Name A to Z" },
  { value: "duration", label: "Duration" },
];

const COMPARE_FULL_MESSAGE = `You can compare up to ${MAX_COMPARE} services. Remove one to choose another.`;

export function ServiceDiscovery() {
  const searchId = useId();
  const sortId = useId();
  const [category, setCategory] = useState<CategoryFilter>(DEFAULT_DISCOVERY.category);
  const [query, setQuery] = useState(DEFAULT_DISCOVERY.query);
  const [sort, setSort] = useState<SortKey>(DEFAULT_DISCOVERY.sort);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [blocked, setBlocked] = useState(false);

  const results = discoverServices(services, { category, query, sort });
  const compared = getComparedServices(compareIds);
  const compareFull = compareIds.length >= MAX_COMPARE;

  function resetFilters() {
    setCategory(DEFAULT_DISCOVERY.category);
    setQuery(DEFAULT_DISCOVERY.query);
    setSort(DEFAULT_DISCOVERY.sort);
  }

  function handleToggle(id: string) {
    const next = toggleCompare(compareIds, id);
    setCompareIds(next.ids);
    setBlocked(next.blocked);
  }

  function clearCompare() {
    setCompareIds([]);
    setBlocked(false);
  }

  return (
    <>
      <div className={styles.controls}>
        <div className={styles.field}>
          <span className={styles.label} id={`${searchId}-category`}>
            Category
          </span>
          <div className={styles.filters} role="group" aria-labelledby={`${searchId}-category`}>
            {categoryOptions.map((option) => (
              <button
                type="button"
                key={option.value}
                className={styles.filter}
                aria-pressed={category === option.value}
                onClick={() => setCategory(parseCategory(option.value))}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={searchId}>
            Search services
          </label>
          <input
            id={searchId}
            className={styles.input}
            type="search"
            value={query}
            placeholder="Try frame or exam"
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={sortId}>
            Sort by
          </label>
          <select
            id={sortId}
            className={styles.select}
            value={sort}
            onChange={(event) => setSort(parseSort(event.target.value))}
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className={styles.count} aria-live="polite">
        {formatResultCount(results.length)}
      </p>

      <ServiceCompare
        compared={compared}
        message={blocked || compareFull ? COMPARE_FULL_MESSAGE : null}
        onClear={clearCompare}
      />

      {results.length === 0 ? (
        <div className={styles.empty}>
          <p>No services match your search. Try a different word or clear the filters.</p>
          <button type="button" className={styles.resetButton} onClick={resetFilters}>
            Reset filters
          </button>
        </div>
      ) : (
        <div className={styles.grid}>
          {results.map((service) => {
            const checked = compareIds.includes(service.id);
            return (
              <article className={styles.card} key={service.id}>
                <p className={styles.category}>{service.category}</p>
                <h3>{service.title}</h3>
                <p>{service.summary}</p>
                <span className={styles.duration}>{service.minutes} min</span>
                <div className={styles.actions}>
                  <Link className={styles.planLink} href={buildPlanHref(service.id)}>
                    Plan this visit
                  </Link>
                  <label className={styles.compareLabel}>
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={compareFull && !checked}
                      onChange={() => handleToggle(service.id)}
                    />
                    <span>Compare {service.title}</span>
                  </label>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
