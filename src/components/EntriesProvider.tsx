"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { DayEntry } from "@/lib/types";
import {
  getEntries as fetchEntries,
  updateEntry as persistEntry,
  type TaskDoneUpdate,
} from "@/lib/store";
import { SEED_ENTRIES } from "@/lib/seed-data";
import { supabaseConfigError } from "@/lib/supabase";

type EntriesContextValue = {
  entries: DayEntry[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  updateEntry: (
    date: string,
    updates: Partial<
      Pick<DayEntry, "completed" | "trainingDone" | "aiDone" | "notes"> & {
        taskDone?: TaskDoneUpdate;
      }
    >
  ) => Promise<{ ok: boolean; error?: string }>;
  getEntry: (date: string) => DayEntry | undefined;
};

const EntriesContext = createContext<EntriesContextValue | null>(null);

export function EntriesProvider({ children }: { children: React.ReactNode }) {
  const [entries, setEntries] = useState<DayEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    const timeoutMs = 12000;
    const withTimeout = <T,>(p: Promise<T>): Promise<T> =>
      Promise.race([
        p,
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("Request timed out. Check your connection or Supabase settings.")), timeoutMs)
        ),
      ]);
    try {
      if (supabaseConfigError) {
        const res = await withTimeout(fetchEntries());
        setEntries(res.entries);
        setError(supabaseConfigError);
        return;
      }
      const result = await withTimeout(fetchEntries());
      setEntries(result.entries);
      if (!result.ok) setError(result.error ?? "Failed to load data");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load data");
      setEntries(SEED_ENTRIES);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const updateEntry = useCallback(
    async (
      date: string,
      updates: Partial<
        Pick<DayEntry, "completed" | "trainingDone" | "aiDone" | "notes">
      >
    ) => {
      const result = await persistEntry(date, updates);
      if (!result.ok) return { ok: false, error: result.error };
      await refresh();
      return { ok: true };
    },
    [refresh]
  );

  const getEntry = useCallback(
    (date: string) => entries.find((e) => e.date === date),
    [entries]
  );

  const value = useMemo(
    () => ({ entries, loading, error, refresh, updateEntry, getEntry }),
    [entries, loading, error, refresh, updateEntry, getEntry]
  );

  return (
    <EntriesContext.Provider value={value}>
      {children}
    </EntriesContext.Provider>
  );
}

export function useEntries() {
  const ctx = useContext(EntriesContext);
  if (!ctx) throw new Error("useEntries must be used within EntriesProvider");
  return ctx;
}
