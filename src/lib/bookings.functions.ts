import { createServerFn } from "@tanstack/react-start";
import { getSql } from "@/lib/db";
import {
  CARS,
  SLOTS,
  bookingKey,
  isMonday,
  isRealIso,
  weekdayUtc,
  RANGE_END,
  RANGE_START,
  type Booking,
  type CarCode,
  type SlotId,
} from "@/lib/fleet";

const CAR_CODES = new Set<string>(CARS.map((car) => car.code));
const SLOT_IDS = new Set<string>(SLOTS.map((slot) => slot.id));

type BookingRow = {
  id: string;
  car: string;
  day: string;
  slot: string;
  borrower: string;
  driver: string;
  destination: string;
  note: string;
};

function asBooking(row: BookingRow): Booking {
  return {
    id: row.id,
    car: row.car as CarCode,
    day: row.day,
    slot: row.slot as SlotId,
    borrower: row.borrower,
    driver: row.driver ?? "",
    destination: row.destination,
    note: row.note ?? "",
  };
}

function readString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export const listWeek = createServerFn({ method: "GET" })
  .validator((input: unknown) => {
    const start = readString(
      input && typeof input === "object" ? (input as { start?: unknown }).start : "",
    );
    if (!isMonday(start)) throw new Error("請選擇由星期一起計的一週");
    return { start };
  })
  .handler(async ({ data }) => {
    const sql = await getSql();
    const rows = await sql<BookingRow>`
      select id, car, to_char(day, 'YYYY-MM-DD') as day, slot, borrower, driver, destination, note
      from bookings
      where day >= ${data.start}::date
        and day <= (${data.start}::date + 5)
      order by day, car, slot
    `;
    return rows.map(asBooking);
  });

type SaveInput = {
  car: CarCode;
  day: string;
  slot: SlotId;
  borrower: string;
  driver: string;
  destination: string;
  note: string;
};

function readSave(input: unknown): SaveInput {
  const obj = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
  const car = readString(obj.car);
  const day = readString(obj.day);
  const slot = readString(obj.slot);
  const borrower = readString(obj.borrower).trim();
  const driver = readString(obj.driver).trim();
  const destination = readString(obj.destination).trim();
  const note = readString(obj.note).trim();

  if (!CAR_CODES.has(car)) throw new Error("車號不正確");
  if (!SLOT_IDS.has(slot)) throw new Error("時段不正確");
  if (!isRealIso(day)) throw new Error("日期不正確");
  const dow = weekdayUtc(day);
  if (dow === 0) throw new Error("星期日唔使排車");
  if (day < RANGE_START || day > RANGE_END) throw new Error("只可以排 21/12/2026 至 31/12/2029");
  if (!borrower || borrower.length > 40) throw new Error("請填借車人（40字以內）");
  if (driver.length > 40) throw new Error("司機請保持 40 字以內");
  if (!destination || destination.length > 80) throw new Error("請填目的地（80字以內）");
  if (note.length > 60) throw new Error("備註請保持 60 字以內");

  return {
    car: car as CarCode,
    day,
    slot: slot as SlotId,
    borrower,
    driver,
    destination,
    note,
  };
}

export const saveBooking = createServerFn({ method: "POST" })
  .validator(readSave)
  .handler(async ({ data }) => {
    const sql = await getSql();
    const id = bookingKey(data.car, data.day, data.slot);
    const rows = await sql<BookingRow>`
      insert into bookings (id, car, day, slot, borrower, driver, destination, note)
      values (${id}, ${data.car}, ${data.day}::date, ${data.slot}, ${data.borrower}, ${data.driver}, ${data.destination}, ${data.note})
      on conflict (car, day, slot) do update set
        borrower = excluded.borrower,
        driver = excluded.driver,
        destination = excluded.destination,
        note = excluded.note,
        updated_at = now()
      returning id, car, to_char(day, 'YYYY-MM-DD') as day, slot, borrower, driver, destination, note
    `;
    const row = rows[0];
    if (!row) throw new Error("儲存失敗，請再試");
    return asBooking(row);
  });

function readRelease(input: unknown): { car: CarCode; day: string; slot: SlotId } {
  const obj = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
  const car = readString(obj.car);
  const day = readString(obj.day);
  const slot = readString(obj.slot);
  if (!CAR_CODES.has(car) || !SLOT_IDS.has(slot) || !isRealIso(day)) {
    throw new Error("找不到呢段借用");
  }
  return { car: car as CarCode, day, slot: slot as SlotId };
}

export const releaseBooking = createServerFn({ method: "POST" })
  .validator(readRelease)
  .handler(async ({ data }) => {
    const sql = await getSql();
    const id = bookingKey(data.car, data.day, data.slot);
    const rows = await sql<{ id: string }>`
      delete from bookings
      where id = ${id}
        and car = ${data.car}
        and day = ${data.day}::date
        and slot = ${data.slot}
      returning id
    `;
    if (!rows[0]) throw new Error("呢段已經冇人借");
    return { ok: true as const };
  });
