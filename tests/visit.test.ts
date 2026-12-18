import test from "node:test";
import assert from "node:assert/strict";
import { preparationItems, openingHours } from "../lib/visit.ts";

test("studio hours include the closed day", () => {
  assert.equal(openingHours.length, 3);
  assert.equal(openingHours.find((item) => item.days === "Sunday")?.time, "Closed");
});

test("preparation checklist has three distinct items", () => {
  assert.equal(preparationItems.length, 3);
  assert.equal(new Set(preparationItems).size, preparationItems.length);
});
