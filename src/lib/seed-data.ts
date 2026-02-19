import type { DayEntry, TimeTask } from "./types";
import { TRACKING_START, TRACKING_END } from "./types";

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;

function getDayName(date: Date): DayEntry["dayOfWeek"] {
  return DAY_NAMES[date.getDay()] as DayEntry["dayOfWeek"];
}

function formatDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function addDays(d: Date, n: number): Date {
  const out = new Date(d);
  out.setDate(out.getDate() + n);
  return out;
}

function isBetween(dateStr: string, start: string, end: string): boolean {
  return dateStr >= start && dateStr <= end;
}

type Template = {
  training: string;
  trainingItems: TimeTask[];
  aiPlan: string;
  aiItems: TimeTask[];
  other: string;
  otherItems: TimeTask[];
};

const MONDAY: Template = {
  training: "Gym 6:00-7:30 PM: Strength (heavy legs Mon/Wed)",
  trainingItems: [{ time: "6:00–7:30 PM", task: "Gym: Strength (heavy legs Mon/Wed)" }],
  aiPlan: "9:00-10:00 PM: AI upskilling (AI-102 / AI Tracker)",
  aiItems: [{ time: "9:00–10:00 PM", task: "AI upskilling (AI-102 / AI Tracker)" }],
  other: "Work 7:30 AM-4:30 PM + meal prep/lunch pack; Wind down 10:00 PM; Lights out 10:30 PM",
  otherItems: [
    { time: "7:30 AM–4:30 PM", task: "Work + meal prep/lunch pack" },
    { time: "10:00 PM", task: "Wind down" },
    { time: "10:30 PM", task: "Lights out" },
  ],
};
const TUESDAY: Template = {
  training: "Run 5:30-6:15 AM (30-45m, 2:1 run/walk) + Gym 5:30-7:30 PM: Upper/Core or Active Recovery",
  trainingItems: [
    { time: "5:30–6:15 AM", task: "Run (30-45m, 2:1 run/walk)" },
    { time: "5:30–7:30 PM", task: "Gym: Upper/Core or Active Recovery" },
  ],
  aiPlan: "9:00-10:00 PM: AI dev (SecureCare updates / Creative Learning LMS)",
  aiItems: [{ time: "9:00–10:00 PM", task: "AI dev (SecureCare / Creative Learning LMS)" }],
  other: "Work 7:30 AM-4:30 PM; Wind down 10:00 PM; Lights out 10:30 PM",
  otherItems: [
    { time: "7:30 AM–4:30 PM", task: "Work" },
    { time: "10:00 PM", task: "Wind down" },
    { time: "10:30 PM", task: "Lights out" },
  ],
};
const WEDNESDAY: Template = {
  training: "Gym 6:00-7:30 PM: Strength (heavy legs Mon/Wed)",
  trainingItems: [{ time: "6:00–7:30 PM", task: "Gym: Strength (heavy legs Mon/Wed)" }],
  aiPlan: "9:00-10:00 PM: AI upskilling (AI-102 / AI Tracker)",
  aiItems: [{ time: "9:00–10:00 PM", task: "AI upskilling (AI-102 / AI Tracker)" }],
  other: "Work 7:30 AM-4:30 PM + meal prep/lunch pack; Wind down 10:00 PM; Lights out 10:30 PM",
  otherItems: [
    { time: "7:30 AM–4:30 PM", task: "Work + meal prep/lunch pack" },
    { time: "10:00 PM", task: "Wind down" },
    { time: "10:30 PM", task: "Lights out" },
  ],
};
const THURSDAY: Template = {
  training: "Run 5:30-6:15 AM (30-45m, 2:1 run/walk) + Gym 5:30-7:30 PM: Upper/Core or Active Recovery",
  trainingItems: [
    { time: "5:30–6:15 AM", task: "Run (30-45m, 2:1 run/walk)" },
    { time: "5:30–7:30 PM", task: "Gym: Upper/Core or Active Recovery" },
  ],
  aiPlan: "9:00-10:00 PM: AI dev (SecureCare updates / Creative Learning LMS)",
  aiItems: [{ time: "9:00–10:00 PM", task: "AI dev (SecureCare / Creative Learning LMS)" }],
  other: "Work 7:30 AM-4:30 PM; Wind down 10:00 PM; Lights out 10:30 PM",
  otherItems: [
    { time: "7:30 AM–4:30 PM", task: "Work" },
    { time: "10:00 PM", task: "Wind down" },
    { time: "10:30 PM", task: "Lights out" },
  ],
};
const FRIDAY: Template = {
  training: "Gym 6:00-7:30 PM: Strength (heavy legs Mon/Wed)",
  trainingItems: [{ time: "6:00–7:30 PM", task: "Gym: Strength (heavy legs Mon/Wed)" }],
  aiPlan: "9:00-10:00 PM: AI upskilling (AI-102 / AI Tracker)",
  aiItems: [{ time: "9:00–10:00 PM", task: "AI upskilling (AI-102 / AI Tracker)" }],
  other: "Work 7:30 AM-4:30 PM + meal prep/lunch pack; Wind down 10:00 PM; Lights out 10:30 PM",
  otherItems: [
    { time: "7:30 AM–4:30 PM", task: "Work + meal prep/lunch pack" },
    { time: "10:00 PM", task: "Wind down" },
    { time: "10:30 PM", task: "Lights out" },
  ],
};
const SATURDAY: Template = {
  training: "Long run 7:00-9:00 AM (easy pace, run/walk) + stretch/refuel",
  trainingItems: [{ time: "7:00–9:00 AM", task: "Long run (easy pace, run/walk) + stretch/refuel" }],
  aiPlan: "1h AI upskilling (Azure labs) - flexible",
  aiItems: [{ time: "Flexible", task: "1h AI upskilling (Azure labs)" }],
  other: "Stay off feet; recovery focus; Lights out 10:30 PM",
  otherItems: [
    { time: "—", task: "Stay off feet; recovery focus" },
    { time: "10:30 PM", task: "Lights out" },
  ],
};
const SUNDAY: Template = {
  training: "Rest day (light walk or yoga ok)",
  trainingItems: [{ time: "—", task: "Rest day (light walk or yoga ok)" }],
  aiPlan: "1h AI upskilling - flexible",
  aiItems: [{ time: "Flexible", task: "1h AI upskilling" }],
  other: "Meal prep (Mon-Wed) in evening; Lights out 10:30 PM",
  otherItems: [
    { time: "Evening", task: "Meal prep (Mon-Wed)" },
    { time: "10:30 PM", task: "Lights out" },
  ],
};

