const COLORS = ["red", "yellow", "orange", "green", "blue", "purple"];
const HEX = {
  red: "#e24b4b",
  yellow: "#e6c15a",
  orange: "#e8883a",
  green: "#3cba6e",
  blue: "#4c8dff",
  purple: "#a06bff",
};
const KEY = "tips-manager-v1";

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "null");
    if (raw && Array.isArray(raw.jobs) && Array.isArray(raw.entries)) return raw;
  } catch (_) {}
  return {
    jobs: COLORS.map((id) => ({ id, name: id[0].toUpperCase() + id.slice(1), enabled: true })),
    entries: [],
    reopen: "today",
    lastViewed: null,
  };
}

let state = load();
let tab = "calendar";
let stat = "week";
let cursor = today();
let selected = today();
let statYear = new Date().getFullYear();

function save() {
  localStorage.setItem(KEY, JSON.stringify(state));
}

function today(now = new Date()) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parse(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function money(cents) {
  const abs = Math.abs(Math.round(cents));
  return `$${Math.floor(abs / 100).toLocaleString("en-US")}.${String(abs % 100).padStart(2, "0")}`;
}

function startOfWeek(iso) {
  const date = parse(iso);
  date.setDate(date.getDate() - date.getDay());
  return today(date);
}

function addDays(iso, n) {
  const date = parse(iso);
  date.setDate(date.getDate() + n);
  return today(date);
}

function amount(date, jobId) {
  const hit = state.entries.find((e) => e.date === date && e.jobId === jobId);
  return hit ? hit.cents : 0;
}

function setAmount(date, jobId, cents) {
  const safe = Number.isFinite(cents) ? Math.max(0, Math.round(cents)) : 0;
  state.entries = state.entries.filter((e) => !(e.date === date && e.jobId === jobId));
  if (safe > 0) state.entries.push({ date, jobId, cents: safe });
  save();
}

function yearEntries(year) {
  const prefix = `${year}-`;
  return state.entries.filter((e) => e.date.startsWith(prefix) && e.cents);
}

function weeks(year) {
  const buckets = new Map();
  for (const entry of yearEntries(year)) {
    const key = startOfWeek(entry.date);
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(entry);
  }
  return [...buckets.keys()].sort().map((key) => {
    const list = buckets.get(key);
    const byJob = jobSums(list);
    const end = parse(addDays(key, 6));
    const start = parse(key);
    const fmt = (d) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    return { key, label: `${fmt(start)} – ${fmt(end)}`, cents: byJob.reduce((s, r) => s + r.cents, 0), byJob };
  });
}

function months(year) {
  const buckets = new Map();
  for (const entry of yearEntries(year)) {
    const key = entry.date.slice(0, 7);
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(entry);
  }
  return [...buckets.keys()].sort().map((key) => {
    const byJob = jobSums(buckets.get(key));
    const [y, m] = key.split("-").map(Number);
    return {
      key,
      label: new Date(y, m - 1, 1).toLocaleDateString("en-US", { month: "long" }),
      cents: byJob.reduce((s, r) => s + r.cents, 0),
      byJob,
    };
  });
}

function jobSums(entries) {
  return state.jobs
    .map((job) => ({
      jobId: job.id,
      name: job.name,
      cents: entries.filter((e) => e.jobId === job.id).reduce((s, e) => s + e.cents, 0),
    }))
    .filter((row) => row.cents);
}

function average(rows) {
  if (!rows.length) return 0;
  return Math.round(rows.reduce((s, r) => s + r.cents, 0) / rows.length);
}

function esc(text) {
  const amp = String.fromCharCode(38);
  return String(text).split(amp).join(amp + "amp;").split("<").join(amp + "lt;").split(">").join(amp + "gt;").split('"').join(amp + "quot;").split("'").join(amp + "#39;");
}

function renderNav() {
  const items = [["calendar", "Calendar"], ["stats", "Analytics"], ["jobs", "Jobs"]];
  document.getElementById("nav").innerHTML = items
    .map(([id, label]) => `<button type="button" data-tab="${id}" class="${tab === id ? "on" : ""}">${label}</button>`)
    .join("");
}

function render() {
  const when = document.getElementById("when");
  when.textContent = parse(selected).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  renderNav();
  const view = document.getElementById("view");
  if (tab === "calendar") view.innerHTML = calendarHtml();
  else if (tab === "stats") view.innerHTML = statsHtml();
  else view.innerHTML = jobsHtml();
  bind();
}

function calendarHtml() {
  const date = parse(cursor);
  const year = date.getFullYear();
  const month = date.getMonth();
  const first = new Date(year, month, 1).getDay();
  const count = new Date(year, month + 1, 0).getDate();
  const prev = new Date(year, month, 0).getDate();
  const cells = [];
  for (let i = first - 1; i >= 0; i--) cells.push(cell(new Date(year, month - 1, prev - i), false));
  for (let d = 1; d <= count; d++) cells.push(cell(new Date(year, month, d), true));
  let extra = 1;
  while (cells.length % 7) cells.push(cell(new Date(year, month + 1, extra++), false));
  const label = new Date(year, month, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const jobs = state.jobs.filter((j) => j.enabled);
  const rows = jobs.length
    ? jobs.map((job) => amountRow(job)).join("")
    : `<p class="note">Turn a job on under Jobs to log tips.</p>`;
  return `
    <div class="month-bar">
      <button type="button" data-shift="-1" aria-label="Previous month">←</button>
      <h2>${label}</h2>
      <button type="button" data-shift="1" aria-label="Next month">→</button>
    </div>
    <div class="weekdays">${["S", "M", "T", "W", "T", "F", "S"].map((d) => `<div>${d}</div>`).join("")}</div>
    <div class="grid">${cells.join("")}</div>
    <div class="sheet">
      <p>${parse(selected).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p>
      ${rows}
    </div>`;
}

function cell(date, inMonth) {
  const iso = today(date);
  const enabled = new Set(state.jobs.filter((j) => j.enabled).map((j) => j.id));
  const dots = COLORS.filter((id) => enabled.has(id) && amount(iso, id) > 0)
    .map((id) => `<i class="dot" style="background:${HEX[id]}"></i>`)
    .join("");
  const classes = ["day", inMonth ? "" : "out", iso === selected ? "on" : "", iso === today() && iso !== selected ? "today" : ""]
    .filter(Boolean)
    .join(" ");
  return `<button type="button" class="${classes}" data-day="${iso}"><span>${date.getDate()}</span><span class="dots">${dots}</span></button>`;
}

function amountRow(job) {
  const cents = amount(selected, job.id);
  const dollars = cents ? String(Math.floor(cents / 100)) : "";
  const rem = cents ? String(cents % 100).padStart(2, "0") : "";
  return `<div class="row">
    <i class="dot" style="background:${HEX[job.id]};width:12px;height:12px"></i>
    <span class="name">${esc(job.name)}</span>
    <label class="money">
      <span class="dim">$</span>
      <input inputmode="numeric" data-job="${job.id}" data-part="d" value="${dollars}" placeholder="0" aria-label="${esc(job.name)} dollars" />
      <span class="dim">.</span>
      <input class="cents" inputmode="numeric" data-job="${job.id}" data-part="c" value="${rem}" placeholder="00" aria-label="${esc(job.name)} cents" />
    </label>
  </div>`;
}

function statsHtml() {
  const periods = stat === "month" ? months(statYear) : weeks(statYear);
  const yearRows = state.jobs.map((job) => ({
    jobId: job.id,
    name: job.name,
    cents: yearEntries(statYear).filter((e) => e.jobId === job.id).reduce((s, e) => s + e.cents, 0),
  }));
  const yearTotal = yearRows.reduce((s, r) => s + r.cents, 0);
  const avg = stat === "year" ? yearTotal : average(periods);
  const jobAvgs = stat === "year"
    ? yearRows
    : state.jobs.map((job) => {
        const values = periods.map((p) => (p.byJob.find((r) => r.jobId === job.id) || { cents: 0 }).cents).filter(Boolean);
        return { jobId: job.id, name: job.name, cents: values.length ? Math.round(values.reduce((s, n) => s + n, 0) / values.length) : 0 };
      });
  const label = stat === "year" ? "Year total" : stat === "week" ? "Average worked week" : "Average worked month";
  const list = stat === "year"
    ? ""
    : [...periods].reverse().map((p) => `
        <li class="period">
          <div class="top"><span>${esc(p.label)}</span><span>${money(p.cents)}</span></div>
          <div class="chips">${p.byJob.map((r) => `<span><i class="dot" style="background:${HEX[r.jobId]};display:inline-block"></i> ${esc(r.name)} ${money(r.cents)}</span>`).join("")}</div>
        </li>`).join("") || `<li class="note">No tips logged for ${statYear}.</li>`;
  return `
    <div class="head">
      <h2 class="section-title">Analytics</h2>
      <label>Year <input type="number" id="year" min="2000" max="2100" value="${statYear}" /></label>
    </div>
    <div class="tabs">
      ${["week", "month", "year"].map((id) => `<button type="button" data-stat="${id}" class="${stat === id ? "on" : ""}">${id === "week" ? "Weekly" : id === "month" ? "Monthly" : "Year"}</button>`).join("")}
    </div>
    <div class="card">
      <p class="avg-label">${label}</p>
      <p class="big">${money(avg)}</p>
      ${jobAvgs.map((r) => `<div class="stat"><i class="dot" style="background:${HEX[r.jobId]}"></i><span class="grow">${esc(r.name)}</span><span>${money(r.cents)}</span></div>`).join("")}
      <div class="stat total"><span class="grow">Overall</span><span>${money(stat === "year" ? yearTotal : avg)}</span></div>
      ${stat === "year" ? "" : `<p class="note">Averages use only ${stat === "week" ? "weeks" : "months"} that have tips.</p>`}
    </div>
    <ul>${list}</ul>`;
}

function jobsHtml() {
  return `
    <h2 class="section-title">Jobs</h2>
    <p class="note">Six colors. Name the ones you work. Turn the rest off.</p>
    <ul>
      ${state.jobs.map((job) => `
        <li class="job">
          <i class="dot" style="background:${HEX[job.id]};width:12px;height:12px"></i>
          <input data-name="${job.id}" value="${esc(job.name)}" maxlength="28" aria-label="${job.id} job name" />
          <button type="button" class="pill ${job.enabled ? "on" : ""}" data-toggle="${job.id}">${job.enabled ? "On" : "Off"}</button>
        </li>`).join("")}
    </ul>
    <fieldset>
      <legend>When the app opens</legend>
      <label class="choice"><input type="radio" name="reopen" value="today" ${state.reopen === "today" ? "checked" : ""} /> <span>Open on today’s date</span></label>
      <label class="choice"><input type="radio" name="reopen" value="remember" ${state.reopen === "remember" ? "checked" : ""} /> <span>Remember the day and month you were working with</span></label>
    </fieldset>
    <p class="fine">Tips never leave this device. Clearing site data for this app deletes them.</p>`;
}

function commitMoney(jobId) {
  const d = document.querySelector(`input[data-job="${jobId}"][data-part="d"]`);
  const c = document.querySelector(`input[data-job="${jobId}"][data-part="c"]`);
  if (!d || !c) return;
  if (!d.value && !c.value) {
    setAmount(selected, jobId, 0);
    return;
  }
  const dollars = Number((d.value || "0").replace(/\D/g, "") || "0");
  const cents = Math.min(99, Number((c.value || "0").replace(/\D/g, "") || "0"));
  setAmount(selected, jobId, dollars * 100 + cents);
}

function bind() {
  document.querySelectorAll("[data-tab]").forEach((btn) => {
    btn.onclick = () => { tab = btn.dataset.tab; render(); };
  });
  document.querySelectorAll("[data-shift]").forEach((btn) => {
    btn.onclick = () => {
      const date = parse(cursor);
      const next = new Date(date.getFullYear(), date.getMonth() + Number(btn.dataset.shift), 1);
      cursor = today(next);
      state.lastViewed = cursor;
      save();
      render();
    };
  });
  document.querySelectorAll("[data-day]").forEach((btn) => {
    btn.onclick = () => {
      selected = btn.dataset.day;
      cursor = selected;
      state.lastViewed = selected;
      save();
      render();
    };
  });
  document.querySelectorAll("input[data-job]").forEach((input) => {
    input.oninput = () => {
      input.value = input.value.replace(/\D/g, "").slice(0, input.dataset.part === "c" ? 2 : 5);
      commitMoney(input.dataset.job);
    };
  });
  document.querySelectorAll("[data-stat]").forEach((btn) => {
    btn.onclick = () => { stat = btn.dataset.stat; render(); };
  });
  const year = document.getElementById("year");
  if (year) year.onchange = () => { statYear = Number(year.value) || statYear; render(); };
  document.querySelectorAll("[data-name]").forEach((input) => {
    input.oninput = () => {
      const job = state.jobs.find((j) => j.id === input.dataset.name);
      if (job) job.name = input.value.slice(0, 28);
      save();
    };
  });
  document.querySelectorAll("[data-toggle]").forEach((btn) => {
    btn.onclick = () => {
      const job = state.jobs.find((j) => j.id === btn.dataset.toggle);
      if (job) job.enabled = !job.enabled;
      save();
      render();
    };
  });
  document.querySelectorAll('input[name="reopen"]').forEach((input) => {
    input.onchange = () => { state.reopen = input.value; save(); };
  });
}

if (state.reopen === "remember" && state.lastViewed) {
  cursor = state.lastViewed;
  selected = state.lastViewed;
}
statYear = parse(cursor).getFullYear();
render();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}

let deferredInstall = null;
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstall = event;
  const button = document.getElementById("install");
  button.hidden = false;
  button.onclick = async () => {
    button.hidden = true;
    deferredInstall.prompt();
    await deferredInstall.userChoice;
    deferredInstall = null;
  };
});
