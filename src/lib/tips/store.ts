import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  defaultJobs,
  entryKey,
  type Job,
  type JobColor,
  type ReopenMode,
  type TipEntry,
} from "./model";

type TipsState = {
  jobs: Job[];
  entries: TipEntry[];
  reopen: ReopenMode;
  lastViewed: string | null;
  setJobName: (id: JobColor, name: string) => void;
  setJobEnabled: (id: JobColor, enabled: boolean) => void;
  setAmount: (date: string, jobId: JobColor, cents: number) => void;
  setReopen: (mode: ReopenMode) => void;
  setLastViewed: (iso: string) => void;
};

export const useTips = create<TipsState>()(
  persist(
    (set) => ({
      jobs: defaultJobs(),
      entries: [],
      reopen: "today",
      lastViewed: null,
      setJobName: (id, name) =>
        set((state) => ({
          jobs: state.jobs.map((job) => (job.id === id ? { ...job, name: name.slice(0, 28) } : job)),
        })),
      setJobEnabled: (id, enabled) =>
        set((state) => ({
          jobs: state.jobs.map((job) => (job.id === id ? { ...job, enabled } : job)),
        })),
      setAmount: (date, jobId, cents) =>
        set((state) => {
          const safe = Number.isFinite(cents) ? Math.max(0, Math.round(cents)) : 0;
          const key = entryKey(date, jobId);
          const rest = state.entries.filter((entry) => entryKey(entry.date, entry.jobId) !== key);
          if (safe === 0) return { entries: rest };
          return { entries: [...rest, { date, jobId, cents: safe }] };
        }),
      setReopen: (mode) => set({ reopen: mode }),
      setLastViewed: (iso) => set({ lastViewed: iso }),
    }),
    { name: "tips-manager-v1" },
  ),
);
