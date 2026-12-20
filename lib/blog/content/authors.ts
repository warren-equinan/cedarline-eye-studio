import type { Author } from "../types.ts";

export const authors: readonly Author[] = [
  { id: "maya-linden", name: "Maya Linden", role: "Optometrist" },
  { id: "theo-ramsey", name: "Theo Ramsey", role: "Optician and Frame Stylist" },
  { id: "priya-whitcombe", name: "Priya Whitcombe", role: "Studio Manager" },
];

export const mayaLinden: Author = authors[0];
export const theoRamsey: Author = authors[1];
export const priyaWhitcombe: Author = authors[2];
