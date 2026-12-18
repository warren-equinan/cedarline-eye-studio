import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getService } from "../lib/catalog.ts";
import { preparationItems } from "../lib/visit.ts";
import {
  STORAGE_KEY,
  buildSummary,
  clearPreferences,
  emptyPreferences,
  getProgress,
  isEmptyPreferences,
  loadPreferences,
  parseStoredPreferences,
  savePreferences,
  selectDay,
  selectPeriod,
  serializePreferences,
  toggleChecked,
  type PlannerPreferences,
  type PreferenceStorage,
} from "../lib/planner.ts";

function memoryStorage(initial: Record<string, string> = {}): PreferenceStorage & {
  data: Map<string, string>;
} {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };
}

const throwingStorage: PreferenceStorage = {
  getItem() {
    throw new Error("blocked");
  },
  setItem() {
    throw new Error("quota");
  },
  removeItem() {
    throw new Error("blocked");
  },
};

describe("emptyPreferences", () => {
  it("has no day, no period and nothing checked", () => {
    assert.deepEqual(emptyPreferences, { day: null, period: null, checked: [] });
  });
});

describe("isEmptyPreferences", () => {
  it("is true only when nothing is chosen", () => {
    assert.equal(isEmptyPreferences(emptyPreferences), true);
    assert.equal(isEmptyPreferences(selectDay(emptyPreferences, "monday")), false);
    assert.equal(isEmptyPreferences(toggleChecked(emptyPreferences, 0)), false);
  });
});

describe("selectDay", () => {
  it("selects an open day", () => {
    assert.equal(selectDay(emptyPreferences, "tuesday").day, "tuesday");
  });

  it("refuses a closed day", () => {
    const before = selectDay(emptyPreferences, "monday");
    assert.deepEqual(selectDay(before, "sunday"), before);
  });

  it("refuses an unknown day", () => {
    assert.deepEqual(selectDay(emptyPreferences, "someday"), emptyPreferences);
    assert.deepEqual(selectDay(emptyPreferences, ""), emptyPreferences);
  });

  it("keeps a period that is still available on the new day", () => {
    const prefs = selectPeriod(selectDay(emptyPreferences, "monday"), "afternoon");
    const next = selectDay(prefs, "saturday");
    assert.equal(next.day, "saturday");
    assert.equal(next.period, "afternoon");
  });

  it("clears a period that is not available on the new day", () => {
    const prefs = selectPeriod(selectDay(emptyPreferences, "monday"), "late-afternoon");
    assert.equal(prefs.period, "late-afternoon");
    const next = selectDay(prefs, "saturday");
    assert.equal(next.day, "saturday");
    assert.equal(next.period, null);
  });

  it("keeps the checklist and does not mutate the input", () => {
    const prefs = toggleChecked(emptyPreferences, 1);
    const next = selectDay(prefs, "friday");
    assert.deepEqual(next.checked, [1]);
    assert.equal(prefs.day, null);
  });
});

describe("selectPeriod", () => {
  it("selects a period available on the chosen day", () => {
    const prefs = selectPeriod(selectDay(emptyPreferences, "monday"), "morning");
    assert.equal(prefs.period, "morning");
  });

  it("refuses a period unavailable on the chosen day", () => {
    const prefs = selectDay(emptyPreferences, "saturday");
    assert.deepEqual(selectPeriod(prefs, "late-afternoon"), prefs);
  });

  it("refuses an unknown period", () => {
    const prefs = selectDay(emptyPreferences, "monday");
    assert.deepEqual(selectPeriod(prefs, "midnight"), prefs);
  });

  it("refuses any period while no day is chosen", () => {
    assert.deepEqual(selectPeriod(emptyPreferences, "morning"), emptyPreferences);
  });
});

