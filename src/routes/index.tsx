import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { FleetBoard } from "@/components/fleet-board";
import { loadBoard, writeBoard, type BoardStore } from "@/lib/board-store";
import { boardMonday, clampMonday, hkToday, isMonday, type Booking } from "@/lib/fleet";

type WeekSearch = { week?: string };

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): WeekSearch => {
    const week = search.week;
    if (typeof week !== "string" || !isMonday(week)) return {};
    return { week };
  },
  component: Home,
});

function Home() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const monday = clampMonday(search.week ?? boardMonday(hkToday()));
  const [store, setStore] = useState<BoardStore>({ bookings: [], savedAt: null });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setStore(loadBoard());
    setReady(true);
  }, []);

  function commit(bookings: Booking[]) {
    setStore(writeBoard(bookings));
  }

  return (
    <FleetBoard
      monday={monday}
      bookings={ready ? store.bookings : []}
      savedAt={ready ? store.savedAt : null}
      ready={ready}
      onWeek={(next) => {
        const current = boardMonday(hkToday());
        void navigate({
          search: next === current ? {} : { week: next },
        });
      }}
      onCommit={commit}
    />
  );
}
