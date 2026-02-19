"use client";

import { useEffect } from "react";
import { useEntries } from "@/components/EntriesProvider";
import { ErrorBanner } from "@/components/ErrorBanner";
import { RACE_DATE } from "@/lib/types";

export default function OverviewPage() {
  const { entries, loading, error, refresh } = useEntries();

  useEffect(() => {
    refresh();
  }, [refresh]);

  const completed = entries.filter((e) => e.completed).length;
  const total = entries.length;
  const trainingDone = entries.filter((e) => e.trainingDone).length;
  const aiDone = entries.filter((e) => e.aiDone).length;
  const completionPct = total > 0 ? Math.round((completed / total) * 100) : 0;
  const trainingPct = total > 0 ? Math.round((trainingDone / total) * 100) : 0;
  const aiPct = total > 0 ? Math.round((aiDone / total) * 100) : 0;

  const today = new Date();
  const race = new Date(RACE_DATE + "T12:00:00");
  const daysToRace = Math.max(
    0,
    Math.ceil((race.getTime() - today.getTime()) / (24 * 60 * 60 * 1000))
  );

  if (loading && entries.length === 0) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-whoop-border border-t-whoop-teal" />
        <p className="text-whoop-muted text-sm">Loading...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-6">
      <header className="mb-6">
        <h1 className="text-whoop-muted text-xs font-semibold uppercase tracking-widest">
          Overview
        </h1>
        <p className="mt-1 text-2xl font-bold tracking-tight text-white">
          Your progress
        </p>
        <p className="mt-0.5 text-sm text-whoop-muted">
          Half Marathon (Apr 26–27) · AI Upskilling
        </p>
      </header>

      {error && <ErrorBanner error={error} onRetry={() => refresh()} />}

      <div className="mb-6 rounded-2xl border border-whoop-border bg-whoop-card p-8 text-center shadow-xl">
        <p className="text-whoop-muted text-[10px] font-semibold uppercase tracking-wider">
          Days until race
        </p>
        <p className="mt-2 text-5xl font-bold tabular-nums text-whoop-green">
          {daysToRace}
        </p>
        <p className="mt-1 text-sm text-whoop-muted">Apr 26–27, 2026</p>
      </div>

      <div className="space-y-4">
        <div className="rounded-2xl border border-whoop-border bg-whoop-card p-5 shadow-lg">
          <p className="text-whoop-muted text-[10px] font-semibold uppercase tracking-wider">
            Days completed
          </p>
          <div className="mt-3 flex items-center gap-4">
            <div className="h-3 flex-1 overflow-hidden rounded-full bg-whoop-surface">
              <div
                className="h-full rounded-full bg-whoop-green transition-all duration-500"
                style={{ width: `${completionPct}%` }}
              />
            </div>
            <span className="text-lg font-bold tabular-nums text-white">
              {completed}/{total}
            </span>
          </div>
          <p className="mt-1.5 text-sm text-whoop-muted">
            {completionPct}% of plan
          </p>
        </div>

        <div className="rounded-2xl border border-whoop-border bg-whoop-card p-5 shadow-lg">
          <p className="text-whoop-muted text-[10px] font-semibold uppercase tracking-wider">
            Training sessions
          </p>
          <div className="mt-3 flex items-center gap-4">
            <div className="h-3 flex-1 overflow-hidden rounded-full bg-whoop-surface">
              <div
                className="h-full rounded-full bg-whoop-strain transition-all duration-500"
                style={{ width: `${trainingPct}%` }}
              />
            </div>
            <span className="text-lg font-bold tabular-nums text-white">
              {trainingDone}/{total}
            </span>
          </div>
          <p className="mt-1.5 text-sm text-whoop-muted">{trainingPct}% done</p>
        </div>

        <div className="rounded-2xl border border-whoop-border bg-whoop-card p-5 shadow-lg">
          <p className="text-whoop-muted text-[10px] font-semibold uppercase tracking-wider">
            AI (1h) sessions
          </p>
          <div className="mt-3 flex items-center gap-4">
            <div className="h-3 flex-1 overflow-hidden rounded-full bg-whoop-surface">
              <div
                className="h-full rounded-full bg-whoop-teal transition-all duration-500"
                style={{ width: `${aiPct}%` }}
              />
            </div>
            <span className="text-lg font-bold tabular-nums text-white">
              {aiDone}/{total}
            </span>
          </div>
          <p className="mt-1.5 text-sm text-whoop-muted">{aiPct}% done</p>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-whoop-border bg-whoop-surface/50 p-5 shadow-lg">
        <p className="text-whoop-muted text-[10px] font-semibold uppercase tracking-wider">
          Strategy
        </p>
        <p className="mt-2 text-sm leading-relaxed text-zinc-300">
          Morning runs Tue/Thu, weekend long run Sat, evening gym & study. AI
          upskilling (AI-102, SecureCare, Creative Learning LMS, Azure labs) 1h
          daily.
        </p>
        <p className="mt-3 text-xs leading-relaxed text-whoop-muted">
          Race weekend: plan logistics, bib pickup, hydration, light
          carb-focused dinner the day before.
        </p>
      </div>
    </div>
  );
}
