# Training & Upskilling Tracker

A **Whoop-style** Next.js app to track your daily training (Half Marathon prep) and AI upskilling from **Feb 18 – Apr 27, 2026**.

## Features

- **Today** – Today’s plan with Training / AI 1h / Day completion rings and a detailed day card (training, AI, other, notes).
- **Week** – Week-by-week view with prev/next; each day has toggles and notes.
- **Overview** – Days to race, completion %, training sessions %, AI sessions %, and strategy reminder.

Progress is stored in **Supabase** (or **localStorage** if Supabase is not configured).

## Supabase setup

1. Create a project at [supabase.com](https://supabase.com).
2. In the SQL Editor, run the migration:

```sql
-- From supabase/migrations/20260218000000_create_tracker_logs.sql
create table if not exists public.tracker_logs (
  date text primary key,
  completed boolean not null default false,
  training_done boolean not null default false,
  ai_done boolean not null default false,
  notes text not null default '',
  updated_at timestamptz not null default now()
);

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

alter table public.tracker_logs enable row level security;
create policy "Allow all for tracker_logs"
  on public.tracker_logs for all using (true) with check (true);
```

3. In **Settings → API**, copy your project URL and anon key.
4. Create `.env.local` in the project root:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

5. Restart the dev server. Data will sync to Supabase.

**Run the migration from the project (no SQL Editor):**

1. In Supabase → **Settings → Database**, copy the **Connection string** (URI). Replace `[YOUR-PASSWORD]` with your database password.
2. Add to `.env.local`: `SUPABASE_DB_URL=postgresql://...`
3. From the project root run: `npm run db:migrate`

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build

```bash
npm run build
npm start
```

## Tech

- **Next.js 15** (App Router), **TypeScript**, **Tailwind CSS**, **Supabase**
- Dark Whoop-style UI, ring progress, bottom nav, detailed readable cards
- Seed data from your PDF: Mon/Wed/Fri gym, Tue/Thu runs, Sat long run, Sun rest; daily 1h AI (AI-102, SecureCare, Creative Learning LMS, Azure labs)
