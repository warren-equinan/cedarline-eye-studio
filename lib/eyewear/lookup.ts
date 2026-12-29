import { FRAMES } from "./catalog.ts";
import { EYEWEAR_PATH } from "./types.ts";
import type { Frame } from "./types.ts";

const BY_ID = new Map(FRAMES.map((frame) => [frame.id, frame]));
const BY_SLUG = new Map(FRAMES.map((frame) => [frame.slug, frame]));

export function getFrameById(id: string): Frame | undefined {
  return BY_ID.get(id);
}

export function getFrameBySlug(slug: string): Frame | undefined {
  return BY_SLUG.get(slug);
}

export function getAllFrameSlugs(): string[] {
  return FRAMES.map((frame) => frame.slug);
}

export function getFramesByIds(ids: readonly string[]): Frame[] {
  return [...new Set(ids)].flatMap((id) => BY_ID.get(id) ?? []);
}

export function getFeaturedFrames(limit = 3): Frame[] {
  return FRAMES.filter((frame) => frame.featured).slice(0, limit);
}

export function getRelatedFrames(slug: string, limit = 3): Frame[] {
  const source = BY_SLUG.get(slug);
  if (source === undefined) {
    return [];
  }
  const score = (frame: Frame) =>
    (frame.category === source.category ? 2 : 0) + (frame.shape === source.shape ? 1 : 0);
  const distance = (frame: Frame) => Math.abs(frame.price - source.price);
  return FRAMES.filter((frame) => frame !== source)
    .sort((a, b) => score(b) - score(a) || distance(a) - distance(b) || a.name.localeCompare(b.name, "en"))
    .slice(0, limit);
}

export function frameHref(slug: string): string {
  return `${EYEWEAR_PATH}/${slug}`;
}
