import { CATEGORIES, COLOURS, MATERIALS, SHAPES } from "./types.ts";
import type { CategoryId, ColourId, MaterialId, ShapeId } from "./types.ts";

function labelOf(options: readonly { id: string; label: string }[], id: string): string {
  return options.find((option) => option.id === id)?.label ?? id;
}

export function formatPrice(price: number): string {
  return `$${price.toLocaleString("en-US")}`;
}

export function getCategoryLabel(id: CategoryId): string {
  return labelOf(CATEGORIES, id);
}

export function getShapeLabel(id: ShapeId): string {
  return labelOf(SHAPES, id);
}

export function getMaterialLabel(id: MaterialId): string {
  return labelOf(MATERIALS, id);
}

export function getColourLabel(id: ColourId): string {
  return labelOf(COLOURS, id);
}

export function formatFrameCount(count: number): string {
  if (count === 0) {
    return "No frames found";
  }
  return count === 1 ? "1 frame" : `${count} frames`;
}
