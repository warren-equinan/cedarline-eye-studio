import test from "node:test";
import assert from "node:assert/strict";
import {
  preparationItems,
  openingHours,
  weeklyHours,
  periods,
  isDayOpen,
  getAvailablePeriods,
  formatPeriodWindow,
  formatMinutes,
} from "../lib/visit.ts";

test("studio hours include the closed day", () => {
  assert.equal(openingHours.length, 3);
  assert.equal(openingHours.find((item) => item.days === "Sunday")?.time, "Closed");
});

test("preparation checklist has three distinct items", () => {
  assert.equal(preparationItems.length, 3);
  assert.equal(new Set(preparationItems).size, preparationItems.length);
});

test("weeklyHours lists seven distinct days Monday to Sunday", () => {
  assert.deepEqual(
    weeklyHours.map((day) => day.id),
    ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"],
  );
  assert.deepEqual(
    weeklyHours.map((day) => day.label),
    ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  );
});

test("weeklyHours uses minutes since midnight with opening before closing", () => {
  for (const day of weeklyHours) {
    if (day.hours === null) continue;
    assert.ok(Number.isInteger(day.hours.opensAt));
    assert.ok(Number.isInteger(day.hours.closesAt));
    assert.ok(day.hours.opensAt >= 0 && day.hours.closesAt <= 24 * 60);
    assert.ok(day.hours.opensAt < day.hours.closesAt);
  }
});

test("formatMinutes renders 12-hour clock text", () => {
  assert.equal(formatMinutes(540), "9:00 AM");
  assert.equal(formatMinutes(720), "12:00 PM");
  assert.equal(formatMinutes(960), "4:00 PM");
  assert.equal(formatMinutes(1080), "6:00 PM");
  assert.equal(formatMinutes(0), "12:00 AM");
  assert.equal(formatMinutes(755), "12:35 PM");
});

test("weeklyHours stays consistent with the display openingHours", () => {
  const sunday = weeklyHours.find((day) => day.id === "sunday");
  assert.equal(sunday?.hours, null);
  assert.equal(openingHours.find((row) => row.days === "Sunday")?.time, "Closed");

  const display = (days: string) => openingHours.find((row) => row.days === days)?.time;
  const window = (hours: { opensAt: number; closesAt: number } | null | undefined) =>
    hours ? `${formatMinutes(hours.opensAt)}–${formatMinutes(hours.closesAt)}` : undefined;

  for (const id of ["monday", "tuesday", "wednesday", "thursday", "friday"]) {
    assert.equal(window(weeklyHours.find((day) => day.id === id)?.hours), display("Monday–Friday"), id);
  }
  assert.equal(window(weeklyHours.find((day) => day.id === "saturday")?.hours), display("Saturday"));
});

test("isDayOpen is false for Sunday and unknown days", () => {
  assert.equal(isDayOpen("monday"), true);
  assert.equal(isDayOpen("saturday"), true);
  assert.equal(isDayOpen("sunday"), false);
  assert.equal(isDayOpen("funday"), false);
  assert.equal(isDayOpen(""), false);
});

test("period definitions are Morning, Afternoon and Late afternoon", () => {
  assert.deepEqual(
    periods.map((period) => [period.id, period.label]),
    [
      ["morning", "Morning"],
      ["afternoon", "Afternoon"],
      ["late-afternoon", "Late afternoon"],
    ],
  );
});

test("weekdays offer all three periods", () => {
  assert.deepEqual(
    getAvailablePeriods("wednesday").map((period) => period.id),
    ["morning", "afternoon", "late-afternoon"],
  );
});

test("Saturday has no late afternoon", () => {
  assert.deepEqual(
    getAvailablePeriods("saturday").map((period) => period.id),
    ["morning", "afternoon"],
  );
});

test("closed and unknown days have no periods", () => {
  assert.deepEqual(getAvailablePeriods("sunday"), []);
  assert.deepEqual(getAvailablePeriods("nope"), []);
});

test("formatPeriodWindow clips the period to the day's opening hours", () => {
  assert.equal(formatPeriodWindow("monday", "morning"), "9:00 AM–12:00 PM");
  assert.equal(formatPeriodWindow("monday", "afternoon"), "12:00 PM–4:00 PM");
  assert.equal(formatPeriodWindow("monday", "late-afternoon"), "4:00 PM–6:00 PM");
  assert.equal(formatPeriodWindow("saturday", "morning"), "10:00 AM–12:00 PM");
  assert.equal(formatPeriodWindow("saturday", "afternoon"), "12:00 PM–4:00 PM");
});

test("formatPeriodWindow is null when the period is unavailable or unknown", () => {
  assert.equal(formatPeriodWindow("saturday", "late-afternoon"), null);
  assert.equal(formatPeriodWindow("sunday", "morning"), null);
  assert.equal(formatPeriodWindow("monday", "evening"), null);
  assert.equal(formatPeriodWindow("nope", "morning"), null);
});
