import { getFrameById } from "./lookup.ts";

export const SAVED_FRAMES_KEY = "cedarline.eyewear.saved.v1";
export const COMPARE_FRAMES_KEY = "cedarline.eyewear.compare.v1";

const STORAGE_VERSION = 1;

export type AddResult = "added" | "duplicate" | "limit" | "unknown";

// Keeps order; drops non-strings, unknown ids and duplicates; keeps the first `max`.
function sanitize(values: readonly unknown[], max: number): string[] {
  const ids = new Set<string>();
  for (const value of values) {
    if (typeof value === "string" && getFrameById(value) !== undefined) {
      ids.add(value);
    }
  }
  return [...ids].slice(0, max);
}

export function parseFrameIds(raw: string | null, max = Infinity): string[] {
  if (raw === null) {
    return [];
  }
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return [];
  }
  if (typeof value !== "object" || value === null) {
    return [];
  }
  const record = value as { version?: unknown; ids?: unknown };
  if (record.version !== STORAGE_VERSION || !Array.isArray(record.ids)) {
    return [];
  }
  return sanitize(record.ids, max);
}

export function serializeFrameIds(ids: readonly string[], max = Infinity): string {
  return JSON.stringify({ version: STORAGE_VERSION, ids: sanitize(ids, max) });
}

export function addFrameId(
  ids: readonly string[],
  id: string,
  max = Infinity,
): { ids: string[]; result: AddResult } {
  if (getFrameById(id) === undefined) {
    return { ids: [...ids], result: "unknown" };
  }
  if (ids.includes(id)) {
    return { ids: [...ids], result: "duplicate" };
  }
  if (ids.length >= max) {
    return { ids: [...ids], result: "limit" };
  }
  return { ids: [...ids, id], result: "added" };
}

export function removeFrameId(ids: readonly string[], id: string): string[] {
  return ids.filter((existing) => existing !== id);
}
