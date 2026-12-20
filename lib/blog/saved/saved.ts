export const SAVED_STORAGE_KEY = "cedarline.saved-articles.v1";
export const MAX_SAVED = 100;

const STORAGE_VERSION = 1;

// Keeps order, drops non-strings, empty strings and duplicates, and caps the list
// at MAX_SAVED by dropping the oldest entries (the list is oldest first).
function sanitize(values: readonly unknown[]): string[] {
  const seen = new Set<string>();
  const slugs: string[] = [];
  for (const value of values) {
    if (typeof value === "string" && value !== "" && !seen.has(value)) {
      seen.add(value);
      slugs.push(value);
    }
  }
  return slugs.length > MAX_SAVED ? slugs.slice(slugs.length - MAX_SAVED) : slugs;
}

export function parseSaved(raw: string | null): string[] {
  if (raw === null) {
    return [];
  }
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return [];
  }
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return [];
  }
  const record = value as { version?: unknown; slugs?: unknown };
  if (record.version !== STORAGE_VERSION || !Array.isArray(record.slugs)) {
    return [];
  }
  return sanitize(record.slugs);
}

export function serializeSaved(slugs: readonly string[]): string {
  return JSON.stringify({ version: STORAGE_VERSION, slugs: sanitize(slugs) });
}

export function addSaved(slugs: readonly string[], slug: string): string[] {
  if (slugs.includes(slug)) {
    return [...slugs];
  }
  return sanitize([...slugs, slug]);
}

export function removeSaved(slugs: readonly string[], slug: string): string[] {
  return slugs.filter((saved) => saved !== slug);
}

export function toggleSaved(slugs: readonly string[], slug: string): string[] {
  return slugs.includes(slug) ? removeSaved(slugs, slug) : addSaved(slugs, slug);
}

export function pruneSaved(slugs: readonly string[], knownSlugs: readonly string[]): string[] {
  const known = new Set(knownSlugs);
  return slugs.filter((slug) => known.has(slug));
}
