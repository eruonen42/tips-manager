import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  amountFor,
  average,
  averageByJob,
  dotsForDate,
  monthlyBreakdown,
  weeklyBreakdown,
  yearTotals,
} from "@/lib/tips/analytics";
import {
  formatMoney,
  JOB_HEX,
  monthGrid,
  monthLabel,
  parseISO,
  todayISO,
  weekdayLabels,
  type JobColor,
} from "@/lib/tips/model";
import { useTips } from "@/lib/tips/store";

export const Route = createFileRoute("/")({ component: TipsManager });

type Tab = "calendar" | "stats" | "jobs";
type StatTab = "week" | "month" | "year";

function TipsManager() {
  const jobs = useTips((s) => s.jobs);
  const entries = useTips((s) => s.entries);
  const setAmount = useTips((s) => s.setAmount);
  const setLastViewed = useTips((s) => s.setLastViewed);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<Tab>("calendar");
  const [cursor, setCursor] = useState("2026-01-01");
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    const state = useTips.getState();
    const next =
      state.reopen === "remember" && state.lastViewed ? state.lastViewed : todayISO();
    setCursor(next);
    setSelected(next);
    setReady(true);
  }, []);

  const viewed = parseISO(cursor);
  const year = viewed.getFullYear();
  const month = viewed.getMonth();
  const cells = useMemo(() => monthGrid(year, month), [year, month]);
  const today = todayISO();

  function shiftMonth(delta: number) {
    const next = new Date(year, month + delta, 1);
    const iso = todayISO(next);
    setCursor(iso);
    setLastViewed(iso);
  }

  function pickDay(iso: string) {
    setSelected(iso);
    setCursor(iso);
    setLastViewed(iso);
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-[#12110e] text-[#f3efe6]">
      <header className="flex items-end justify-between px-5 pt-6 pb-3">
        <div>
          <p className="text-[11px] tracking-[0.22em] text-[#a39888] uppercase">On this phone</p>
          <h1 className="font-display text-[2rem] leading-none font-medium tracking-tight">Tips</h1>
        </div>
        <p className="pb-1 text-right text-sm text-[#a39888]">
          {ready && selected
            ? parseISO(selected).toLocaleDateString("en-US", {
                weekday: "short",
                month: "short",
                day: "numeric",
              })
            : ""}
        </p>
      </header>

      <div className="flex-1 px-4 pb-24">
        {!ready ? (
          <p className="pt-10 text-sm text-[#a39888]">Loading your tips…</p>
        ) : (
          <>
            {tab === "calendar" && (
              <CalendarView
                year={year}
                month={month}
                cells={cells}
                today={today}
                selected={selected}
                jobs={jobs}
                entries={entries}
                onShift={shiftMonth}
                onPick={pickDay}
                onAmount={setAmount}
              />
            )}
            {tab === "stats" && <StatsView year={year} />}
            {tab === "jobs" && <JobsView />}
          </>
        )}
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-20 mx-auto flex w-full max-w-lg gap-1 border-t border-[#2e2a24] bg-[#16140f]/95 px-3 pt-2 pb-[max(0.6rem,env(safe-area-inset-bottom))] backdrop-blur">
        {(
          [
            ["calendar", "Calendar"],
            ["stats", "Analytics"],
            ["jobs", "Jobs"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`flex-1 rounded-full py-2.5 text-sm ${
              tab === id ? "bg-[#e6b35a] text-[#1a1408]" : "text-[#a39888]"
            }`}
          >
            {label}
          </button>
        ))}
      </nav>
    </main>
  );
}

function CalendarView({
  year,
  month,
  cells,
  today,
  selected,
  jobs,
  entries,
  onShift,
  onPick,
  onAmount,
}: {
  year: number;
  month: number;
  cells: ReturnType<typeof monthGrid>;
  today: string;
  selected: string | null;
  jobs: ReturnType<typeof useTips.getState>["jobs"];
  entries: ReturnType<typeof useTips.getState>["entries"];
  onShift: (delta: number) => void;
  onPick: (iso: string) => void;
  onAmount: (date: string, jobId: JobColor, cents: number) => void;
}) {
  const activeJobs = jobs.filter((job) => job.enabled);
  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <button type="button" onClick={() => onShift(-1)} className="rounded-full px-3 py-2 text-[#e6b35a]" aria-label="Previous month">
          ←
        </button>
        <h2 className="font-display text-xl">{monthLabel(year, month)}</h2>
        <button type="button" onClick={() => onShift(1)} className="rounded-full px-3 py-2 text-[#e6b35a]" aria-label="Next month">
          →
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[11px] tracking-wide text-[#a39888] uppercase">
        {weekdayLabels().map((label, index) => (
          <div key={`${label}-${index}`} className="py-1">
            {label}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell) => {
          const dots = dotsForDate(entries, cell.iso, jobs);
          const isToday = cell.iso === today;
          const isSelected = cell.iso === selected;
          return (
            <button
              key={cell.iso}
              type="button"
              onClick={() => onPick(cell.iso)}
              className={`flex h-14 flex-col items-center justify-center rounded-xl border text-sm ${
                isSelected
                  ? "border-[#e6b35a] bg-[#2a2418]"
                  : "border-transparent bg-[#1c1a16]"
              } ${cell.inMonth ? "text-[#f3efe6]" : "text-[#6d655b]"}`}
            >
              <span className={isToday && !isSelected ? "text-[#e6b35a]" : ""}>{cell.day}</span>
              <span className="mt-1 flex h-1.5 gap-0.5">
                {dots.map((color) => (
                  <span
                    key={color}
                    className="size-1.5 rounded-full"
                    style={{ background: JOB_HEX[color] }}
                  />
                ))}
              </span>
            </button>
          );
        })}
      </div>

      {selected && (
        <div className="mt-5 rounded-2xl border border-[#2e2a24] bg-[#1c1a16] p-4">
          <p className="text-xs tracking-[0.16em] text-[#a39888] uppercase">
            {parseISO(selected).toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </p>
          <ul className="mt-3 flex flex-col gap-3">
            {activeJobs.map((job) => (
              <AmountRow
                key={job.id}
                name={job.name}
                color={job.id}
                cents={amountFor(entries, selected, job.id)}
                onChange={(cents) => onAmount(selected, job.id, cents)}
              />
            ))}
          </ul>
          {activeJobs.length === 0 && (
            <p className="mt-2 text-sm text-[#a39888]">Turn a job on under Jobs to log tips.</p>
          )}
        </div>
      )}
    </section>
  );
}

function AmountRow({
  name,
  color,
  cents,
  onChange,
}: {
  name: string;
  color: JobColor;
  cents: number;
  onChange: (cents: number) => void;
}) {
  const dollars = cents === 0 ? "" : String(Math.floor(cents / 100));
  const rem = cents === 0 ? "" : String(cents % 100).padStart(2, "0");
  const [d, setD] = useState(dollars);
  const [c, setC] = useState(rem);

  useEffect(() => {
    setD(dollars);
    setC(rem);
  }, [dollars, rem]);

  function commit(nextD: string, nextC: string) {
    const dollarPart = Number(nextD.replace(/\D/g, "") || "0");
    const centPart = Math.min(99, Number(nextC.replace(/\D/g, "") || "0"));
    if (!nextD && !nextC) {
      onChange(0);
      return;
    }
    onChange(dollarPart * 100 + centPart);
  }

  return (
    <li className="flex items-center gap-3">
      <span className="size-3 shrink-0 rounded-full" style={{ background: JOB_HEX[color] }} />
      <span className="min-w-0 flex-1 truncate text-sm">{name}</span>
      <label className="flex items-center gap-1 rounded-xl bg-[#12110e] px-2 py-1.5">
        <span className="text-[#a39888]">$</span>
        <input
          inputMode="numeric"
          aria-label={`${name} dollars`}
          value={d}
          placeholder="0"
          onChange={(event) => {
            const next = event.target.value.replace(/\D/g, "").slice(0, 5);
            setD(next);
            commit(next, c);
          }}
          className="w-14 bg-transparent text-right outline-none"
        />
        <span className="text-[#a39888]">.</span>
        <input
          inputMode="numeric"
          aria-label={`${name} cents`}
          value={c}
          placeholder="00"
          onChange={(event) => {
            const next = event.target.value.replace(/\D/g, "").slice(0, 2);
            setC(next);
            commit(d, next);
          }}
          className="w-8 bg-transparent outline-none"
        />
      </label>
    </li>
  );
}

function StatsView({ year }: { year: number }) {
  const jobs = useTips((s) => s.jobs);
  const entries = useTips((s) => s.entries);
  const [stat, setStat] = useState<StatTab>("week");
  const [statYear, setStatYear] = useState(year);
  const weeks = useMemo(() => weeklyBreakdown(entries, jobs, statYear), [entries, jobs, statYear]);
  const months = useMemo(() => monthlyBreakdown(entries, jobs, statYear), [entries, jobs, statYear]);
  const yearStat = useMemo(() => yearTotals(entries, jobs, statYear), [entries, jobs, statYear]);
  const periods = stat === "week" ? weeks : months;
  const avg = stat === "year" ? yearStat.cents : average(periods);
  const jobAvgs = stat === "year" ? yearStat.byJob : averageByJob(periods, jobs);

  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-xl">Analytics</h2>
        <label className="text-sm text-[#a39888]">
          Year
          <input
            type="number"
            value={statYear}
            min={2000}
            max={2100}
            onChange={(event) => setStatYear(Number(event.target.value) || year)}
            className="ml-2 w-20 rounded-lg bg-[#1c1a16] px-2 py-1 text-[#f3efe6] outline-none"
          />
        </label>
      </div>
      <div className="mb-4 grid grid-cols-3 gap-1 rounded-full bg-[#1c1a16] p-1">
        {(
          [
            ["week", "Weekly"],
            ["month", "Monthly"],
            ["year", "Year"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setStat(id)}
            className={`rounded-full py-2 text-sm ${stat === id ? "bg-[#f3efe6] text-[#12110e]" : "text-[#a39888]"}`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-[#2e2a24] bg-[#1c1a16] p-4">
        <p className="text-xs tracking-[0.16em] text-[#a39888] uppercase">
          {stat === "year" ? "Year total" : stat === "week" ? "Average worked week" : "Average worked month"}
        </p>
        <p className="font-display mt-1 text-4xl">{formatMoney(avg)}</p>
        <ul className="mt-4 flex flex-col gap-2">
          {jobAvgs.map((row) => (
            <li key={row.jobId} className="flex items-center gap-2 text-sm">
              <span className="size-2.5 rounded-full" style={{ background: JOB_HEX[row.jobId] }} />
              <span className="flex-1 truncate">{row.name}</span>
              <span className="tabular-nums">{formatMoney(row.cents)}</span>
            </li>
          ))}
          <li className="mt-1 flex items-center gap-2 border-t border-[#2e2a24] pt-2 text-sm">
            <span className="flex-1 font-medium">Overall</span>
            <span className="tabular-nums">{formatMoney(stat === "year" ? yearStat.cents : avg)}</span>
          </li>
        </ul>
        {stat !== "year" && (
          <p className="mt-3 text-xs text-[#a39888]">
            Averages use only {stat === "week" ? "weeks" : "months"} that have tips. Empty stretches are left out.
          </p>
        )}
      </div>

      {stat !== "year" && (
        <ul className="mt-4 flex flex-col gap-2">
          {periods.length === 0 && <li className="text-sm text-[#a39888]">No tips logged for {statYear}.</li>}
          {[...periods].reverse().map((period) => (
            <li key={period.key} className="rounded-2xl bg-[#1c1a16] px-4 py-3">
              <div className="flex items-baseline justify-between">
                <span className="text-sm">{period.label}</span>
                <span className="tabular-nums">{formatMoney(period.cents)}</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[#a39888]">
                {period.byJob.map((row) => (
                  <span key={row.jobId} className="inline-flex items-center gap-1">
                    <span className="size-1.5 rounded-full" style={{ background: JOB_HEX[row.jobId] }} />
                    {row.name} {formatMoney(row.cents)}
                  </span>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function JobsView() {
  const jobs = useTips((s) => s.jobs);
  const reopen = useTips((s) => s.reopen);
  const setJobName = useTips((s) => s.setJobName);
  const setJobEnabled = useTips((s) => s.setJobEnabled);
  const setReopen = useTips((s) => s.setReopen);

  return (
    <section>
      <h2 className="font-display mb-1 text-xl">Jobs</h2>
      <p className="mb-4 text-sm text-[#a39888]">Six colors. Name the ones you work. Turn the rest off.</p>
      <ul className="flex flex-col gap-2">
        {jobs.map((job) => (
          <li key={job.id} className="flex items-center gap-3 rounded-2xl bg-[#1c1a16] px-3 py-2">
            <span className="size-3 shrink-0 rounded-full" style={{ background: JOB_HEX[job.id] }} />
            <input
              value={job.name}
              aria-label={`${job.id} job name`}
              onChange={(event) => setJobName(job.id, event.target.value)}
              className="min-w-0 flex-1 bg-transparent py-2 outline-none"
            />
            <button
              type="button"
              onClick={() => setJobEnabled(job.id, !job.enabled)}
              className={`rounded-full px-3 py-1 text-xs ${job.enabled ? "bg-[#e6b35a] text-[#1a1408]" : "bg-[#2e2a24] text-[#a39888]"}`}
            >
              {job.enabled ? "On" : "Off"}
            </button>
          </li>
        ))}
      </ul>

      <fieldset className="mt-6 rounded-2xl border border-[#2e2a24] p-4">
        <legend className="px-1 text-xs tracking-[0.16em] text-[#a39888] uppercase">When the app opens</legend>
        <label className="mt-2 flex items-start gap-3 text-sm">
          <input
            type="radio"
            name="reopen"
            checked={reopen === "today"}
            onChange={() => setReopen("today")}
            className="mt-1"
          />
          <span>Open on today’s date</span>
        </label>
        <label className="mt-3 flex items-start gap-3 text-sm">
          <input
            type="radio"
            name="reopen"
            checked={reopen === "remember"}
            onChange={() => setReopen("remember")}
            className="mt-1"
          />
          <span>Remember the day and month you were working with</span>
        </label>
      </fieldset>
      <p className="mt-4 text-xs leading-relaxed text-[#6d655b]">
        Tips never leave this device. Clearing the browser data for this app deletes them.
      </p>
    </section>
  );
}
