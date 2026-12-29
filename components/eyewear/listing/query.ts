import type { CategoryId, ColourId, Frame, ShapeId } from "../../../lib/eyewear/types.ts";

export const SORT_OPTIONS = [
  { id: "name-asc", label: "Name A to Z" },
  { id: "name-desc", label: "Name Z to A" },
  { id: "price-asc", label: "Price low to high" },
  { id: "price-desc", label: "Price high to low" },
] as const;

export type SortKey = (typeof SORT_OPTIONS)[number]["id"];

export interface FrameQuery {
  search: string;
  category: CategoryId | "all";
  shape: ShapeId | "all";
  colour: ColourId | "all";
  minPrice: string; // as typed
  maxPrice: string; // as typed
  sort: SortKey;
}

export const DEFAULT_QUERY: Readonly<FrameQuery> = Object.freeze({
  search: "",
  category: "all",
  shape: "all",
  colour: "all",
  minPrice: "",
  maxPrice: "",
  sort: "name-asc",
});

// Blank, negative or non-numeric text means "no bound".
export function parsePrice(text: string): number | undefined {
  const value = text.trim() === "" ? NaN : Number(text);
  return Number.isFinite(value) && value >= 0 ? value : undefined;
}

export function isReversedPriceRange(query: FrameQuery): boolean {
  const min = parsePrice(query.minPrice);
  const max = parsePrice(query.maxPrice);
  return min !== undefined && max !== undefined && min > max;
}

export function isDefaultQuery(query: FrameQuery): boolean {
  return (Object.keys(DEFAULT_QUERY) as (keyof FrameQuery)[]).every((key) => query[key] === DEFAULT_QUERY[key]);
}

function compareNames(a: Frame, b: Frame): number {
  return a.name.localeCompare(b.name, "en");
}

const COMPARATORS: Record<SortKey, (a: Frame, b: Frame) => number> = {
  "name-asc": compareNames,
  "name-desc": (a, b) => compareNames(b, a),
  "price-asc": (a, b) => a.price - b.price || compareNames(a, b),
  "price-desc": (a, b) => b.price - a.price || compareNames(a, b),
};

// Returns a new list; every filter must match.
export function queryFrames(frames: readonly Frame[], query: FrameQuery): Frame[] {
  const words = query.search.toLowerCase().split(/\s+/).filter(Boolean);
  const min = parsePrice(query.minPrice) ?? 0;
  const max = parsePrice(query.maxPrice) ?? Infinity;
  return frames
    .filter((frame) => {
      const name = frame.name.toLowerCase();
      return (
        words.every((word) => name.includes(word)) &&
        (query.category === "all" || frame.category === query.category) &&
        (query.shape === "all" || frame.shape === query.shape) &&
        (query.colour === "all" || frame.colours.includes(query.colour)) &&
        frame.price >= min &&
        frame.price <= max
      );
    })
    .sort(COMPARATORS[query.sort]);
}
