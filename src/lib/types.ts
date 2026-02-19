export type TimeTask = {
  time: string;
  task: string;
};

export type DayEntry = {
  date: string; // YYYY-MM-DD
  dayOfWeek: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday";
  training: string;
  trainingItems: TimeTask[];
  trainingTasksDone: boolean[];
  aiPlan: string;
  aiItems: TimeTask[];
  aiTasksDone: boolean[];
  other: string;
  otherItems: TimeTask[];
  otherTasksDone: boolean[];
  completed: boolean;
  trainingDone: boolean;
  aiDone: boolean;
  notes: string;
};

export type WeekRange = {
  start: string;
  end: string;
  label: string;
};

export const TRACKING_START = "2026-02-18";
export const TRACKING_END = "2026-04-27";
export const RACE_DATE = "2026-04-26";
