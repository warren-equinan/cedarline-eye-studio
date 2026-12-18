import type { Service } from "./catalog.ts";
import {
  formatPeriodWindow,
  getAvailablePeriods,
  isDayOpen,
  periods,
  preparationItems,
  weeklyHours,
  type DayId,
  type PeriodId,
} from "./visit.ts";

export const STORAGE_KEY = "cedarline.visit-plan.v1";
export const NOT_CHOSEN = "Not chosen yet";

const STORAGE_VERSION = 1;

export type PlannerPreferences = {
  day: DayId | null;
  period: PeriodId | null;
  checked: readonly number[];
};

export type PlannerSummary = {
  service: string;
  day: string;
  period: string;
  preparation: string;
};

export type PreferenceStorage = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};

export const emptyPreferences: PlannerPreferences = { day: null, period: null, checked: [] };

export function isEmptyPreferences(preferences: PlannerPreferences): boolean {
  return (
    preferences.day === null && preferences.period === null && preferences.checked.length === 0
  );
}

function asDayId(value: unknown): DayId | null {
  const day = weeklyHours.find((candidate) => candidate.id === value);
  return day !== undefined && isDayOpen(day.id) ? day.id : null;
}

function asPeriodFor(day: DayId | null, value: unknown): PeriodId | null {
  if (day === null) return null;
  const period = getAvailablePeriods(day).find((candidate) => candidate.id === value);
  return period?.id ?? null;
}

function isChecklistIndex(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 0 &&
    value < preparationItems.length
  );
}

export function selectDay(preferences: PlannerPreferences, dayId: string): PlannerPreferences {
  const day = asDayId(dayId);
  if (day === null) return preferences;
  return { ...preferences, day, period: asPeriodFor(day, preferences.period) };
}

export function selectPeriod(preferences: PlannerPreferences, periodId: string): PlannerPreferences {
  const period = asPeriodFor(preferences.day, periodId);
  if (period === null) return preferences;
  return { ...preferences, period };
}

export function toggleChecked(preferences: PlannerPreferences, index: number): PlannerPreferences {
  if (!isChecklistIndex(index)) return preferences;
  const checked = preferences.checked.includes(index)
    ? preferences.checked.filter((value) => value !== index)
    : [...preferences.checked, index].sort((a, b) => a - b);
  return { ...preferences, checked };
}

export function getProgress(preferences: PlannerPreferences): {
  done: number;
  total: number;
  percent: number;
} {
  const total = preparationItems.length;
  const done = new Set(preferences.checked.filter(isChecklistIndex)).size;
  return { done, total, percent: Math.round((done / total) * 100) };
}

export function buildSummary(
  service: Service | undefined,
  preferences: PlannerPreferences,
): PlannerSummary {
  const day = weeklyHours.find((candidate) => candidate.id === preferences.day);
  const period = periods.find((candidate) => candidate.id === preferences.period);
  const window =
    day !== undefined && period !== undefined ? formatPeriodWindow(day.id, period.id) : null;
  const { done, total } = getProgress(preferences);

  return {
    service: service?.title ?? NOT_CHOSEN,
    day: day?.label ?? NOT_CHOSEN,
    period: period === undefined ? NOT_CHOSEN : window ? `${period.label} (${window})` : period.label,
    preparation: `${done} of ${total} ready`,
  };
}

export function serializePreferences(preferences: PlannerPreferences): string {
  return JSON.stringify({
    v: STORAGE_VERSION,
    day: preferences.day,
    period: preferences.period,
    checked: preferences.checked,
  });
}

export function parseStoredPreferences(raw: string | null): PlannerPreferences {
  if (raw === null) return emptyPreferences;

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return emptyPreferences;
  }

  if (typeof data !== "object" || data === null || Array.isArray(data)) return emptyPreferences;
  const record = data as Record<string, unknown>;
  if (record.v !== STORAGE_VERSION) return emptyPreferences;

  const day = asDayId(record.day);
  const period = asPeriodFor(day, record.period);
  const checked = Array.isArray(record.checked)
    ? [...new Set(record.checked.filter(isChecklistIndex))].sort((a, b) => a - b)
    : [];

  return { day, period, checked };
}

export function loadPreferences(storage: PreferenceStorage | null | undefined): PlannerPreferences {
  if (!storage) return emptyPreferences;
  try {
    return parseStoredPreferences(storage.getItem(STORAGE_KEY));
  } catch {
    return emptyPreferences;
  }
}

export function savePreferences(
  storage: PreferenceStorage | null | undefined,
  preferences: PlannerPreferences,
): void {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, serializePreferences(preferences));
  } catch {
    return;
  }
}

export function clearPreferences(storage: PreferenceStorage | null | undefined): void {
  if (!storage) return;
  try {
    storage.removeItem(STORAGE_KEY);
  } catch {
    return;
  }
}
