-- If you see "column tracker_logs.training_tasks_done does not exist":
-- Run this in Supabase Dashboard → SQL Editor → New query → paste → Run.

ALTER TABLE public.tracker_logs
  ADD COLUMN IF NOT EXISTS training_tasks_done jsonb NOT NULL DEFAULT '[]';

ALTER TABLE public.tracker_logs
  ADD COLUMN IF NOT EXISTS ai_tasks_done jsonb NOT NULL DEFAULT '[]';

ALTER TABLE public.tracker_logs
  ADD COLUMN IF NOT EXISTS other_tasks_done jsonb NOT NULL DEFAULT '[]';