const TEMPLATES: Record<DayEntry["dayOfWeek"], Template> = {
  Monday: MONDAY,
  Tuesday: TUESDAY,
  Wednesday: WEDNESDAY,
  Thursday: THURSDAY,
  Friday: FRIDAY,
  Saturday: SATURDAY,
  Sunday: SUNDAY,
};

export function buildSeedEntries(): DayEntry[] {
  const start = new Date(TRACKING_START + "T12:00:00");
  const end = new Date(TRACKING_END + "T12:00:00");
  const entries: DayEntry[] = [];
  let d = new Date(start);
  while (d <= end) {
    const dateStr = formatDate(d);
    const dayName = getDayName(d);
    const t = TEMPLATES[dayName];
    entries.push({
      date: dateStr,
      dayOfWeek: dayName,
      training: t.training,
      trainingItems: t.trainingItems,
      trainingTasksDone: t.trainingItems.map(() => false),
      aiPlan: t.aiPlan,
      aiItems: t.aiItems,
      aiTasksDone: t.aiItems.map(() => false),
      other: t.other,
      otherItems: t.otherItems,
      otherTasksDone: t.otherItems.map(() => false),
      completed: false,
      trainingDone: false,
      aiDone: false,
      notes: "",
    });
    d = addDays(d, 1);
  }
  return entries;
}

export function getWeekRanges(): { start: string; end: string; label: string }[] {
  const start = new Date(TRACKING_START + "T12:00:00");
  const end = new Date(TRACKING_END + "T12:00:00");
  const ranges: { start: string; end: string; label: string }[] = [];
  let weekStart = new Date(start);
  weekStart.setDate(weekStart.getDate() - weekStart.getDay() + 1); // Monday
  const formatter = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });
  while (weekStart <= end) {
    const weekEnd = addDays(weekStart, 6);
    const rangeStart = formatDate(weekStart);
    const rangeEnd = formatDate(weekEnd > end ? end : weekEnd);
    ranges.push({
      start: rangeStart,
      end: rangeEnd,
      label: `Week of ${formatter.format(weekStart)} – ${formatter.format(weekEnd)}`,
    });
    weekStart = addDays(weekStart, 7);
  }
  return ranges;
}

export const SEED_ENTRIES = buildSeedEntries();
export const WEEK_RANGES = getWeekRanges();
