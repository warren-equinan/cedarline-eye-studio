import test from "node:test";
import assert from "node:assert/strict";
import { getService, services } from "../lib/catalog.ts";

test("catalog has three services with unique stable IDs", () => {
  assert.equal(services.length, 3);
  assert.equal(new Set(services.map((item) => item.id)).size, services.length);
  for (const service of services) {
    assert.match(service.id, /^[a-z-]+$/);
    assert.ok(service.title.length > 0);
    assert.ok(service.minutes > 0);
  }
});

test("service lookup returns the canonical record", () => {
  assert.equal(getService("eye-exam")?.minutes, 45);
  assert.equal(getService("frame-fitting")?.category, "Eyewear");
  assert.equal(getService("lens-consultation")?.title, "Lens consultation");
});

test("unknown IDs are rejected without inventing a service", () => {
  assert.equal(getService("unknown"), undefined);
  assert.equal(getService(""), undefined);
});
