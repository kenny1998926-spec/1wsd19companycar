import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { BookingDialog, type SlotTarget } from "@/components/booking-dialog";
import { Button } from "@/components/ui/button";
import {
  CARS,
  RANGE_START,
  SLOTS,
  WEEKDAY,
  addDays,
  bookingKey,
  boardMonday,
  formatDm,
  formatHkStamp,
  formatWeekRange,
  hkToday,
  lastBoardMonday,
  weekDays,
  weekSlots,
  type Booking,
  type CarCode,
  type SlotId,
} from "@/lib/fleet";
import { cn } from "@/lib/utils";

function useHkStamp(): string {
  const [stamp, setStamp] = useState("");
  useEffect(() => {
    const tick = () => setStamp(formatHkStamp(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
  return stamp;
}

function CellButton({
  car,
  day,
  slot,
  booking,
  keeper,
  onPick,
}: {
  car: CarCode;
  day: string;
  slot: SlotId;
  booking: Booking | undefined;
  keeper: string;
  onPick: (target: SlotTarget) => void;
}) {
  const slotMeta = SLOTS.find((item) => item.id === slot);
  const label = booking
    ? `${car} ${slotMeta?.label}，${booking.borrower}${booking.driver ? `，司機 ${booking.driver}` : ""} 去 ${booking.destination}`
    : `${car} ${slotMeta?.label}，${keeper}`;

  return (
    <button
      type="button"
      onClick={() => onPick({ car, day, slot })}
      aria-label={label}
      className={cn(
        "press flex min-h-16 w-full min-w-0 flex-col items-start justify-center rounded-md px-2 py-1.5 text-left transition-[background-color,border-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40",
        booking
          ? "relative overflow-hidden border border-line bg-surface hover:border-line-strong"
          : "bg-hold text-faint hover:bg-line",
      )}
    >
      {booking ? <span className="absolute inset-y-0 left-0 w-1 bg-accent" aria-hidden /> : null}
      {booking ? (
        <span className="min-w-0 pl-2">
          <span className="block truncate text-sm font-medium text-ink">{booking.borrower}</span>
          {booking.driver ? (
            <span className="mt-0.5 block truncate text-xs text-muted">司機 {booking.driver}</span>
          ) : null}
          <span className="mt-0.5 block truncate text-xs text-muted">{booking.destination}</span>
          {booking.note ? (
            <span className="mt-0.5 block truncate text-xs text-faint">{booking.note}</span>
          ) : null}
        </span>
      ) : (
        <>
          <span className="truncate text-sm text-muted">{keeper}</span>
        </>
      )}
    </button>
  );
}

export function FleetBoard({
  monday,
  bookings,
  savedAt,
  ready,
  onWeek,
  onCommit,
}: {
  monday: string;
  bookings: Booking[];
  savedAt: string | null;
  ready: boolean;
  onWeek: (monday: string) => void;
  onCommit: (next: Booking[]) => void;
}) {
  const today = hkToday();
  const columns = weekSlots(monday);
  const days = weekDays(monday);
  const isCurrent = monday === boardMonday(today);
  const atStart = monday <= RANGE_START;
  const atEnd = monday >= lastBoardMonday();
  const stamp = useHkStamp();
  const [mobileDay, setMobileDay] = useState(days.includes(today) ? today : (days[0] ?? monday));
  const [target, setTarget] = useState<SlotTarget | null>(null);

  useEffect(() => {
    const nextDays = weekDays(monday);
    setMobileDay(nextDays.includes(today) ? today : (nextDays[0] ?? monday));
  }, [monday, today]);

  const byKey = useMemo(() => {
    const map = new Map<string, Booking>();
    for (const booking of bookings) {
      map.set(bookingKey(booking.car, booking.day, booking.slot), booking);
    }
    return map;
  }, [bookings]);

  const lookup = (car: CarCode, day: string, slot: SlotId) =>
    byKey.get(bookingKey(car, day, slot));

  const existing = target ? lookup(target.car, target.day, target.slot) : undefined;
  const savedLabel =
    savedAt && !Number.isNaN(new Date(savedAt).getTime())
      ? formatHkStamp(new Date(savedAt))
      : "尚未保存";

  function persist(draft: { borrower: string; driver: string; destination: string; note: string }) {
    if (!target) return;
    const id = bookingKey(target.car, target.day, target.slot);
    const next = bookings.filter((booking) => booking.id !== id);
    next.push({
      id,
      car: target.car,
      day: target.day,
      slot: target.slot,
      ...draft,
    });
    onCommit(next);
  }

  function release() {
    if (!target) return;
    const id = bookingKey(target.car, target.day, target.slot);
    onCommit(bookings.filter((booking) => booking.id !== id));
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl bg-bg px-4 py-5 md:px-6 md:py-6">
      <header className="flex flex-col gap-4 border-b border-line pb-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono text-xs tracking-widest text-muted">1 / WSD / 19</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">公司車借用</h1>
            <p className="mt-1 text-sm text-muted">星期一至六 · 21/12/2026 至 31/12/2029 · 空格係保管經理</p>
            <p className="mt-2 text-sm text-ink">
              {CARS.map((car, index) => (
                <span key={car.code}>
                  {index > 0 ? <span className="text-faint"> · </span> : null}
                  <span className="font-mono font-semibold">{car.code}</span> {car.keeper}
                </span>
              ))}
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <dl className="text-right font-mono text-sm tabular-nums text-ink">
              <div className="flex justify-end gap-3">
                <dt className="text-muted">現在</dt>
                <dd className={stamp ? undefined : "text-transparent"}>{stamp || "00/00/0000 00:00:00"}</dd>
              </div>
              <div className="mt-0.5 flex justify-end gap-3">
                <dt className="text-muted">最後保存</dt>
                <dd>{ready ? savedLabel : "讀取緊"}</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="quiet"
            className="size-11 px-0"
            aria-label="上週"
            disabled={atStart}
            onClick={() => onWeek(addDays(monday, -7))}
          >
            <ChevronLeft className="size-4" aria-hidden />
          </Button>
          <div className="min-w-36 text-center">
            <p className="text-sm font-medium tabular-nums">{formatWeekRange(monday)}</p>
            <p className="text-xs text-muted">{isCurrent ? "本週" : "其他週"}</p>
          </div>
          <Button
            variant="quiet"
            className="size-11 px-0"
            aria-label="下週"
            disabled={atEnd}
            onClick={() => onWeek(addDays(monday, 7))}
          >
            <ChevronRight className="size-4" aria-hidden />
          </Button>
          {!isCurrent ? (
            <Button variant="ghost" onClick={() => onWeek(boardMonday(today))}>
              返本週
            </Button>
          ) : null}
        </div>
      </header>

      <div className="mt-4">
        <div className="md:hidden">
          <div className="grid grid-cols-6 gap-1" role="tablist" aria-label="選擇日子">
            {days.map((day, index) => {
              const selected = day === mobileDay;
              return (
                <button
                  key={day}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setMobileDay(day)}
                  className={cn(
                    "press flex min-h-14 flex-col items-center justify-center rounded-md px-1 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40",
                    selected ? "bg-accent text-accent-fg" : "border border-line bg-surface text-ink",
                  )}
                >
                  <span className="text-xs">{day === today ? "今日" : `週${WEEKDAY[index]}`}</span>
                  <span className="text-sm font-medium tabular-nums">{formatDm(day)}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-col gap-4">
            {CARS.map((car) => (
              <section key={car.code} className="rounded-lg border border-line bg-bg p-3">
                <h2 className="mb-2 font-mono text-sm font-semibold tracking-wide">{car.code}</h2>
                <div className="flex flex-col gap-2">
                  {SLOTS.map((slot) => (
                    <div key={slot.id}>
                      <p className="mb-1 text-xs text-muted">
                        {slot.label} {slot.time}
                      </p>
                      <CellButton
                        car={car.code}
                        day={mobileDay}
                        slot={slot.id}
                        keeper={car.keeper}
                        booking={lookup(car.code, mobileDay, slot.id)}
                        onPick={setTarget}
                      />
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>

        <div className="hidden rounded-lg border border-line bg-surface p-3 md:block">
          <div className="week-grid">
            <div />
            {columns.map((day, index) => (
              <div key={day ?? `blank-${index}`} className="px-1 pb-1">
                {day ? (
                  <>
                    <p className={cn("text-xs", day === today ? "text-accent" : "text-muted")}>
                      {day === today ? "今日" : `星期${WEEKDAY[index]}`}
                    </p>
                    <p className="text-sm font-medium tabular-nums">{formatDm(day)}</p>
                  </>
                ) : null}
              </div>
            ))}
            {CARS.map((car, carIndex) =>
              SLOTS.map((slot) => (
                <div key={`${car.code}-${slot.id}`} className="contents">
                  <div
                    className={cn(
                      "flex flex-col justify-center pr-1",
                      carIndex > 0 && slot.id === "am" && "mt-2",
                    )}
                  >
                    <span className="font-mono text-sm font-semibold">{car.code}</span>
                    <span className="text-xs text-muted">
                      {slot.label} {slot.time}
                    </span>
                  </div>
                  {columns.map((day, index) =>
                    day ? (
                      <div key={`${car.code}-${day}-${slot.id}`} className={cn(carIndex > 0 && slot.id === "am" && "mt-2")}>
                        <CellButton
                          car={car.code}
                          day={day}
                          slot={slot.id}
                          keeper={car.keeper}
                          booking={lookup(car.code, day, slot.id)}
                          onPick={setTarget}
                        />
                      </div>
                    ) : (
                      <div key={`${car.code}-blank-${slot.id}-${index}`} />
                    ),
                  )}
                </div>
              )),
            )}
          </div>
        </div>
      </div>

      <p className="mt-4 text-xs text-faint">
        撳一格就登記。填好之後要撳保存，先會寫入呢部瀏覽器。
      </p>

      <BookingDialog
        target={target}
        existing={existing}
        onClose={() => setTarget(null)}
        onPersist={persist}
        onRelease={release}
      />
    </main>
  );
}
