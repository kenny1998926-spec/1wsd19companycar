create table if not exists bookings (
  id text primary key,
  car text not null,
  day date not null,
  slot text not null,
  borrower text not null,
  destination text not null,
  note text not null default '',
  updated_at timestamptz not null default now(),
  constraint bookings_car_chk check (car in ('GC', 'YX', 'ZA')),
  constraint bookings_slot_chk check (slot in ('am', 'pm')),
  constraint bookings_natural unique (car, day, slot)
);

create index if not exists bookings_day_idx on bookings (day);
