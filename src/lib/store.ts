"use client";

import type { DayEntry } from "./types";
import { TRACKING_START, TRACKING_END } from "./types";
import { SEED_ENTRIES } from "./seed-data";
import {
  supabase,
  TRACKER_LOGS_TABLE,
  type TrackerLogRow,
} from "./supabase";

const STORAGE_KEY = "training-tracker-entries";

function loadFromStorage(): Map<string, Partial<DayEntry>> {
  if (typeof window === "undefined") return new Map();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Map();
    const arr = JSON.parse(raw) as Array<{ date: string } & Partial<DayEntry>>;
    const map = new Map<string, Partial<DayEntry>>();
    arr.forEach((item) => {
      const { date, ...rest } = item;
      map.set(date, rest);
    });
    return map;
  } catch {
    return new Map();
  }
}

function saveToStorage(map: Map<string, Partial<DayEntry>>) {
  if (typeof window === "undefined") return;
  const arr = Array.from(map.entries()).map(([date, rest]) => ({ date, ...rest }));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
}

function ensureTaskDoneLength(arr: boolean[] | undefined, length: number): boolean[] {
  const a = Array.isArray(arr) ? arr : [];
  const out = [...a];
  while (out.length < length) out.push(false);
  return out.slice(0, length);
}

function mergeWithSeed(logs: TrackerLogRow[]): DayEntry[] {
  const logMap = new Map(logs.map((r) => [r.date, r]));
  return SEED_ENTRIES.map((base) => {
    const log = logMap.get(base.date);
    if (!log) return base;
    return {
      ...base,
      completed: log.completed,
      trainingDone: log.training_done,
      aiDone: log.ai_done,
      notes: log.notes ?? "",
      trainingTasksDone: ensureTaskDoneLength(log.training_tasks_done, base.trainingItems.length),
      aiTasksDone: ensureTaskDoneLength(log.ai_tasks_done, base.aiItems.length),
      otherTasksDone: ensureTaskDoneLength(log.other_tasks_done, base.otherItems.length),
    };
  });
}

export type GetEntriesResult =
  | { ok: true; entries: DayEntry[] }
  | { ok: false; entries: DayEntry[]; error: string };

export async function getEntries(): Promise<GetEntriesResult> {
  if (supabase) {
    const { data, error } = await supabase
      .from(TRACKER_LOGS_TABLE)
      .select("date, completed, training_done, ai_done, notes, updated_at, training_tasks_done, ai_tasks_done, other_tasks_done")
      .order("date", { ascending: true });
    if (error) {
      return {
        ok: false,
        entries: mergeWithSeed([]),
        error: error.message,
      };
    }
    const logs = (data ?? []) as TrackerLogRow[];
    return { ok: true, entries: mergeWithSeed(logs) };
  }
  const stored = loadFromStorage();
  const entries = SEED_ENTRIES.map((base) => {
    const overrides = stored.get(base.date);
    if (!overrides) return base;
    const merged = { ...base, ...overrides } as DayEntry;
    if (Array.isArray(merged.trainingTasksDone))
      merged.trainingTasksDone = ensureTaskDoneLength(merged.trainingTasksDone, base.trainingItems.length);
    if (Array.isArray(merged.aiTasksDone))
      merged.aiTasksDone = ensureTaskDoneLength(merged.aiTasksDone, base.aiItems.length);
    if (Array.isArray(merged.otherTasksDone))
      merged.otherTasksDone = ensureTaskDoneLength(merged.otherTasksDone, base.otherItems.length);
    return merged;
  });
  return { ok: true, entries };
}

export type TaskDoneUpdate = {
  section: "training" | "ai" | "other";
  index: number;
  done: boolean;
};

export type UpdateEntryResult = { ok: true } | { ok: false; error: string };

export async function updateEntry(
  date: string,
  updates: Partial<
    Pick<DayEntry, "completed" | "trainingDone" | "aiDone" | "notes"> & { taskDone?: TaskDoneUpdate }
  >
): Promise<UpdateEntryResult> {
  if (supabase) {
    const { data: existing } = await supabase
      .from(TRACKER_LOGS_TABLE)
      .select("completed, training_done, ai_done, notes, training_tasks_done, ai_tasks_done, other_tasks_done")
      .eq("date", date)
      .maybeSingle();
    const existingRow = existing as TrackerLogRow | null;
    let training_tasks_done = Array.isArray(existingRow?.training_tasks_done)
      ? [...existingRow.training_tasks_done]
      : [];
    let ai_tasks_done = Array.isArray(existingRow?.ai_tasks_done) ? [...existingRow.ai_tasks_done] : [];
    let other_tasks_done = Array.isArray(existingRow?.other_tasks_done) ? [...existingRow.other_tasks_done] : [];
    if (updates.taskDone) {
      const { section, index, done } = updates.taskDone;
      if (section === "training") {
        while (training_tasks_done.length <= index) training_tasks_done.push(false);
        training_tasks_done[index] = done;
      } else if (section === "ai") {
        while (ai_tasks_done.length <= index) ai_tasks_done.push(false);
        ai_tasks_done[index] = done;
      } else {
        while (other_tasks_done.length <= index) other_tasks_done.push(false);
        other_tasks_done[index] = done;
      }
    }
    const row: TrackerLogRow = {
      date,
      completed: updates.completed ?? (existingRow?.completed ?? false),
      training_done: updates.trainingDone ?? (existingRow?.training_done ?? false),
      ai_done: updates.aiDone ?? (existingRow?.ai_done ?? false),
      notes: updates.notes ?? existingRow?.notes ?? "",
      updated_at: new Date().toISOString(),
      training_tasks_done,
      ai_tasks_done,
      other_tasks_done,
    };
    const { error } = await supabase.from(TRACKER_LOGS_TABLE).upsert(row, {
      onConflict: "date",
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }
  const stored = loadFromStorage();
  const current = stored.get(date) ?? {};
  if (updates.taskDone) {
    const { section, index, done } = updates.taskDone;
    const key =
      section === "training"
        ? "trainingTasksDone"
        : section === "ai"
          ? "aiTasksDone"
          : "otherTasksDone";
    const arr = (current[key as keyof DayEntry] as boolean[] | undefined) ?? [];
    const next = [...arr];
    while (next.length <= index) next.push(false);
    next[index] = done;
    stored.set(date, { ...current, [key]: next });
  } else {
    stored.set(date, { ...current, ...updates });
  }
  saveToStorage(stored);
  return { ok: true };
}

export function getEntryByDate(entries: DayEntry[], date: string): DayEntry | undefined {
  return entries.find((e) => e.date === date);
}

export { TRACKING_START, TRACKING_END };
