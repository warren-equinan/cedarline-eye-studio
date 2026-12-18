import test from "node:test";
import assert from "node:assert/strict";
import { services, type Service } from "../lib/catalog.ts";
import {
  DEFAULT_DISCOVERY,
  MAX_COMPARE,
  discoverServices,
  filterByCategory,
  formatResultCount,
  getComparedServices,
  parseCategory,
  parseSort,
  pruneCompare,
  searchServices,
  sortServices,
  toggleCompare,
} from "../lib/discovery.ts";

const ids = (list: readonly Service[]) => list.map((item) => item.id);

test("defaults show everything in featured order", () => {
  assert.deepEqual(DEFAULT_DISCOVERY, { category: "all", query: "", sort: "featured" });
  assert.deepEqual(discoverServices(services, DEFAULT_DISCOVERY), [...services]);
});

test("category filter returns each category and all", () => {
  assert.deepEqual(ids(filterByCategory(services, "all")), ["eye-exam", "frame-fitting", "lens-consultation"]);
  assert.deepEqual(ids(filterByCategory(services, "Examination")), ["eye-exam"]);
  assert.deepEqual(ids(filterByCategory(services, "Eyewear")), ["frame-fitting", "lens-consultation"]);
});

test("search matches title and summary text", () => {
  assert.deepEqual(ids(searchServices(services, "frame")), ["frame-fitting"]);
  assert.deepEqual(ids(searchServices(services, "talk through")), ["eye-exam"]);
  assert.deepEqual(ids(searchServices(services, "everyday")), ["lens-consultation"]);
});

test("search ignores case and surrounding whitespace", () => {
  assert.deepEqual(ids(searchServices(services, "  LENS  ")), ["lens-consultation"]);
  assert.deepEqual(ids(searchServices(services, "Comprehensive EYE")), ["eye-exam"]);
});

test("search requires every word to match", () => {
  assert.deepEqual(ids(searchServices(services, "frame comfortable")), ["frame-fitting"]);
  assert.deepEqual(ids(searchServices(services, "frame everyday")), []);
});

test("blank search returns the whole list and no match returns nothing", () => {
  assert.deepEqual(ids(searchServices(services, "")), ids(services));
  assert.deepEqual(ids(searchServices(services, "   ")), ids(services));
  assert.deepEqual(searchServices(services, "zzz"), []);
});

test("sort by name is A to Z and leaves the original list unchanged", () => {
  const before = ids(services);
  assert.deepEqual(ids(sortServices(services, "name")), ["eye-exam", "frame-fitting", "lens-consultation"]);
  assert.deepEqual(ids(services), before);
});

test("sort by duration is shortest first with ties broken by name", () => {
  const reversed = [...services].reverse();
  const sorted = sortServices(reversed, "duration");
  assert.deepEqual(ids(sorted), ["frame-fitting", "lens-consultation", "eye-exam"]);
  assert.deepEqual(ids(reversed), ["lens-consultation", "frame-fitting", "eye-exam"]);
});

test("featured sort restores catalog order and is non-mutating", () => {
  const shuffled = [services[2], services[0], services[1]];
  assert.deepEqual(ids(sortServices(shuffled, "featured")), ids(services));
  assert.deepEqual(ids(shuffled), ["lens-consultation", "eye-exam", "frame-fitting"]);
});

test("sorting is stable for equal keys", () => {
  const twins: Service[] = [
    { ...services[1], id: "a" },
    { ...services[1], id: "b" },
  ];
  assert.deepEqual(ids(sortServices(twins, "name")), ["a", "b"]);
  assert.deepEqual(ids(sortServices(twins, "duration")), ["a", "b"]);
});

test("filter, search and sort combine", () => {
  const result = discoverServices(services, { category: "Eyewear", query: "lens", sort: "name" });
  assert.deepEqual(ids(result), ["lens-consultation"]);
  const eyewear = discoverServices(services, { category: "Eyewear", query: "", sort: "name" });
  assert.deepEqual(ids(eyewear), ["frame-fitting", "lens-consultation"]);
  assert.deepEqual(discoverServices(services, { category: "Examination", query: "lens", sort: "duration" }), []);
});

test("result count uses singular and plural wording", () => {
  assert.equal(formatResultCount(0), "No services found");
  assert.equal(formatResultCount(1), "1 service found");
  assert.equal(formatResultCount(3), "3 services found");
});

test("invalid category and sort values fall back to defaults", () => {
  assert.equal(parseCategory("Eyewear"), "Eyewear");
  assert.equal(parseCategory("Examination"), "Examination");
  assert.equal(parseCategory("all"), "all");
  assert.equal(parseCategory("bogus"), DEFAULT_DISCOVERY.category);
  assert.equal(parseCategory(null), DEFAULT_DISCOVERY.category);
  assert.equal(parseSort("name"), "name");
  assert.equal(parseSort("duration"), "duration");
  assert.equal(parseSort("featured"), "featured");
  assert.equal(parseSort("bogus"), DEFAULT_DISCOVERY.sort);
  assert.equal(parseSort(undefined), DEFAULT_DISCOVERY.sort);
});

test("compare adds and removes services", () => {
  assert.equal(MAX_COMPARE, 2);
  const first = toggleCompare([], "eye-exam");
  assert.deepEqual(first, { ids: ["eye-exam"], blocked: false });
  const second = toggleCompare(first.ids, "frame-fitting");
  assert.deepEqual(second, { ids: ["eye-exam", "frame-fitting"], blocked: false });
  const removed = toggleCompare(second.ids, "eye-exam");
  assert.deepEqual(removed, { ids: ["frame-fitting"], blocked: false });
});

test("a third compare selection is blocked and leaves the list unchanged", () => {
  const full = ["eye-exam", "frame-fitting"];
  const result = toggleCompare(full, "lens-consultation");
  assert.deepEqual(result, { ids: full, blocked: true });
  assert.deepEqual(full, ["eye-exam", "frame-fitting"]);
});

test("removing from a full compare list is never blocked", () => {
  const result = toggleCompare(["eye-exam", "frame-fitting"], "frame-fitting");
  assert.deepEqual(result, { ids: ["eye-exam"], blocked: false });
});

test("unknown compare ids are ignored", () => {
  assert.deepEqual(toggleCompare(["eye-exam"], "nope"), { ids: ["eye-exam"], blocked: false });
  assert.deepEqual(toggleCompare([], ""), { ids: [], blocked: false });
});

test("pruneCompare drops unknown and duplicate ids and caps the length", () => {
  assert.deepEqual(pruneCompare(["eye-exam", "nope", "eye-exam", "frame-fitting"]), ["eye-exam", "frame-fitting"]);
  assert.deepEqual(pruneCompare(["eye-exam", "frame-fitting", "lens-consultation"]), ["eye-exam", "frame-fitting"]);
  assert.deepEqual(pruneCompare([]), []);
});

test("getComparedServices returns catalog records in selection order", () => {
  const compared = getComparedServices(["lens-consultation", "nope", "eye-exam"]);
  assert.deepEqual(ids(compared), ["lens-consultation", "eye-exam"]);
  assert.equal(compared[1], services[0]);
});

test("compared services are independent of the visible filter", () => {
  const visible = discoverServices(services, { category: "Eyewear", query: "", sort: "featured" });
  assert.equal(visible.some((item) => item.id === "eye-exam"), false);
  assert.deepEqual(ids(getComparedServices(["eye-exam"])), ["eye-exam"]);
});