describe("toggleChecked", () => {
  it("checks and unchecks an item", () => {
    const on = toggleChecked(emptyPreferences, 0);
    assert.deepEqual(on.checked, [0]);
    const off = toggleChecked(on, 0);
    assert.deepEqual(off.checked, []);
  });

  it("keeps indexes sorted", () => {
    const prefs = toggleChecked(toggleChecked(emptyPreferences, 2), 0);
    assert.deepEqual(prefs.checked, [0, 2]);
  });

  it("ignores indexes outside the checklist", () => {
    for (const index of [-1, preparationItems.length, 1.5, Number.NaN]) {
      assert.deepEqual(toggleChecked(emptyPreferences, index), emptyPreferences);
    }
  });

  it("does not mutate the input", () => {
    const prefs: PlannerPreferences = { day: null, period: null, checked: [1] };
    toggleChecked(prefs, 2);
    assert.deepEqual(prefs.checked, [1]);
  });
});

describe("getProgress", () => {
  it("reports 0, 1, 2 and 3 of 3", () => {
    let prefs = emptyPreferences;
    const expected = [
      { done: 0, total: 3, percent: 0 },
      { done: 1, total: 3, percent: 33 },
      { done: 2, total: 3, percent: 67 },
      { done: 3, total: 3, percent: 100 },
    ];
    assert.deepEqual(getProgress(prefs), expected[0]);
    for (let index = 0; index < 3; index += 1) {
      prefs = toggleChecked(prefs, index);
      assert.deepEqual(getProgress(prefs), expected[index + 1]);
    }
  });
});

describe("buildSummary", () => {
  it("uses placeholders when nothing is chosen", () => {
    assert.deepEqual(buildSummary(undefined, emptyPreferences), {
      service: "Not chosen yet",
      day: "Not chosen yet",
      period: "Not chosen yet",
      preparation: "0 of 3 ready",
    });
  });

  it("describes a service, day, period and progress", () => {
    const service = getService("eye-exam");
    const prefs = toggleChecked(
      selectPeriod(selectDay(emptyPreferences, "monday"), "morning"),
      0,
    );
    assert.deepEqual(buildSummary(service, prefs), {
      service: "Comprehensive eye exam",
      day: "Monday",
      period: "Morning (9:00 AM–12:00 PM)",
      preparation: "1 of 3 ready",
    });
  });

  it("works with a service and no day or period", () => {
    const summary = buildSummary(getService("frame-fitting"), emptyPreferences);
    assert.equal(summary.service, "Frame styling and fitting");
    assert.equal(summary.day, "Not chosen yet");
    assert.equal(summary.period, "Not chosen yet");
  });

  it("works with preferences and no service", () => {
    const summary = buildSummary(undefined, selectDay(emptyPreferences, "saturday"));
    assert.equal(summary.service, "Not chosen yet");
    assert.equal(summary.day, "Saturday");
  });
});

