export const JOB_COLORS = ["red", "yellow", "orange", "green", "blue", "purple"] as const;

export type JobColor = (typeof JOB_COLORS)[number];

export const JOB_HEX: Record<JobColor, string> = {
  red: "#e24b4b",
  yellow: "#e6c15a",
  orange: "#e8883a",
  green: "#3cba6e",
  blue: "#4c8dff",
  purple: "#a06bff",
};

export type ReopenMode = "remember" | "today";

export type Job = {
  id: JobColor;
  name: string;
  enabled: boolean;
};

export type TipEntry = {
  /** YYYY-MM-DD */
  date: string;
  jobId: JobColor;
  cents: number;
};

export function defaultJobs(): Job[] {
  return JOB_COLORS.map((id) => ({
    id,
    name: id[0]!.toUpperCase() + id.slice(1),
    enabled: true,
  }));
}

export function todayISO(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseISO(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y!, (m ?? 1) - 1, d ?? 1);
}

export function formatMoney(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(Math.round(cents));
  const dollars = Math.floor(abs / 100);
  const rem = String(abs % 100).padStart(2, "0");
  return `${sign}$${dollars.toLocaleString("en-US")}.${rem}`;
}

export function entryKey(date: string, jobId: JobColor): string {
  return `${date}|${jobId}`;
}

export function startOfWeek(iso: string): string {
  const date = parseISO(iso);
  const day = date.getDay();
  date.setDate(date.getDate() - day);
  return todayISO(date);
}

export function addDays(iso: string, days: number): string {
  const date = parseISO(iso);
  date.setDate(date.getDate() + days);
  return todayISO(date);
}

export function monthLabel(year: number, month: number): string {
  return new Date(year, month, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

export function weekdayLabels(): string[] {
  return ["S", "M", "T", "W", "T", "F", "S"];
}

export type DayCell = {
  iso: string;
  inMonth: boolean;
  day: number;
};

export function monthGrid(year: number, month: number): DayCell[] {
  const first = new Date(year, month, 1);
  const startPad = first.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: DayCell[] = [];
  const prevDays = new Date(year, month, 0).getDate();
  for (let i = startPad - 1; i >= 0; i--) {
    const day = prevDays - i;
    const date = new Date(year, month - 1, day);
    cells.push({ iso: todayISO(date), inMonth: false, day });
  }
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({ iso: todayISO(new Date(year, month, day)), inMonth: true, day });
  }
  while (cells.length % 7 !== 0) {
    const day = cells.length - (startPad + daysInMonth) + 1;
    const date = new Date(year, month + 1, day);
    cells.push({ iso: todayISO(date), inMonth: false, day: date.getDate() });
  }
  return cells;
}
