import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
const supabaseAnonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();

// Accept JWT (eyJ) or new publishable key (sb_publishable_)
const isValidAnonKey =
  supabaseAnonKey.startsWith("eyJ") || supabaseAnonKey.startsWith("sb_publishable_");
const hasValidConfig = supabaseUrl.length > 0 && supabaseAnonKey.length > 0;

export const supabase: SupabaseClient | null =
  hasValidConfig && isValidAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

export const supabaseConfigError =
  hasValidConfig && !isValidAnonKey
    ? "Use the anon public key (JWT or publishable) from Supabase → Settings → API."
    : null;

export type TrackerLogRow = {
  date: string;
  completed: boolean;
  training_done: boolean;
  ai_done: boolean;
  notes: string;
  updated_at: string;
  training_tasks_done?: boolean[];
  ai_tasks_done?: boolean[];
  other_tasks_done?: boolean[];
};

export const TRACKER_LOGS_TABLE = "tracker_logs";