describe("serializePreferences and parseStoredPreferences", () => {
  it("serializes the versioned shape without a service", () => {
    const prefs: PlannerPreferences = { day: "monday", period: "morning", checked: [0, 2] };
    assert.deepEqual(JSON.parse(serializePreferences(prefs)), {
      v: 1,
      day: "monday",
      period: "morning",
      checked: [0, 2],
    });
  });

  it("round trips valid preferences", () => {
    const prefs: PlannerPreferences = { day: "saturday", period: "afternoon", checked: [1] };
    assert.deepEqual(parseStoredPreferences(serializePreferences(prefs)), prefs);
  });

  it("returns empty preferences for null, empty and malformed input", () => {
    for (const raw of [null, "", "{", "not json", "[]", "null", "42", '"text"']) {
      assert.deepEqual(parseStoredPreferences(raw), emptyPreferences, String(raw));
    }
  });

  it("returns empty preferences for a wrong or missing version", () => {
    const body = { day: "monday", period: "morning", checked: [0] };
    assert.deepEqual(parseStoredPreferences(JSON.stringify({ v: 2, ...body })), emptyPreferences);
    assert.deepEqual(parseStoredPreferences(JSON.stringify({ v: "1", ...body })), emptyPreferences);
    assert.deepEqual(parseStoredPreferences(JSON.stringify(body)), emptyPreferences);
  });

  it("drops a closed day and keeps the other valid fields out of it", () => {
    const raw = JSON.stringify({ v: 1, day: "sunday", period: "morning", checked: [0, 1] });
    assert.deepEqual(parseStoredPreferences(raw), { day: null, period: null, checked: [0, 1] });
  });

  it("drops an unknown day and wrong typed day", () => {
    for (const day of ["someday", 3, {}, ["monday"]]) {
      const raw = JSON.stringify({ v: 1, day, period: null, checked: [2] });
      assert.deepEqual(parseStoredPreferences(raw), { day: null, period: null, checked: [2] });
    }
  });

  it("drops a bad period but keeps the day and checklist", () => {
    for (const period of ["midnight", 7, {}]) {
      const raw = JSON.stringify({ v: 1, day: "friday", period, checked: [1] });
      assert.deepEqual(parseStoredPreferences(raw), { day: "friday", period: null, checked: [1] });
    }
  });

  it("drops a period unavailable on the stored day", () => {
    const raw = JSON.stringify({ v: 1, day: "saturday", period: "late-afternoon", checked: [] });
    assert.deepEqual(parseStoredPreferences(raw), { day: "saturday", period: null, checked: [] });
  });

  it("drops out-of-range, duplicate and non-integer indexes independently", () => {
    const raw = JSON.stringify({ v: 1, day: null, period: null, checked: [2, 2, 0, 9, -1, 1.5, "1", null] });
    assert.deepEqual(parseStoredPreferences(raw).checked, [0, 2]);
  });

  it("drops a checked value that is not an array", () => {
    for (const checked of ["0", 0, {}, null]) {
      const raw = JSON.stringify({ v: 1, day: "monday", period: "morning", checked });
      assert.deepEqual(parseStoredPreferences(raw), {
        day: "monday",
        period: "morning",
        checked: [],
      });
    }
  });

  it("ignores a stored service and any other unknown field", () => {
    const raw = JSON.stringify({ v: 1, day: "monday", period: null, checked: [], service: "eye-exam", name: "x" });
    assert.deepEqual(parseStoredPreferences(raw), { day: "monday", period: null, checked: [] });
  });
});

describe("storage helpers", () => {
  it("uses the versioned key", () => {
    assert.equal(STORAGE_KEY, "cedarline.visit-plan.v1");
  });

  it("saves and loads a round trip", () => {
    const storage = memoryStorage();
    const prefs: PlannerPreferences = { day: "thursday", period: "morning", checked: [0, 1] };
    savePreferences(storage, prefs);
    assert.ok(storage.data.has(STORAGE_KEY));
    assert.deepEqual(loadPreferences(storage), prefs);
  });

  it("loads empty preferences when nothing is stored", () => {
    assert.deepEqual(loadPreferences(memoryStorage()), emptyPreferences);
  });

  it("loads empty preferences from corrupted data", () => {
    assert.deepEqual(loadPreferences(memoryStorage({ [STORAGE_KEY]: "{{{" })), emptyPreferences);
  });

  it("clears stored preferences", () => {
    const storage = memoryStorage();
    savePreferences(storage, { day: "monday", period: null, checked: [] });
    clearPreferences(storage);
    assert.equal(storage.data.has(STORAGE_KEY), false);
    assert.deepEqual(loadPreferences(storage), emptyPreferences);
  });

  it("tolerates storage that throws", () => {
    assert.deepEqual(loadPreferences(throwingStorage), emptyPreferences);
    assert.doesNotThrow(() => savePreferences(throwingStorage, emptyPreferences));
    assert.doesNotThrow(() => clearPreferences(throwingStorage));
  });

  it("tolerates missing storage", () => {
    assert.deepEqual(loadPreferences(null), emptyPreferences);
    assert.deepEqual(loadPreferences(undefined), emptyPreferences);
    assert.doesNotThrow(() => savePreferences(null, emptyPreferences));
    assert.doesNotThrow(() => clearPreferences(undefined));
  });
});
