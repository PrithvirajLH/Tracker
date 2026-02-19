-- Per-task done state: one boolean per item in training/ai/other lists
alter table public.tracker_logs
  add column if not exists training_tasks_done jsonb not null default '[]',
  add column if not exists ai_tasks_done jsonb not null default '[]',
  add column if not exists other_tasks_done jsonb not null default '[]';
