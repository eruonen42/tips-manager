import {
  addDays,
  type Job,
  type JobColor,
  parseISO,
  startOfWeek,
  type TipEntry,
} from "./model";

export type JobStat = {
  jobId: JobColor;
  name: string;
  cents: number;
};

export type PeriodStat = {
  label: string;
  key: string;
  cents: number;
  byJob: JobStat[];
};

function jobsById(jobs: Job[]): Map<JobColor, Job> {
  return new Map(jobs.map((job) => [job.id, job]));
}

function sumByJob(entries: TipEntry[], jobs: Job[]): JobStat[] {
  const map = jobsById(jobs);
  const totals = new Map<JobColor, number>();
  for (const entry of entries) {
    if (entry.cents === 0) continue;
    totals.set(entry.jobId, (totals.get(entry.jobId) ?? 0) + entry.cents);
  }
  return jobs
    .filter((job) => totals.has(job.id) || job.enabled)
    .map((job) => ({
      jobId: job.id,
      name: map.get(job.id)?.name ?? job.id,
      cents: totals.get(job.id) ?? 0,
    }));
}

function yearEntries(entries: TipEntry[], year: number): TipEntry[] {
  const prefix = `${year}-`;
  return entries.filter((entry) => entry.date.startsWith(prefix) && entry.cents !== 0);
}

export function yearTotals(entries: TipEntry[], jobs: Job[], year: number) {
  const scoped = yearEntries(entries, year);
  const byJob = sumByJob(scoped, jobs);
  const cents = byJob.reduce((sum, row) => sum + row.cents, 0);
  return { cents, byJob, count: scoped.length };
}

export function weeklyBreakdown(entries: TipEntry[], jobs: Job[], year: number): PeriodStat[] {
  const scoped = yearEntries(entries, year);
  const buckets = new Map<string, TipEntry[]>();
  for (const entry of scoped) {
    const key = startOfWeek(entry.date);
    const list = buckets.get(key) ?? [];
    list.push(entry);
    buckets.set(key, list);
  }
  return [...buckets.keys()]
    .sort()
    .map((key) => {
      const list = buckets.get(key) ?? [];
      const end = addDays(key, 6);
      const byJob = sumByJob(list, jobs).filter((row) => row.cents !== 0);
      const startDate = parseISO(key);
      const endDate = parseISO(end);
      const label = `${startDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })} – ${endDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;
      return {
        key,
        label,
        cents: byJob.reduce((sum, row) => sum + row.cents, 0),
        byJob,
      };
    });
}

export function monthlyBreakdown(entries: TipEntry[], jobs: Job[], year: number): PeriodStat[] {
  const scoped = yearEntries(entries, year);
  const buckets = new Map<string, TipEntry[]>();
  for (const entry of scoped) {
    const key = entry.date.slice(0, 7);
    const list = buckets.get(key) ?? [];
    list.push(entry);
    buckets.set(key, list);
  }
  return [...buckets.keys()]
    .sort()
    .map((key) => {
      const list = buckets.get(key) ?? [];
      const byJob = sumByJob(list, jobs).filter((row) => row.cents !== 0);
      const [y, m] = key.split("-").map(Number);
      const label = new Date(y!, (m ?? 1) - 1, 1).toLocaleDateString("en-US", {
        month: "long",
      });
      return {
        key,
        label,
        cents: byJob.reduce((sum, row) => sum + row.cents, 0),
        byJob,
      };
    });
}

export function average(rows: { cents: number }[]): number {
  if (rows.length === 0) return 0;
  return Math.round(rows.reduce((sum, row) => sum + row.cents, 0) / rows.length);
}

export function averageByJob(periods: PeriodStat[], jobs: Job[]): JobStat[] {
  return jobs.map((job) => {
    const values = periods.map(
      (period) => period.byJob.find((row) => row.jobId === job.id)?.cents ?? 0,
    );
    const present = values.filter((value) => value !== 0);
    const basis = present.length > 0 ? present : [];
    const cents =
      basis.length === 0 ? 0 : Math.round(basis.reduce((sum, value) => sum + value, 0) / basis.length);
    return { jobId: job.id, name: job.name, cents };
  });
}

export function dotsForDate(entries: TipEntry[], date: string, jobs: Job[]): JobColor[] {
  const enabled = new Set(jobs.filter((job) => job.enabled).map((job) => job.id));
  const seen = new Set<JobColor>();
  for (const entry of entries) {
    if (entry.date === date && entry.cents > 0 && enabled.has(entry.jobId)) {
      seen.add(entry.jobId);
    }
  }
  return jobs.filter((job) => seen.has(job.id)).map((job) => job.id);
}

export function amountFor(entries: TipEntry[], date: string, jobId: JobColor): number {
  return entries.find((entry) => entry.date === date && entry.jobId === jobId)?.cents ?? 0;
}
