"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useEntries } from "@/components/EntriesProvider";
import { DayCard } from "@/components/DayCard";
import { ErrorBanner } from "@/components/ErrorBanner";
import { Ring } from "@/components/Ring";
import { TRACKING_START, TRACKING_END, RACE_DATE } from "@/lib/types";

function getTodayDateStr(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function TodayPage() {
  const { entries, loading, error, refresh, updateEntry, getEntry } = useEntries();
  const todayStr = getTodayDateStr();
  const todayEntry = getEntry(todayStr);

  useEffect(() => {
    refresh();
  }, [refresh]);

  if (loading && entries.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-whoop-border border-t-whoop-teal" />
        <p className="text-whoop-muted text-sm">Loading your data...</p>
      </div>
    );
  }

  const isInRange = todayStr >= TRACKING_START && todayStr <= TRACKING_END;
  const raceDate = new Date(RACE_DATE + "T12:00:00");
  const today = new Date(todayStr + "T12:00:00");
  const daysToRace = Math.max(
    0,
    Math.ceil((raceDate.getTime() - today.getTime()) / (24 * 60 * 60 * 1000))
  );
  const completedCount = entries.filter((e) => e.completed).length;
  const totalInRange = entries.length;

  return (
    <div className="mx-auto max-w-lg px-4 py-6">
      {error && <ErrorBanner error={error} onRetry={() => refresh()} />}

      <header className="mb-6">
        <h1 className="text-whoop-muted text-xs font-semibold uppercase tracking-widest">
          Training & Upskilling
        </h1>
        <p className="mt-1 text-2xl font-bold tracking-tight text-white">
          {todayEntry
            ? new Date(todayStr + "T12:00:00").toLocaleDateString("en-US", {
                weekday: "long",
                month: "short",
                day: "numeric",
              })
            : "Today"}
        </p>
        <p className="mt-0.5 text-sm text-whoop-muted">
          Half Marathon (Apr 26–27) · AI Development
        </p>
      </header>

      {todayEntry && (
        <div className="mb-6 flex justify-around rounded-2xl border border-whoop-border bg-whoop-card p-6 shadow-lg">
          <Ring
            value={todayEntry.trainingDone ? 1 : 0}
            label="Training"
            color="var(--whoop-strain)"
          />
          <Ring
            value={todayEntry.aiDone ? 1 : 0}
            label="AI 1h"
            color="var(--whoop-teal)"
          />
          <Ring
            value={todayEntry.completed ? 1 : 0}
            label="Day"
            sublabel={todayEntry.completed ? "Done" : "In progress"}
            color="var(--whoop-green)"
          />
        </div>
      )}

      <div className="mb-6 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-whoop-border bg-whoop-card p-4 shadow-md">
          <p className="text-whoop-muted text-[10px] font-semibold uppercase tracking-wider">
            Days to race
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-white">
            {daysToRace}
          </p>
        </div>
        <div className="rounded-xl border border-whoop-border bg-whoop-card p-4 shadow-md">
          <p className="text-whoop-muted text-[10px] font-semibold uppercase tracking-wider">
            Completed
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-whoop-green">
            {completedCount}
            <span className="text-sm font-normal text-whoop-muted">
              {" "}
              / {totalInRange}
            </span>
          </p>
        </div>
      </div>

      {todayEntry && isInRange ? (
        <DayCard
          entry={todayEntry}
          showRings={false}
          onToggleTraining={() =>
            updateEntry(todayStr, { trainingDone: !todayEntry.trainingDone })
          }
          onToggleAI={() => updateEntry(todayStr, { aiDone: !todayEntry.aiDone })}
          onToggleCompleted={() =>
            updateEntry(todayStr, { completed: !todayEntry.completed })
          }
          onNotesChange={(notes) => updateEntry(todayStr, { notes })}
          onToggleTask={(section, index) => {
            const arr =
              section === "training"
                ? todayEntry.trainingTasksDone
                : section === "ai"
                  ? todayEntry.aiTasksDone
                  : todayEntry.otherTasksDone;
            const done = !(arr[index] === true);
            updateEntry(todayStr, { taskDone: { section, index, done } });
          }}
        />
      ) : todayEntry == null || !isInRange ? (
        <div className="rounded-2xl border border-whoop-border bg-whoop-card p-6 text-center shadow-lg">
          <p className="text-whoop-muted">
            {isInRange
              ? "No plan for today in this tracker."
              : `Tracker runs from ${new Date(TRACKING_START).toLocaleDateString("en-US")} to ${new Date(TRACKING_END).toLocaleDateString("en-US")}.`}
          </p>
          <Link
            href="/week"
            className="mt-4 inline-block text-sm font-medium text-whoop-teal hover:underline"
          >
            View week →
          </Link>
        </div>
      ) : null}
    </div>
  );
}
