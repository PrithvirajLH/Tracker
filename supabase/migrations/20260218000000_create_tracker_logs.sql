-- Tracker logs: one row per day (user-editable state only; plan text comes from app seed)
create table if not exists public.tracker_logs (
  date text primary key,
  completed boolean not null default false,
  training_done boolean not null default false,
  ai_done boolean not null default false,
  notes text not null default '',
  updated_at timestamptz not null default now()
);

-- Optional: trigger to refresh updated_at on change
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists tracker_logs_updated_at on public.tracker_logs;
create trigger tracker_logs_updated_at
  before update on public.tracker_logs
  for each row execute function public.set_updated_at();

-- RLS: allow read/write for anon (no auth). Tighten later with auth.uid().
alter table public.tracker_logs enable row level security;

drop policy if exists "Allow all for tracker_logs" on public.tracker_logs;
create policy "Allow all for tracker_logs"
  on public.tracker_logs
  for all
  using (true)
  with check (true);

-- Index for listing by date (optional; date is PK)
-- create index if not exists idx_tracker_logs_date on public.tracker_logs (date);
