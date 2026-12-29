import { formatFrameCount } from "../../../lib/eyewear/format";
import { CATEGORIES, COLOURS, SHAPES } from "../../../lib/eyewear/types";
import type { Frame } from "../../../lib/eyewear/types";
import { FrameCard } from "../shared/frame-card";
import shared from "../shared/shared.module.css";
import styles from "./eyewear-listing.module.css";
import { SORT_OPTIONS, isDefaultQuery, isReversedPriceRange } from "./query";
import type { FrameQuery } from "./query";

export const SEARCH_INPUT_ID = "eyewear-search";

export interface EyewearViewProps {
  query: FrameQuery;
  frames: readonly Frame[];
  onChange: (changes: Partial<FrameQuery>) => void;
  onClear: () => void;
  // Changes on every clear, so number inputs also drop text the browser could not parse.
  resetKey?: number;
}

interface SelectFieldProps {
  id: string;
  label: string;
  value: string;
  options: readonly { id: string; label: string }[];
  allLabel?: string;
  onSelect: (value: string) => void;
}

function SelectField({ id, label, value, options, allLabel, onSelect }: SelectFieldProps) {
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      <select id={id} className={styles.control} value={value} onChange={(event) => onSelect(event.target.value)}>
        {allLabel === undefined ? null : <option value="all">{allLabel}</option>}
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

interface PriceFieldProps {
  id: string;
  label: string;
  value: string;
  onType: (value: string) => void;
}

function PriceField({ id, label, value, onType }: PriceFieldProps) {
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        className={styles.control}
        type="number"
        min="0"
        step="1"
        inputMode="numeric"
        value={value}
        onChange={(event) => onType(event.target.value)}
      />
    </div>
  );
}

export function EyewearView({ query, frames, onChange, onClear, resetKey = 0 }: EyewearViewProps) {
  return (
    <>
      <div className={styles.controls} role="search" aria-label="Search and filter frames">
        <div className={`${styles.field} ${styles.search}`}>
          <label className={styles.label} htmlFor={SEARCH_INPUT_ID}>
            Search by name
          </label>
          <input
            id={SEARCH_INPUT_ID}
            className={styles.control}
            type="search"
            autoComplete="off"
            value={query.search}
            onChange={(event) => onChange({ search: event.target.value })}
          />
        </div>
        <SelectField
          id="eyewear-category"
          label="Category"
          value={query.category}
          options={CATEGORIES}
          allLabel="All categories"
          onSelect={(value) => onChange({ category: value as FrameQuery["category"] })}
        />
        <SelectField
          id="eyewear-shape"
          label="Shape"
          value={query.shape}
          options={SHAPES}
          allLabel="All shapes"
          onSelect={(value) => onChange({ shape: value as FrameQuery["shape"] })}
        />
        <SelectField
          id="eyewear-colour"
          label="Colour"
          value={query.colour}
          options={COLOURS}
          allLabel="All colours"
          onSelect={(value) => onChange({ colour: value as FrameQuery["colour"] })}
        />
        <PriceField
          key={`min-${resetKey}`}
          id="eyewear-min-price"
          label="Minimum price ($)"
          value={query.minPrice}
          onType={(minPrice) => onChange({ minPrice })}
        />
        <PriceField
          key={`max-${resetKey}`}
          id="eyewear-max-price"
          label="Maximum price ($)"
          value={query.maxPrice}
          onType={(maxPrice) => onChange({ maxPrice })}
        />
        <SelectField
          id="eyewear-sort"
          label="Sort by"
          value={query.sort}
          options={SORT_OPTIONS}
          onSelect={(value) => onChange({ sort: value as FrameQuery["sort"] })}
        />
        <button
          type="button"
          className={`${shared.button} ${styles.clear}`}
          disabled={isDefaultQuery(query)}
          onClick={onClear}
        >
          Clear filters
        </button>
      </div>

      <p className={shared.count} role="status">
        {formatFrameCount(frames.length)}
      </p>

      {frames.length === 0 ? (
        <div className={shared.empty}>
          <h2 className={styles.emptyTitle}>No frames match</h2>
          <p>
            {isReversedPriceRange(query)
              ? "The minimum price is higher than the maximum price. Change the price range or clear the filters."
              : "Try a different search or fewer filters."}
          </p>
          <button type="button" className={shared.button} onClick={onClear}>
            Clear filters
          </button>
        </div>
      ) : (
        <>
          <h2 className={styles.visuallyHidden}>Frames</h2>
          <ul className={shared.grid}>
            {frames.map((frame, index) => (
              <li key={frame.id}>
                <FrameCard frame={frame} priority={index < 3} />
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
