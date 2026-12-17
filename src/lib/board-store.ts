import { CARS, SLOTS, isRealIso, type Booking, type CarCode, type SlotId } from "@/lib/fleet";

const KEY = "wsd19-board-v1";

const CARS_SET = new Set<string>(CARS.map((car) => car.code));
const SLOTS_SET = new Set<string>(SLOTS.map((slot) => slot.id));

export type BoardStore = {
  bookings: Booking[];
  savedAt: string | null;
};

function empty(): BoardStore {
  return { bookings: [], savedAt: null };
}

function asBooking(value: unknown): Booking | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const car = typeof row.car === "string" ? row.car : "";
  const day = typeof row.day === "string" ? row.day : "";
  const slot = typeof row.slot === "string" ? row.slot : "";
  const borrower = typeof row.borrower === "string" ? row.borrower.trim() : "";
  const driver = typeof row.driver === "string" ? row.driver.trim() : "";
  const destination = typeof row.destination === "string" ? row.destination.trim() : "";
  const note = typeof row.note === "string" ? row.note.trim() : "";
  if (!CARS_SET.has(car) || !SLOTS_SET.has(slot) || !isRealIso(day)) return null;
  if (!borrower || !destination) return null;
  const id = `${car}|${day}|${slot}`;
  return {
    id,
    car: car as CarCode,
    day,
    slot: slot as SlotId,
    borrower: borrower.slice(0, 40),
    driver: driver.slice(0, 40),
    destination: destination.slice(0, 80),
    note: note.slice(0, 60),
  };
}

export function loadBoard(): BoardStore {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    const data = JSON.parse(raw) as { savedAt?: unknown; bookings?: unknown };
    const bookings = Array.isArray(data.bookings)
      ? data.bookings.flatMap((row) => {
          const booking = asBooking(row);
          return booking ? [booking] : [];
        })
      : [];
    const savedAt = typeof data.savedAt === "string" ? data.savedAt : null;
    return { bookings, savedAt };
  } catch {
    return empty();
  }
}

export function writeBoard(bookings: Booking[]): BoardStore {
  const savedAt = new Date().toISOString();
  const next = { bookings, savedAt };
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}
