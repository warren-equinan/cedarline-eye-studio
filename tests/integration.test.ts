import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getService, services } from "../lib/catalog.ts";
import {
  DEFAULT_DISCOVERY,
  discoverServices,
  formatResultCount,
  getComparedServices,
  toggleCompare,
  type DiscoveryState,
} from "../lib/discovery.ts";
import {
  PLAN_ANCHOR,
  SERVICE_PARAM,
  buildPlanHref,
  parseServiceParam,
  withServiceParam,
} from "../lib/plan-link.ts";
import {
  NOT_CHOSEN,
  STORAGE_KEY,
  buildSummary,
  clearPreferences,
  emptyPreferences,
  isEmptyPreferences,
  loadPreferences,
  savePreferences,
  selectDay,
  selectPeriod,
  toggleChecked,
  type PlannerPreferences,
  type PreferenceStorage,
} from "../lib/planner.ts";

// A tiny model of the page: the URL is the only source of the selected service,
// preferences come from storage, and each "render" derives everything fresh.
const ORIGIN = "https://cedarline.test";

function memoryStorage(initial: Record<string, string> = {}): PreferenceStorage & {
  data: Map<string, string>;
} {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
}

function searchParamsOf(url: string): URLSearchParams {
  return new URL(url, ORIGIN).searchParams;
}

function renderPlanner(url: string, storage: PreferenceStorage) {
  const parsed = parseServiceParam(searchParamsOf(url).get(SERVICE_PARAM));
  const service = parsed.status === "valid" ? parsed.service : undefined;
  const preferences = loadPreferences(storage);
  return {
    parsed,
    service,
    invalidService: parsed.status === "invalid",
    preferences,
    summary: buildSummary(service, preferences),
  };
}

// What the planner container does for a select change or reset (router.replace target).
function replaceUrl(url: string, serviceId: string | null): string {
  const target = new URL(url, ORIGIN);
  const query = withServiceParam(target.searchParams, serviceId);
  return `${target.pathname}${query ? `?${query}` : ""}#${PLAN_ANCHOR}`;
}

describe("discovery to planner navigation", () => {
  it("opens the planner on the matching service for every card link", () => {
    for (const service of services) {
      const view = renderPlanner(buildPlanHref(service.id), memoryStorage());
      assert.equal(view.parsed.status, "valid");
      assert.equal(view.service, service);
      assert.equal(view.summary.service, service.title);
    }
  });

  it("links the cards of a filtered, searched and sorted list to the right services", () => {
    const state: DiscoveryState = { category: "Eyewear", query: "lens OR frame", sort: "name" };
    assert.deepEqual(discoverServices(services, state), []);

    const eyewear = discoverServices(services, { category: "Eyewear", query: "", sort: "name" });
    assert.deepEqual(
      eyewear.map((service) => service.id),
      ["frame-fitting", "lens-consultation"],
    );
    for (const service of eyewear) {
      assert.equal(renderPlanner(buildPlanHref(service.id), memoryStorage()).service, service);
    }

    const [onlyMatch, ...rest] = discoverServices(services, {
      category: "all",
      query: "EXAM",
      sort: "duration",
    });
    assert.deepEqual(rest, []);
    assert.equal(renderPlanner(buildPlanHref(onlyMatch.id), memoryStorage()).service?.id, "eye-exam");
  });

  it("recovers from an empty search with the default reset state", () => {
    const empty = discoverServices(services, { category: "Examination", query: "frame", sort: "name" });
    assert.equal(empty.length, 0);
    assert.equal(formatResultCount(empty.length), "No services found");

    const reset = discoverServices(services, DEFAULT_DISCOVERY);
    assert.equal(reset.length, services.length);
    assert.equal(formatResultCount(reset.length), "3 services found");
    for (const service of reset) {
      assert.equal(renderPlanner(buildPlanHref(service.id), memoryStorage()).service, service);
    }
  });

  it("keeps the compare selection independent from the selected service", () => {
    let ids: string[] = [];
    for (const id of ["eye-exam", "frame-fitting"]) ids = toggleCompare(ids, id).ids;
    assert.equal(toggleCompare(ids, "lens-consultation").blocked, true);
    assert.deepEqual(
      getComparedServices(ids).map((service) => service.id),
      ["eye-exam", "frame-fitting"],
    );

    const view = renderPlanner(buildPlanHref("lens-consultation"), memoryStorage());
    assert.equal(view.service?.id, "lens-consultation");
  });
});

