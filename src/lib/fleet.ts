export const CARS = [
  { code: "GC", keeper: "Alfred Wong" },
  { code: "YX", keeper: "Christopher Ho" },
  { code: "ZA", keeper: "Henry Tsang" },
] as const;

export const SLOTS = [
  { id: "am", label: "上午", time: "09:00–12:15" },
  { id: "pm", label: "下午", time: "13:30–18:15" },
] as const;

export const WEEKDAY = ["一", "二", "三", "四", "五", "六"] as const;

export const RANGE_START = "2026-12-21";
export const RANGE_END = "2029-12-31";

export type CarCode = (typeof CARS)[number]["code"];
export type SlotId = (typeof SLOTS)[number]["id"];

export type Booking = {
  id: string;
  car: CarCode;
  day: string;
  slot: SlotId;
  borrower: string;
  driver: string;
  destination: string;
  note: string;
};

export function isRealIso(iso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return (
    date.getUTCFullYear() === y &&
    date.getUTCMonth() === m - 1 &&
    date.getUTCDate() === d
  );
}

export function parseIso(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function addDays(iso: string, days: number): string {
  const date = parseIso(iso);
  date.setUTCDate(date.getUTCDate() + days);
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function hkToday(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Hong_Kong",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function weekdayUtc(iso: string): number {
  return parseIso(iso).getUTCDay();
}

export function isMonday(iso: string): boolean {
  return isRealIso(iso) && weekdayUtc(iso) === 1;
}

export function mondayOf(iso: string): string {
  const day = weekdayUtc(iso);
  const diff = day === 0 ? -6 : 1 - day;
  return addDays(iso, diff);
}

/** Work board starts 21/12/2026. Sunday opens the coming week; Saturday stays in this week. */
export function lastBoardMonday(): string {
  return mondayOf(RANGE_END);
}

export function clampMonday(monday: string): string {
  if (!isMonday(monday) || monday < RANGE_START) return RANGE_START;
  const last = lastBoardMonday();
  if (monday > last) return last;
  return monday;
}

export function boardMonday(todayIso: string): string {
  const day = weekdayUtc(todayIso);
  let monday = mondayOf(todayIso);
  if (day === 0) monday = addDays(monday, 7);
  return clampMonday(monday);
}

export function weekSlots(monday: string): Array<string | null> {
  return [0, 1, 2, 3, 4, 5].map((offset) => {
    const day = addDays(monday, offset);
    return day >= RANGE_START && day <= RANGE_END ? day : null;
  });
}

export function weekDays(monday: string): string[] {
  return weekSlots(monday).filter((day): day is string => day !== null);
}

export function formatDm(iso: string): string {
  const [, m, d] = iso.split("-");
  return `${Number(d)}/${Number(m)}`;
}

export function formatWeekRange(monday: string): string {
  const days = weekDays(monday);
  const start = days[0] ?? monday;
  const end = days[days.length - 1] ?? monday;
  const sameYear = start.slice(0, 4) === end.slice(0, 4);
  if (sameYear) return `${formatDm(start)} – ${formatDm(end)}`;
  return `${formatDm(start)}/${start.slice(0, 4)} – ${formatDm(end)}/${end.slice(0, 4)}`;
}

export function formatHkStamp(now: Date): string {
  const date = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Hong_Kong",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(now);
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Hong_Kong",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).format(now);
  return `${date} ${time}`;
}

export function bookingKey(car: CarCode, day: string, slot: SlotId): string {
  return `${car}|${day}|${slot}`;
}

export function carByCode(code: CarCode) {
  const car = CARS.find((item) => item.code === code);
  if (!car) throw new Error("車號不正確");
  return car;
}

export function slotById(id: SlotId) {
  const slot = SLOTS.find((item) => item.id === id);
  if (!slot) throw new Error("時段不正確");
  return slot;
}
