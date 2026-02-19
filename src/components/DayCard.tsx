"use client";

import type { DayEntry, TimeTask } from "@/lib/types";

type TaskSection = "training" | "ai" | "other";

type DayCardProps = {
  entry: DayEntry;
  onToggleTraining?: () => void;
  onToggleAI?: () => void;
  onToggleCompleted?: () => void;
  onNotesChange?: (notes: string) => void;
  onToggleTask?: (section: TaskSection, index: number) => void;
  showRings?: boolean;
  compact?: boolean;
};

function TimeTaskBlock({
  label,
  items,
  doneList,
  section,
  onToggleTask,
  accent,
}: {
  label: string;
  items: TimeTask[];
  doneList: boolean[];
  section: TaskSection;
  onToggleTask?: (section: TaskSection, index: number) => void;
  accent?: "strain" | "teal" | "muted";
}) {
  const accentClass =
    accent === "strain"
      ? "border-l-whoop-strain"
      : accent === "teal"
        ? "border-l-whoop-teal"
        : "border-l-whoop-border";
  const doneColor =
    accent === "strain"
      ? "text-whoop-strain"
      : accent === "teal"
        ? "text-whoop-teal"
        : "text-whoop-green";
  return (
    <div
      className={`border-l-2 pl-3 py-2 rounded-r-md bg-whoop-surface/40 ${accentClass}`}
    >
      <p className="text-[10px] font-semibold uppercase tracking-wider text-whoop-muted">
        {label}
      </p>
      <ul className="mt-1.5 space-y-2">
        {items.map((item, i) => {
          const done = doneList[i] === true;
          return (
            <li key={i} className="flex gap-3 items-center">
              <span className="shrink-0 w-24 font-mono text-[11px] text-whoop-muted tabular-nums">
                {item.time}
              </span>
              <span
                className={`text-[13px] leading-relaxed min-w-0 flex-1 ${done ? "text-whoop-muted line-through" : "text-zinc-200"}`}
              >
                {item.task}
              </span>
              {onToggleTask && (
                <button
                  type="button"
                  onClick={() => onToggleTask(section, i)}
                  className={`shrink-0 flex h-8 w-8 items-center justify-center rounded-full border-2 transition-all hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-whoop-card ${
                    done
                      ? "border-whoop-green bg-whoop-green/15"
                      : "border-whoop-border hover:border-whoop-green/50"
                  }`}
                  title={done ? "Mark not done" : "Mark done"}
                  aria-pressed={done}
                >
                  {done ? (
                    <svg className={`h-4 w-4 ${doneColor}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  ) : (
                    <span className="text-whoop-muted text-xs font-medium">✓</span>
                  )}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function DayCard({
  entry,
  onToggleTraining,
  onToggleAI,
  onToggleCompleted,
  onNotesChange,
  onToggleTask,
  showRings = true,
  compact = false,
}: DayCardProps) {
  return (
    <article className="rounded-2xl border border-whoop-border bg-whoop-card overflow-hidden shadow-xl">
      {/* Header row */}
      <div className="flex items-start justify-between gap-4 p-4 pb-3 border-b border-whoop-border/80">
        <div>
          <p className="text-whoop-muted text-[10px] font-semibold uppercase tracking-widest">
            {entry.dayOfWeek}
          </p>
          <p className="text-lg font-bold text-white tracking-tight">
            {new Date(entry.date + "T12:00:00").toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </p>
        </div>
        {showRings && (
          <div className="flex gap-3">
            <div className="flex flex-col items-center gap-0.5">
              <button
                type="button"
                onClick={onToggleTraining}
                className="flex h-11 w-11 items-center justify-center rounded-full border-2 transition-all hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-whoop-card"
                style={{
                  borderColor: entry.trainingDone ? "var(--whoop-strain)" : "var(--whoop-border)",
                  backgroundColor: entry.trainingDone ? "rgba(255,107,53,0.12)" : "transparent",
                }}
                title="Training done"
                aria-pressed={entry.trainingDone}
              >
                {entry.trainingDone ? (
                  <span className="text-whoop-strain text-lg font-bold">✓</span>
                ) : (
                  <span className="text-whoop-muted text-xs font-medium">Run</span>
                )}
              </button>
              <span className="text-[10px] text-whoop-muted font-medium">Training</span>
            </div>
            <div className="flex flex-col items-center gap-0.5">
              <button
                type="button"
                onClick={onToggleAI}
                className="flex h-11 w-11 items-center justify-center rounded-full border-2 transition-all hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-whoop-card"
                style={{
                  borderColor: entry.aiDone ? "var(--whoop-teal)" : "var(--whoop-border)",
                  backgroundColor: entry.aiDone ? "rgba(0,184,212,0.12)" : "transparent",
                }}
                title="AI (1h) done"
                aria-pressed={entry.aiDone}
              >
                {entry.aiDone ? (
                  <span className="text-whoop-teal text-lg font-bold">✓</span>
                ) : (
                  <span className="text-whoop-muted text-xs font-medium">AI</span>
                )}
              </button>
              <span className="text-[10px] text-whoop-muted font-medium">AI 1h</span>
            </div>
            <div className="flex flex-col items-center gap-0.5">
              <button
                type="button"
                onClick={onToggleCompleted}
                className="flex h-11 w-11 items-center justify-center rounded-full border-2 transition-all hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-whoop-card"
                style={{
                  borderColor: entry.completed ? "var(--whoop-green)" : "var(--whoop-border)",
                  backgroundColor: entry.completed ? "rgba(0,200,83,0.12)" : "transparent",
                }}
                title="Day completed"
                aria-pressed={entry.completed}
              >
                {entry.completed ? (
                  <span className="text-whoop-green text-lg font-bold">✓</span>
                ) : (
                  <span className="text-whoop-muted text-xs font-medium">✓</span>
                )}
              </button>
              <span className="text-[10px] text-whoop-muted font-medium">Done</span>
            </div>
          </div>
        )}
      </div>

      {!compact && (
        <div className="p-4 pt-3 space-y-3">
          <TimeTaskBlock
            label="Training"
            items={entry.trainingItems}
            doneList={entry.trainingTasksDone}
            section="training"
            onToggleTask={onToggleTask}
            accent="strain"
          />
          <TimeTaskBlock
            label="AI (1h)"
            items={entry.aiItems}
            doneList={entry.aiTasksDone}
            section="ai"
            onToggleTask={onToggleTask}
            accent="teal"
          />
          <TimeTaskBlock
            label="Other / Prep"
            items={entry.otherItems}
            doneList={entry.otherTasksDone}
            section="other"
            onToggleTask={onToggleTask}
            accent="muted"
          />
          {onNotesChange != null && (
            <div className="pt-2">
              <label className="text-whoop-muted text-[10px] font-semibold uppercase tracking-wider block mb-1.5">
                Notes
              </label>
              <textarea
                value={entry.notes}
                onChange={(e) => onNotesChange(e.target.value)}
                onBlur={(e) => onNotesChange(e.target.value)}
                placeholder="Add notes for this day..."
                className="w-full rounded-xl border border-whoop-border bg-whoop-surface px-3 py-2.5 text-sm text-white placeholder:text-whoop-muted/70 focus:border-whoop-teal focus:outline-none focus:ring-1 focus:ring-whoop-teal resize-none"
                rows={2}
              />
            </div>
          )}
        </div>
      )}
    </article>
  );
}