describe("refresh", () => {
  it("restores saved preferences and the URL service after a reload", () => {
    const storage = memoryStorage();
    const url = buildPlanHref("frame-fitting");

    let preferences: PlannerPreferences = emptyPreferences;
    preferences = selectDay(preferences, "saturday");
    preferences = selectPeriod(preferences, "morning");
    preferences = toggleChecked(preferences, 1);
    savePreferences(storage, preferences);

    const afterRefresh = renderPlanner(url, storage);
    assert.equal(afterRefresh.service?.id, "frame-fitting");
    assert.deepEqual(afterRefresh.preferences, preferences);
    assert.deepEqual(afterRefresh.summary, {
      service: "Frame styling and fitting",
      day: "Saturday",
      period: "Morning (10:00 AM–12:00 PM)",
      preparation: "1 of 3 ready",
    });
  });

  it("shows no service after a refresh of a URL without one, but keeps preferences", () => {
    const storage = memoryStorage();
    savePreferences(storage, selectDay(emptyPreferences, "monday"));

    const view = renderPlanner("/", storage);
    assert.equal(view.service, undefined);
    assert.equal(view.parsed.status, "none");
    assert.equal(view.invalidService, false);
    assert.equal(view.summary.service, NOT_CHOSEN);
    assert.equal(view.summary.day, "Monday");
  });

  it("never writes the service into storage", () => {
    const storage = memoryStorage();
    renderPlanner(buildPlanHref("eye-exam"), storage);
    savePreferences(storage, selectDay(emptyPreferences, "friday"));

    const raw = storage.data.get(STORAGE_KEY) ?? "";
    assert.equal(raw.includes("eye-exam"), false);
    assert.equal(raw.includes(SERVICE_PARAM), false);
  });

  it("starts empty when storage is unavailable or broken", () => {
    const throwing: PreferenceStorage = {
      getItem() {
        throw new Error("blocked");
      },
      setItem() {
        throw new Error("blocked");
      },
      removeItem() {
        throw new Error("blocked");
      },
    };
    const view = renderPlanner(buildPlanHref("eye-exam"), throwing);
    assert.equal(view.service?.id, "eye-exam");
    assert.deepEqual(view.preferences, emptyPreferences);
    assert.doesNotThrow(() => savePreferences(throwing, selectDay(emptyPreferences, "monday")));
  });
});

describe("URL precedence over saved preferences", () => {
  it("never lets saved preferences override a newly selected service", () => {
    const storage = memoryStorage({
      [STORAGE_KEY]: JSON.stringify({
        v: 1,
        service: "lens-consultation",
        day: "tuesday",
        period: "afternoon",
        checked: [0],
      }),
    });

    const view = renderPlanner(buildPlanHref("eye-exam"), storage);
    assert.equal(view.service?.id, "eye-exam");
    assert.equal(view.summary.service, "Comprehensive eye exam");
    assert.equal(view.preferences.day, "tuesday");
    assert.equal(view.preferences.period, "afternoon");
    assert.equal("service" in view.preferences, false);
  });

  it("keeps preferences when a different service is chosen", () => {
    const storage = memoryStorage();
    savePreferences(storage, toggleChecked(selectDay(emptyPreferences, "wednesday"), 2));

    const first = renderPlanner(buildPlanHref("eye-exam"), storage);
    const second = renderPlanner(buildPlanHref("lens-consultation"), storage);
    assert.equal(first.service?.id, "eye-exam");
    assert.equal(second.service?.id, "lens-consultation");
    assert.deepEqual(first.preferences, second.preferences);
  });

  it("drops a stored closed day while the selected service stays", () => {
    const storage = memoryStorage({
      [STORAGE_KEY]: JSON.stringify({ v: 1, day: "sunday", period: "morning", checked: [] }),
    });
    const view = renderPlanner(buildPlanHref("frame-fitting"), storage);
    assert.equal(view.service?.id, "frame-fitting");
    assert.equal(view.preferences.day, null);
    assert.equal(view.preferences.period, null);
  });
});

