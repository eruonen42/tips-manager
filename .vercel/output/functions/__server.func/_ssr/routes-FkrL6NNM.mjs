import { i as __toESM } from "../_runtime.mjs";
import { K as require_react, b as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as create, t as persist } from "../_libs/zustand.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-FkrL6NNM.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var JOB_COLORS = [
	"red",
	"yellow",
	"orange",
	"green",
	"blue",
	"purple"
];
var JOB_HEX = {
	red: "#e24b4b",
	yellow: "#e6c15a",
	orange: "#e8883a",
	green: "#3cba6e",
	blue: "#4c8dff",
	purple: "#a06bff"
};
function defaultJobs() {
	return JOB_COLORS.map((id) => ({
		id,
		name: id[0].toUpperCase() + id.slice(1),
		enabled: true
	}));
}
function todayISO(now = /* @__PURE__ */ new Date()) {
	return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}
function parseISO(iso) {
	const [y, m, d] = iso.split("-").map(Number);
	return new Date(y, (m ?? 1) - 1, d ?? 1);
}
function formatMoney(cents) {
	const sign = cents < 0 ? "-" : "";
	const abs = Math.abs(Math.round(cents));
	const dollars = Math.floor(abs / 100);
	const rem = String(abs % 100).padStart(2, "0");
	return `${sign}$${dollars.toLocaleString("en-US")}.${rem}`;
}
function entryKey(date, jobId) {
	return `${date}|${jobId}`;
}
function startOfWeek(iso) {
	const date = parseISO(iso);
	const day = date.getDay();
	date.setDate(date.getDate() - day);
	return todayISO(date);
}
function addDays(iso, days) {
	const date = parseISO(iso);
	date.setDate(date.getDate() + days);
	return todayISO(date);
}
function monthLabel(year, month) {
	return new Date(year, month, 1).toLocaleDateString("en-US", {
		month: "long",
		year: "numeric"
	});
}
function weekdayLabels() {
	return [
		"S",
		"M",
		"T",
		"W",
		"T",
		"F",
		"S"
	];
}
function monthGrid(year, month) {
	const startPad = new Date(year, month, 1).getDay();
	const daysInMonth = new Date(year, month + 1, 0).getDate();
	const cells = [];
	const prevDays = new Date(year, month, 0).getDate();
	for (let i = startPad - 1; i >= 0; i--) {
		const day = prevDays - i;
		const date = new Date(year, month - 1, day);
		cells.push({
			iso: todayISO(date),
			inMonth: false,
			day
		});
	}
	for (let day = 1; day <= daysInMonth; day++) cells.push({
		iso: todayISO(new Date(year, month, day)),
		inMonth: true,
		day
	});
	while (cells.length % 7 !== 0) {
		const day = cells.length - (startPad + daysInMonth) + 1;
		const date = new Date(year, month + 1, day);
		cells.push({
			iso: todayISO(date),
			inMonth: false,
			day: date.getDate()
		});
	}
	return cells;
}
function jobsById(jobs) {
	return new Map(jobs.map((job) => [job.id, job]));
}
function sumByJob(entries, jobs) {
	const map = jobsById(jobs);
	const totals = /* @__PURE__ */ new Map();
	for (const entry of entries) {
		if (entry.cents === 0) continue;
		totals.set(entry.jobId, (totals.get(entry.jobId) ?? 0) + entry.cents);
	}
	return jobs.filter((job) => totals.has(job.id) || job.enabled).map((job) => ({
		jobId: job.id,
		name: map.get(job.id)?.name ?? job.id,
		cents: totals.get(job.id) ?? 0
	}));
}
function yearEntries(entries, year) {
	const prefix = `${year}-`;
	return entries.filter((entry) => entry.date.startsWith(prefix) && entry.cents !== 0);
}
function yearTotals(entries, jobs, year) {
	const scoped = yearEntries(entries, year);
	const byJob = sumByJob(scoped, jobs);
	return {
		cents: byJob.reduce((sum, row) => sum + row.cents, 0),
		byJob,
		count: scoped.length
	};
}
function weeklyBreakdown(entries, jobs, year) {
	const scoped = yearEntries(entries, year);
	const buckets = /* @__PURE__ */ new Map();
	for (const entry of scoped) {
		const key = startOfWeek(entry.date);
		const list = buckets.get(key) ?? [];
		list.push(entry);
		buckets.set(key, list);
	}
	return [...buckets.keys()].sort().map((key) => {
		const list = buckets.get(key) ?? [];
		const end = addDays(key, 6);
		const byJob = sumByJob(list, jobs).filter((row) => row.cents !== 0);
		const startDate = parseISO(key);
		const endDate = parseISO(end);
		return {
			key,
			label: `${startDate.toLocaleDateString("en-US", {
				month: "short",
				day: "numeric"
			})} – ${endDate.toLocaleDateString("en-US", {
				month: "short",
				day: "numeric"
			})}`,
			cents: byJob.reduce((sum, row) => sum + row.cents, 0),
			byJob
		};
	});
}
function monthlyBreakdown(entries, jobs, year) {
	const scoped = yearEntries(entries, year);
	const buckets = /* @__PURE__ */ new Map();
	for (const entry of scoped) {
		const key = entry.date.slice(0, 7);
		const list = buckets.get(key) ?? [];
		list.push(entry);
		buckets.set(key, list);
	}
	return [...buckets.keys()].sort().map((key) => {
		const byJob = sumByJob(buckets.get(key) ?? [], jobs).filter((row) => row.cents !== 0);
		const [y, m] = key.split("-").map(Number);
		return {
			key,
			label: new Date(y, (m ?? 1) - 1, 1).toLocaleDateString("en-US", { month: "long" }),
			cents: byJob.reduce((sum, row) => sum + row.cents, 0),
			byJob
		};
	});
}
function average(rows) {
	if (rows.length === 0) return 0;
	return Math.round(rows.reduce((sum, row) => sum + row.cents, 0) / rows.length);
}
function averageByJob(periods, jobs) {
	return jobs.map((job) => {
		const present = periods.map((period) => period.byJob.find((row) => row.jobId === job.id)?.cents ?? 0).filter((value) => value !== 0);
		const basis = present.length > 0 ? present : [];
		const cents = basis.length === 0 ? 0 : Math.round(basis.reduce((sum, value) => sum + value, 0) / basis.length);
		return {
			jobId: job.id,
			name: job.name,
			cents
		};
	});
}
function dotsForDate(entries, date, jobs) {
	const enabled = new Set(jobs.filter((job) => job.enabled).map((job) => job.id));
	const seen = /* @__PURE__ */ new Set();
	for (const entry of entries) if (entry.date === date && entry.cents > 0 && enabled.has(entry.jobId)) seen.add(entry.jobId);
	return jobs.filter((job) => seen.has(job.id)).map((job) => job.id);
}
function amountFor(entries, date, jobId) {
	return entries.find((entry) => entry.date === date && entry.jobId === jobId)?.cents ?? 0;
}
var useTips = create()(persist((set) => ({
	jobs: defaultJobs(),
	entries: [],
	reopen: "today",
	lastViewed: null,
	setJobName: (id, name) => set((state) => ({ jobs: state.jobs.map((job) => job.id === id ? {
		...job,
		name: name.slice(0, 28)
	} : job) })),
	setJobEnabled: (id, enabled) => set((state) => ({ jobs: state.jobs.map((job) => job.id === id ? {
		...job,
		enabled
	} : job) })),
	setAmount: (date, jobId, cents) => set((state) => {
		const safe = Number.isFinite(cents) ? Math.max(0, Math.round(cents)) : 0;
		const key = entryKey(date, jobId);
		const rest = state.entries.filter((entry) => entryKey(entry.date, entry.jobId) !== key);
		if (safe === 0) return { entries: rest };
		return { entries: [...rest, {
			date,
			jobId,
			cents: safe
		}] };
	}),
	setReopen: (mode) => set({ reopen: mode }),
	setLastViewed: (iso) => set({ lastViewed: iso })
}), { name: "tips-manager-v1" }));
function TipsManager() {
	const jobs = useTips((s) => s.jobs);
	const entries = useTips((s) => s.entries);
	const reopen = useTips((s) => s.reopen);
	const setAmount = useTips((s) => s.setAmount);
	const setLastViewed = useTips((s) => s.setLastViewed);
	const [ready, setReady] = (0, import_react.useState)(false);
	const [tab, setTab] = (0, import_react.useState)("calendar");
	const [cursor, setCursor] = (0, import_react.useState)("2026-01-01");
	const [selected, setSelected] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		const state = useTips.getState();
		const next = state.reopen === "remember" && state.lastViewed ? state.lastViewed : todayISO();
		setCursor(next);
		setSelected(next);
		setReady(true);
	}, []);
	const viewed = parseISO(cursor);
	const year = viewed.getFullYear();
	const month = viewed.getMonth();
	const cells = (0, import_react.useMemo)(() => monthGrid(year, month), [year, month]);
	const today = todayISO();
	function shiftMonth(delta) {
		const iso = todayISO(new Date(year, month + delta, 1));
		setCursor(iso);
		setLastViewed(iso);
	}
	function pickDay(iso) {
		setSelected(iso);
		setCursor(iso);
		setLastViewed(iso);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-[#12110e] text-[#f3efe6]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex items-end justify-between px-5 pt-6 pb-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] tracking-[0.22em] text-[#a39888] uppercase",
					children: "On this phone"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display text-[2rem] leading-none font-medium tracking-tight",
					children: "Tips"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "pb-1 text-right text-sm text-[#a39888]",
					children: ready && selected ? parseISO(selected).toLocaleDateString("en-US", {
						weekday: "short",
						month: "short",
						day: "numeric"
					}) : ""
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex-1 px-4 pb-24",
				children: !ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "pt-10 text-sm text-[#a39888]",
					children: "Loading your tips…"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					tab === "calendar" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarView, {
						year,
						month,
						cells,
						today,
						selected,
						jobs,
						entries,
						onShift: shiftMonth,
						onPick: pickDay,
						onAmount: setAmount
					}),
					tab === "stats" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatsView, { year }),
					tab === "jobs" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JobsView, {})
				] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "fixed inset-x-0 bottom-0 z-20 mx-auto flex w-full max-w-lg gap-1 border-t border-[#2e2a24] bg-[#16140f]/95 px-3 pt-2 pb-[max(0.6rem,env(safe-area-inset-bottom))] backdrop-blur",
				children: [
					["calendar", "Calendar"],
					["stats", "Analytics"],
					["jobs", "Jobs"]
				].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setTab(id),
					className: `flex-1 rounded-full py-2.5 text-sm ${tab === id ? "bg-[#e6b35a] text-[#1a1408]" : "text-[#a39888]"}`,
					children: label
				}, id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sr-only",
				children: reopen
			})
		]
	});
}
function CalendarView({ year, month, cells, today, selected, jobs, entries, onShift, onPick, onAmount }) {
	const activeJobs = jobs.filter((job) => job.enabled);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-3 flex items-center justify-between",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => onShift(-1),
					className: "rounded-full px-3 py-2 text-[#e6b35a]",
					"aria-label": "Previous month",
					children: "←"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-xl",
					children: monthLabel(year, month)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => onShift(1),
					className: "rounded-full px-3 py-2 text-[#e6b35a]",
					"aria-label": "Next month",
					children: "→"
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid grid-cols-7 gap-1 text-center text-[11px] tracking-wide text-[#a39888] uppercase",
			children: weekdayLabels().map((label, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "py-1",
				children: label
			}, `${label}-${index}`))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid grid-cols-7 gap-1",
			children: cells.map((cell) => {
				const dots = dotsForDate(entries, cell.iso, jobs);
				const isToday = cell.iso === today;
				const isSelected = cell.iso === selected;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => onPick(cell.iso),
					className: `flex h-14 flex-col items-center justify-center rounded-xl border text-sm ${isSelected ? "border-[#e6b35a] bg-[#2a2418]" : "border-transparent bg-[#1c1a16]"} ${cell.inMonth ? "text-[#f3efe6]" : "text-[#6d655b]"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: isToday && !isSelected ? "text-[#e6b35a]" : "",
						children: cell.day
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-1 flex h-1.5 gap-0.5",
						children: dots.map((color) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "size-1.5 rounded-full",
							style: { background: JOB_HEX[color] }
						}, color))
					})]
				}, cell.iso);
			})
		}),
		selected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-5 rounded-2xl border border-[#2e2a24] bg-[#1c1a16] p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs tracking-[0.16em] text-[#a39888] uppercase",
					children: parseISO(selected).toLocaleDateString("en-US", {
						weekday: "long",
						month: "long",
						day: "numeric"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3 flex flex-col gap-3",
					children: activeJobs.map((job) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AmountRow, {
						name: job.name,
						color: job.id,
						cents: amountFor(entries, selected, job.id),
						onChange: (cents) => onAmount(selected, job.id, cents)
					}, job.id))
				}),
				activeJobs.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-[#a39888]",
					children: "Turn a job on under Jobs to log tips."
				})
			]
		})
	] });
}
function AmountRow({ name, color, cents, onChange }) {
	const dollars = cents === 0 ? "" : String(Math.floor(cents / 100));
	const rem = cents === 0 ? "" : String(cents % 100).padStart(2, "0");
	const [d, setD] = (0, import_react.useState)(dollars);
	const [c, setC] = (0, import_react.useState)(rem);
	(0, import_react.useEffect)(() => {
		setD(dollars);
		setC(rem);
	}, [dollars, rem]);
	function commit(nextD, nextC) {
		const dollarPart = Number(nextD.replace(/\D/g, "") || "0");
		const centPart = Math.min(99, Number(nextC.replace(/\D/g, "") || "0"));
		if (!nextD && !nextC) {
			onChange(0);
			return;
		}
		onChange(dollarPart * 100 + centPart);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "flex items-center gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "size-3 shrink-0 rounded-full",
				style: { background: JOB_HEX[color] }
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "min-w-0 flex-1 truncate text-sm",
				children: name
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex items-center gap-1 rounded-xl bg-[#12110e] px-2 py-1.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[#a39888]",
						children: "$"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						inputMode: "numeric",
						"aria-label": `${name} dollars`,
						value: d,
						placeholder: "0",
						onChange: (event) => {
							const next = event.target.value.replace(/\D/g, "").slice(0, 5);
							setD(next);
							commit(next, c);
						},
						className: "w-14 bg-transparent text-right outline-none"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[#a39888]",
						children: "."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						inputMode: "numeric",
						"aria-label": `${name} cents`,
						value: c,
						placeholder: "00",
						onChange: (event) => {
							const next = event.target.value.replace(/\D/g, "").slice(0, 2);
							setC(next);
							commit(d, next);
						},
						className: "w-8 bg-transparent outline-none"
					})
				]
			})
		]
	});
}
function StatsView({ year }) {
	const jobs = useTips((s) => s.jobs);
	const entries = useTips((s) => s.entries);
	const [stat, setStat] = (0, import_react.useState)("week");
	const [statYear, setStatYear] = (0, import_react.useState)(year);
	const weeks = (0, import_react.useMemo)(() => weeklyBreakdown(entries, jobs, statYear), [
		entries,
		jobs,
		statYear
	]);
	const months = (0, import_react.useMemo)(() => monthlyBreakdown(entries, jobs, statYear), [
		entries,
		jobs,
		statYear
	]);
	const yearStat = (0, import_react.useMemo)(() => yearTotals(entries, jobs, statYear), [
		entries,
		jobs,
		statYear
	]);
	const periods = stat === "week" ? weeks : months;
	const avg = stat === "year" ? yearStat.cents : average(periods);
	const jobAvgs = stat === "year" ? yearStat.byJob : averageByJob(periods, jobs);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-4 flex items-center justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-xl",
				children: "Analytics"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "text-sm text-[#a39888]",
				children: ["Year", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "number",
					value: statYear,
					min: 2e3,
					max: 2100,
					onChange: (event) => setStatYear(Number(event.target.value) || year),
					className: "ml-2 w-20 rounded-lg bg-[#1c1a16] px-2 py-1 text-[#f3efe6] outline-none"
				})]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mb-4 grid grid-cols-3 gap-1 rounded-full bg-[#1c1a16] p-1",
			children: [
				["week", "Weekly"],
				["month", "Monthly"],
				["year", "Year"]
			].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => setStat(id),
				className: `rounded-full py-2 text-sm ${stat === id ? "bg-[#f3efe6] text-[#12110e]" : "text-[#a39888]"}`,
				children: label
			}, id))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-2xl border border-[#2e2a24] bg-[#1c1a16] p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs tracking-[0.16em] text-[#a39888] uppercase",
					children: stat === "year" ? "Year total" : stat === "week" ? "Average worked week" : "Average worked month"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display mt-1 text-4xl",
					children: formatMoney(avg)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-4 flex flex-col gap-2",
					children: [jobAvgs.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-center gap-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "size-2.5 rounded-full",
								style: { background: JOB_HEX[row.jobId] }
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "flex-1 truncate",
								children: row.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tabular-nums",
								children: formatMoney(row.cents)
							})
						]
					}, row.jobId)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "mt-1 flex items-center gap-2 border-t border-[#2e2a24] pt-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "flex-1 font-medium",
							children: "Overall"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "tabular-nums",
							children: formatMoney(stat === "year" ? yearStat.cents : avg)
						})]
					})]
				}),
				stat !== "year" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-3 text-xs text-[#a39888]",
					children: [
						"Averages use only ",
						stat === "week" ? "weeks" : "months",
						" that have tips. Empty stretches are left out."
					]
				})
			]
		}),
		stat !== "year" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
			className: "mt-4 flex flex-col gap-2",
			children: [periods.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "text-sm text-[#a39888]",
				children: [
					"No tips logged for ",
					statYear,
					"."
				]
			}), [...periods].reverse().map((period) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "rounded-2xl bg-[#1c1a16] px-4 py-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-baseline justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm",
						children: period.label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "tabular-nums",
						children: formatMoney(period.cents)
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[#a39888]",
					children: period.byJob.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "inline-flex items-center gap-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "size-1.5 rounded-full",
								style: { background: JOB_HEX[row.jobId] }
							}),
							row.name,
							" ",
							formatMoney(row.cents)
						]
					}, row.jobId))
				})]
			}, period.key))]
		})
	] });
}
function JobsView() {
	const jobs = useTips((s) => s.jobs);
	const reopen = useTips((s) => s.reopen);
	const setJobName = useTips((s) => s.setJobName);
	const setJobEnabled = useTips((s) => s.setJobEnabled);
	const setReopen = useTips((s) => s.setReopen);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-display mb-1 text-xl",
			children: "Jobs"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mb-4 text-sm text-[#a39888]",
			children: "Six colors. Name the ones you work. Turn the rest off."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "flex flex-col gap-2",
			children: jobs.map((job) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "flex items-center gap-3 rounded-2xl bg-[#1c1a16] px-3 py-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "size-3 shrink-0 rounded-full",
						style: { background: JOB_HEX[job.id] }
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: job.name,
						"aria-label": `${job.id} job name`,
						onChange: (event) => setJobName(job.id, event.target.value),
						className: "min-w-0 flex-1 bg-transparent py-2 outline-none"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setJobEnabled(job.id, !job.enabled),
						className: `rounded-full px-3 py-1 text-xs ${job.enabled ? "bg-[#e6b35a] text-[#1a1408]" : "bg-[#2e2a24] text-[#a39888]"}`,
						children: job.enabled ? "On" : "Off"
					})
				]
			}, job.id))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
			className: "mt-6 rounded-2xl border border-[#2e2a24] p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
					className: "px-1 text-xs tracking-[0.16em] text-[#a39888] uppercase",
					children: "When the app opens"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "mt-2 flex items-start gap-3 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "radio",
						name: "reopen",
						checked: reopen === "today",
						onChange: () => setReopen("today"),
						className: "mt-1"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open on today’s date" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "mt-3 flex items-start gap-3 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "radio",
						name: "reopen",
						checked: reopen === "remember",
						onChange: () => setReopen("remember"),
						className: "mt-1"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Remember the day and month you were working with" })]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-4 text-xs leading-relaxed text-[#6d655b]",
			children: "Tips never leave this device. Clearing the browser data for this app deletes them."
		})
	] });
}
//#endregion
export { TipsManager as component };
