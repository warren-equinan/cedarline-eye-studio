export const EYEWEAR_PATH = "/eyewear";
export const SAVED_FRAMES_PATH = "/eyewear/saved";
export const COMPARE_PATH = "/eyewear/compare";
export const PLAN_VISIT_HREF = "/#visit";
export const MAX_COMPARE = 3;
export const COMPARE_LIMIT_MESSAGE = "You can compare up to 3 frames. Remove one to add another.";

export const CATEGORIES = [
  { id: "optical", label: "Optical" },
  { id: "sunglasses", label: "Sunglasses" },
  { id: "reading", label: "Reading" },
  { id: "sport", label: "Sport" },
] as const;

export const SHAPES = [
  { id: "round", label: "Round" },
  { id: "rectangle", label: "Rectangle" },
  { id: "square", label: "Square" },
  { id: "oval", label: "Oval" },
  { id: "cat-eye", label: "Cat-eye" },
  { id: "aviator", label: "Aviator" },
] as const;

export const MATERIALS = [
  { id: "acetate", label: "Acetate" },
  { id: "metal", label: "Metal" },
  { id: "titanium", label: "Titanium" },
  { id: "flexible-nylon", label: "Flexible nylon" },
] as const;

export const COLOURS = [
  { id: "black", label: "Black" },
  { id: "tortoise", label: "Tortoise" },
  { id: "crystal", label: "Crystal" },
  { id: "navy", label: "Navy" },
  { id: "green", label: "Green" },
  { id: "rose", label: "Rose" },
  { id: "gold", label: "Gold" },
  { id: "silver", label: "Silver" },
  { id: "burgundy", label: "Burgundy" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];
export type ShapeId = (typeof SHAPES)[number]["id"];
export type MaterialId = (typeof MATERIALS)[number]["id"];
export type ColourId = (typeof COLOURS)[number]["id"];

export interface FrameSpecifications {
  lensWidthMm: number;
  bridgeWidthMm: number;
  templeLengthMm: number;
  weightGrams: number;
}

export interface FrameImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface Frame {
  id: string;
  slug: string;
  name: string;
  category: CategoryId;
  shape: ShapeId;
  material: MaterialId;
  price: number; // whole US dollars
  colours: readonly ColourId[]; // non-empty; the first is the default and the one illustrated
  description: string;
  specifications: FrameSpecifications;
  image: FrameImage;
  featured: boolean;
}