describe("back and forward", () => {
  it("shows the service of whichever history entry is current", () => {
    const storage = memoryStorage();
    savePreferences(storage, selectDay(emptyPreferences, "thursday"));

    const history: string[] = ["/"];
    history.push(buildPlanHref("eye-exam")); // click "Plan this visit" on card one
    history.push(buildPlanHref("lens-consultation")); // click it on card three
    const expected = [undefined, "eye-exam", "lens-consultation"];

    // walk back to the start, then forward again, then back once
    const visits = [2, 1, 0, 1, 2, 1];
    for (const index of visits) {
      const view = renderPlanner(history[index], storage);
      assert.equal(view.service?.id, expected[index], `history entry ${index}`);
      assert.equal(view.preferences.day, "thursday");
      assert.equal(view.invalidService, false);
    }
  });

  it("reflects a select change made with router.replace and returns to the earlier entry", () => {
    const storage = memoryStorage();
    const history = ["/", buildPlanHref("eye-exam")];

    const replaced = replaceUrl(history[1], "frame-fitting");
    assert.equal(replaced, "/?service=frame-fitting#visit");
    history[1] = replaced;

    assert.equal(renderPlanner(history[1], storage).service?.id, "frame-fitting");
    assert.equal(renderPlanner(history[0], storage).service, undefined);
  });

  it("goes from an invalid entry back to a valid one without stale state", () => {
    const storage = memoryStorage();
    const invalid = renderPlanner("/?service=nope#visit", storage);
    const valid = renderPlanner(buildPlanHref("eye-exam"), storage);
    assert.equal(invalid.invalidService, true);
    assert.equal(invalid.service, undefined);
    assert.equal(valid.invalidService, false);
    assert.equal(valid.service?.id, "eye-exam");
  });
});

describe("reset", () => {
  it("clears stored preferences and the service, and keeps unrelated query params", () => {
    const storage = memoryStorage();
    let preferences = selectPeriod(selectDay(emptyPreferences, "friday"), "afternoon");
    preferences = toggleChecked(preferences, 0);
    savePreferences(storage, preferences);

    const before = "/?utm=mail&service=eye-exam#visit";
    assert.equal(renderPlanner(before, storage).service?.id, "eye-exam");

    clearPreferences(storage);
    const afterUrl = replaceUrl(before, null);
    assert.equal(afterUrl, "/?utm=mail#visit");

    const after = renderPlanner(afterUrl, storage);
    assert.equal(after.service, undefined);
    assert.equal(after.invalidService, false);
    assert.equal(isEmptyPreferences(after.preferences), true);
    assert.equal(storage.data.has(STORAGE_KEY), false);
    assert.deepEqual(after.summary, {
      service: NOT_CHOSEN,
      day: NOT_CHOSEN,
      period: NOT_CHOSEN,
      preparation: "0 of 3 ready",
    });
  });

  it("drops an invalid service from the URL on reset", () => {
    assert.equal(replaceUrl("/?service=nope#visit", null), `/#${PLAN_ANCHOR}`);
  });
});

describe("invalid service ids", () => {
  const invalidValues = [
    "nope",
    "EYE-EXAM",
    " eye-exam",
    "eye-exam ",
    "__proto__",
    "constructor",
    "toString",
    "../etc/passwd",
    "<script>alert(1)</script>",
    "%00",
  ];

  for (const value of invalidValues) {
    it(`treats ${JSON.stringify(value)} as invalid without a service`, () => {
      const url = `/?${SERVICE_PARAM}=${encodeURIComponent(value)}#visit`;
      const view = renderPlanner(url, memoryStorage());
      assert.equal(view.parsed.status, "invalid");
      assert.equal(view.invalidService, true);
      assert.equal(view.service, undefined);
      assert.equal(view.summary.service, NOT_CHOSEN);
    });
  }

  it("keeps saved preferences usable while the service is invalid", () => {
    const storage = memoryStorage();
    savePreferences(storage, selectDay(emptyPreferences, "monday"));
    const view = renderPlanner("/?service=nope", storage);
    assert.equal(view.invalidService, true);
    assert.equal(view.summary.day, "Monday");
  });

  it("uses the first value when the parameter is repeated", () => {
    assert.equal(renderPlanner("/?service=eye-exam&service=nope", memoryStorage()).service?.id, "eye-exam");
    assert.equal(renderPlanner("/?service=nope&service=eye-exam", memoryStorage()).invalidService, true);
  });

  it("treats an empty parameter as no selection, not an error", () => {
    const view = renderPlanner("/?service=", memoryStorage());
    assert.equal(view.parsed.status, "none");
    assert.equal(view.invalidService, false);
  });

  it("produces links whose ids round-trip through the catalog", () => {
    for (const service of services) {
      const href = buildPlanHref(service.id);
      assert.equal(getService(searchParamsOf(href).get(SERVICE_PARAM) ?? ""), service);
      assert.ok(href.endsWith(`#${PLAN_ANCHOR}`));
    }
  });
});
