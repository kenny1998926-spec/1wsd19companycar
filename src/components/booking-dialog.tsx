import { useEffect, useId, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import {
  WEEKDAY,
  carByCode,
  formatDm,
  slotById,
  weekdayUtc,
  type Booking,
  type CarCode,
  type SlotId,
} from "@/lib/fleet";
import { Button } from "@/components/ui/button";

const BORROWER_KEY = "wsd19-borrower";

export type SlotTarget = {
  car: CarCode;
  day: string;
  slot: SlotId;
};

function rememberedBorrower(): string {
  try {
    return localStorage.getItem(BORROWER_KEY) ?? "";
  } catch {
    return "";
  }
}

export function BookingDialog({
  target,
  existing,
  onClose,
  onPersist,
  onRelease,
}: {
  target: SlotTarget | null;
  existing: Booking | undefined;
  onClose: () => void;
  onPersist: (draft: { borrower: string; driver: string; destination: string; note: string }) => void;
  onRelease: () => void;
}) {
  const titleId = useId();
  const [borrower, setBorrower] = useState("");
  const [driver, setDriver] = useState("");
  const [destination, setDestination] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirmRelease, setConfirmRelease] = useState(false);

  useEffect(() => {
    if (!target) return;
    setBorrower(existing?.borrower ?? rememberedBorrower());
    setDriver(existing?.driver ?? "");
    setDestination(existing?.destination ?? "");
    setNote(existing?.note ?? "");
    setError(null);
    setConfirmRelease(false);
  }, [target]);

  const open = target !== null;
  const car = target ? carByCode(target.car) : null;
  const slot = target ? slotById(target.slot) : null;
  const dayLabel = target
    ? `星期${WEEKDAY[weekdayUtc(target.day) - 1]} ${formatDm(target.day)}`
    : "";

  const trimmed = {
    borrower: borrower.trim(),
    driver: driver.trim(),
    destination: destination.trim(),
    note: note.trim(),
  };
  const complete = trimmed.borrower.length > 0 && trimmed.destination.length > 0;
  const matchesExisting =
    !!existing &&
    existing.borrower === trimmed.borrower &&
    existing.driver === trimmed.driver &&
    existing.destination === trimmed.destination &&
    existing.note === trimmed.note;

  function save() {
    if (!complete) return;
    try {
      onPersist(trimmed);
      localStorage.setItem(BORROWER_KEY, trimmed.borrower);
      onClose();
    } catch {
      setError("儲存失敗，請再試");
    }
  }

  function release() {
    if (!target || !existing) return;
    if (!confirmRelease) {
      setConfirmRelease(true);
      return;
    }
    try {
      onRelease();
      onClose();
    } catch {
      setError("儲存失敗，請再試");
      setConfirmRelease(false);
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-ink/40" />
        <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4">
          <Dialog.Content
            aria-labelledby={titleId}
            className="dialog-panel pointer-events-auto w-full max-w-md rounded-xl border border-line bg-surface p-4 outline-none"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs tracking-wide text-muted">
                  {car?.code} · {dayLabel}
                </p>
                <Dialog.Title id={titleId} className="mt-1 text-lg font-semibold tracking-tight">
                  {existing ? "更改借用" : "登記借用"}
                </Dialog.Title>
                <Dialog.Description className="mt-1 text-sm text-muted">
                  {slot?.label} {slot?.time}
                  {car ? ` · 平時由 ${car.keeper} 保管` : ""}
                </Dialog.Description>
              </div>
              <Dialog.Close className="press grid size-11 place-items-center rounded-md text-ink hover:bg-hold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40">
                <X className="size-4" aria-hidden />
                <span className="sr-only">關閉</span>
              </Dialog.Close>
            </div>

            <form
              className="mt-4 flex flex-col gap-3"
              onSubmit={(event) => {
                event.preventDefault();
                save();
              }}
            >
              <label className="flex flex-col gap-1 text-sm font-medium">
                借車人
                <input
                  name="borrower"
                  autoComplete="name"
                  maxLength={40}
                  required
                  value={borrower}
                  onChange={(event) => setBorrower(event.target.value)}
                  placeholder="姓名"
                  className="h-11 rounded-md border border-line bg-bg px-3 text-base font-normal text-ink outline-none placeholder:text-faint focus-visible:ring-2 focus-visible:ring-accent/40"
                />
              </label>
              <label className="flex flex-col gap-1 text-sm font-medium">
                <span className="flex items-baseline gap-2">
                  司機
                  <span className="font-normal text-faint">可選</span>
                </span>
                <input
                  name="driver"
                  autoComplete="name"
                  maxLength={40}
                  value={driver}
                  onChange={(event) => setDriver(event.target.value)}
                  placeholder="司機姓名"
                  className="h-11 rounded-md border border-line bg-bg px-3 text-base font-normal text-ink outline-none placeholder:text-faint focus-visible:ring-2 focus-visible:ring-accent/40"
                />
              </label>
              <label className="flex flex-col gap-1 text-sm font-medium">
                去邊
                <input
                  name="destination"
                  maxLength={80}
                  required
                  value={destination}
                  onChange={(event) => setDestination(event.target.value)}
                  placeholder="工地或目的地"
                  className="h-11 rounded-md border border-line bg-bg px-3 text-base font-normal text-ink outline-none placeholder:text-faint focus-visible:ring-2 focus-visible:ring-accent/40"
                />
              </label>
              <label className="flex flex-col gap-1 text-sm font-medium">
                <span className="flex items-baseline gap-2">
                  備註
                  <span className="font-normal text-faint">可選</span>
                </span>
                <input
                  name="note"
                  maxLength={60}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="例如 09:30 出發"
                  className="h-11 rounded-md border border-line bg-bg px-3 text-base font-normal text-ink outline-none placeholder:text-faint focus-visible:ring-2 focus-visible:ring-accent/40"
                />
              </label>

              {error ? (
                <p role="alert" className="text-sm text-ink">
                  {error}
                </p>
              ) : null}

              <div className="mt-1 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                {existing ? (
                  <Button variant="ghost" className="sm:px-2" onClick={release}>
                    {confirmRelease ? "確認取消借用" : "取消借用"}
                  </Button>
                ) : (
                  <span />
                )}
                <Button type="submit" disabled={!complete || matchesExisting}>
                  保存
                </Button>
                <p className="text-xs text-muted">手動保存</p>
              </div>
            </form>
          </Dialog.Content>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
