export const preparationItems = [
  "Bring your current glasses, if you use them.",
  "Bring any recent prescription you want to discuss.",
  "Write down questions you would like to ask.",
] as const;

export const openingHours = [
  { days: "Monday–Friday", time: "9:00 AM–6:00 PM" },
  { days: "Saturday", time: "10:00 AM–4:00 PM" },
  { days: "Sunday", time: "Closed" },
] as const;

export type DayId =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";

export type DayHours = { opensAt: number; closesAt: number };

export type WeeklyDay = {
  id: DayId;
  label: string;
  hours: DayHours | null;
};

const weekdayHours: DayHours = { opensAt: 9 * 60, closesAt: 18 * 60 };
const saturdayHours: DayHours = { opensAt: 10 * 60, closesAt: 16 * 60 };

export const weeklyHours: readonly WeeklyDay[] = [
  { id: "monday", label: "Monday", hours: weekdayHours },
  { id: "tuesday", label: "Tuesday", hours: weekdayHours },
  { id: "wednesday", label: "Wednesday", hours: weekdayHours },
  { id: "thursday", label: "Thursday", hours: weekdayHours },
  { id: "friday", label: "Friday", hours: weekdayHours },
  { id: "saturday", label: "Saturday", hours: saturdayHours },
  { id: "sunday", label: "Sunday", hours: null },
];

export type PeriodId = "morning" | "afternoon" | "late-afternoon";

export type PeriodDefinition = {
  id: PeriodId;
  label: string;
  startsAt: number;
  endsAt: number;
};

export const periods: readonly PeriodDefinition[] = [
  { id: "morning", label: "Morning", startsAt: 0, endsAt: 12 * 60 },
  { id: "afternoon", label: "Afternoon", startsAt: 12 * 60, endsAt: 16 * 60 },
  { id: "late-afternoon", label: "Late afternoon", startsAt: 16 * 60, endsAt: 24 * 60 },
];

export function formatMinutes(minutes: number): string {
  const hour24 = Math.floor(minutes / 60) % 24;
  const minute = minutes % 60;
  const suffix = hour24 < 12 ? "AM" : "PM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}:${String(minute).padStart(2, "0")} ${suffix}`;
}

function findHours(dayId: string): DayHours | null {
  return weeklyHours.find((day) => day.id === dayId)?.hours ?? null;
}

function clipPeriod(hours: DayHours, period: PeriodDefinition): DayHours | null {
  const opensAt = Math.max(hours.opensAt, period.startsAt);
  const closesAt = Math.min(hours.closesAt, period.endsAt);
  return opensAt < closesAt ? { opensAt, closesAt } : null;
}

export function isDayOpen(dayId: string): boolean {
  return findHours(dayId) !== null;
}

export function getAvailablePeriods(dayId: string): readonly PeriodDefinition[] {
  const hours = findHours(dayId);
  if (hours === null) return [];
  return periods.filter((period) => clipPeriod(hours, period) !== null);
}

export function formatPeriodWindow(dayId: string, periodId: string): string | null {
  const hours = findHours(dayId);
  const period = periods.find((candidate) => candidate.id === periodId);
  if (hours === null || period === undefined) return null;
  const window = clipPeriod(hours, period);
  if (window === null) return null;
  return `${formatMinutes(window.opensAt)}–${formatMinutes(window.closesAt)}`;
}
