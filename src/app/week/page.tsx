"use client";

import { useEffect, useState } from "react";
import { useEntries } from "@/components/EntriesProvider";
import { DayCard } from "@/components/DayCard";
import { ErrorBanner } from "@/components/ErrorBanner";
import { WEEK_RANGES } from "@/lib/seed-data";
import { TRACKING_START } from "@/lib/types";

export default function WeekPage() {
  const { entries, loading, error, refresh, updateEntry } = useEntries();
  const [weekIndex, setWeekIndex] = useState(0);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const weeks = WEEK_RANGES;
  const currentWeek = weeks[weekIndex];
  const weekEntries = currentWeek
    ? entries.filter(
        (e) => e.date >= currentWeek.start && e.date <= currentWeek.end
      )
    : [];

  const todayStr = new Date().toISOString().slice(0, 10);

  return (
    <div className="mx-auto max-w-lg px-4 py-6">
      <header className="mb-6">
        <h1 className="text-whoop-muted text-xs font-semibold uppercase tracking-widest">
          Week
        </h1>
        <p className="mt-1 text-xl font-bold tracking-tight text-white">
          Weekly plan
        </p>
      </header>

      {error && <ErrorBanner error={error} onRetry={() => refresh()} />}

      <div className="mb-6 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setWeekIndex((i) => Math.max(0, i - 1))}
          disabled={weekIndex === 0}
          className="rounded-xl border border-whoop-border bg-whoop-card px-4 py-2.5 text-sm font-medium text-white transition-colors disabled:opacity-40 hover:enabled:bg-whoop-surface"
        >
          ← Prev
        </button>
        <span className="flex-1 text-center text-sm font-medium text-whoop-muted">
          {currentWeek?.label ?? "—"}
        </span>
        <button
          type="button"
          onClick={() => setWeekIndex((i) => Math.min(weeks.length - 1, i + 1))}
          disabled={weekIndex >= weeks.length - 1}
          className="rounded-xl border border-whoop-border bg-whoop-card px-4 py-2.5 text-sm font-medium text-white transition-colors disabled:opacity-40 hover:enabled:bg-whoop-surface"
        >
          Next →
        </button>
      </div>

      {loading && entries.length === 0 ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-whoop-border border-t-whoop-teal" />
        </div>
      ) : (
        <div className="space-y-4">
          {weekEntries.map((entry) => {
            const isToday = entry.date === todayStr;
            return (
              <div
                key={entry.date}
                className={
                  isToday
                    ? "ring-2 ring-whoop-teal ring-offset-2 ring-offset-whoop-bg rounded-2xl"
                    : ""
                }
              >
                <DayCard
                  entry={entry}
                  compact={false}
                  showRings={true}
                  onToggleTraining={() =>
                    updateEntry(entry.date, {
                      trainingDone: !entry.trainingDone,
                    })
                  }
                  onToggleAI={() =>
                    updateEntry(entry.date, { aiDone: !entry.aiDone })
                  }
                  onToggleCompleted={() =>
                    updateEntry(entry.date, { completed: !entry.completed })
                  }
                  onNotesChange={(notes) => updateEntry(entry.date, { notes })}
                  onToggleTask={(section, index) => {
                    const arr =
                      section === "training"
                        ? entry.trainingTasksDone
                        : section === "ai"
                          ? entry.aiTasksDone
                          : entry.otherTasksDone;
                    const done = !(arr[index] === true);
                    updateEntry(entry.date, {
                      taskDone: { section, index, done },
                    });
                  }}
                />
              </div>
            );
          })}
        </div>
      )}

      {!loading && weekEntries.length === 0 && (
        <div className="rounded-2xl border border-whoop-border bg-whoop-card p-6 text-center text-whoop-muted shadow-lg">
          No days in this week within the tracking window.
        </div>
      )}
    </div>
  );
}
