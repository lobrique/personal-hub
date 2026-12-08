/* ==========================================================================
   HOW THIS SCRIPT WORKS (read this first!)

   1. All the data lives in ONE object called `state`. It starts as sample data.
   2. When something changes (a click, a typed item), we update `state`...
   3. ...then call update(), which SAVES `state` and REDRAWS the screen.

   That's the whole idea: state -> save + render. The page never "remembers"
   anything itself; it's always a picture of `state`.

   Saving uses localStorage: a small storage area built into your browser.
   Your data stays in THIS browser on THIS computer. It is never sent anywhere.
   On the next visit we load it back, and if there's nothing saved yet, we
   start from the sample data.

   Because it only lives in one browser, the "Data & backup" panel lets you
   download a backup file and restore it later.
   ========================================================================== */

/* ---------- 1. DATA ---------- */

// Gives every new item a unique id. The counter lives in `state` (below) so it gets
// saved too; otherwise, after a reload, new items could reuse an id that already exists.
const newId = () => state.nextId++;

// Which day of the week is it? 0 = Monday ... 6 = Sunday (JS uses Sunday = 0, so we shift it)
const TODAY_INDEX = (new Date().getDay() + 6) % 7;
const DAY_LETTERS = ["M", "T", "W", "T", "F", "S", "S"];

/* --- Done or not done? ---
   Instead of a simple done: true/false, each item has `completedAt`:
   null while it's open, or the date and time you finished it.
   That one field gives us "done" AND a history for milestones later. */
const isDone  = (item) => item.completedAt != null;
const setDone = (item, done) => { item.completedAt = done ? new Date().toISOString() : null; };

const DAY_MS = 24 * 60 * 60 * 1000;
const daysAgo = (n) => new Date(Date.now() - n * DAY_MS).toISOString();
const doneThisWeek = (item) => isDone(item) && Date.now() - new Date(item.completedAt).getTime() < 7 * DAY_MS;

// The sample data. A function (not a constant) so we can get a fresh copy any time,
// for example when you press "Reset to sample data".
function sampleData() {
  const data = {
    nextId: 100,
    dump: "",                           // brain dump text that hasn't been parked yet
    archive: [],                        // finished items that were cleared away, kept for milestones

    // Top 3 for today. `mins` is a rough time estimate; time-boxing helps with starting.
    top3: [
      { id: 1, text: "Finish the Git lesson: make my first commit", mins: 25, completedAt: null },
      { id: 2, text: "Write up notes from the user interviews",     mins: 40, completedAt: null },
      { id: 3, text: "Book the dentist appointment",                mins: 5,  completedAt: null },
    ],

    // Backlog: everything captured in Reminders, waiting to be picked for Today.
    // `status` is "backlog", "today" or "done" so later slices (kanban, Today sync)
    // can reuse these items without reshaping the data again.
    backlog: [
      { id: 91, text: "Renew passport", status: "backlog", createdAt: daysAgo(3) },
      { id: 92, text: "Look up flight options for the offsite", status: "backlog", createdAt: daysAgo(2) },
      { id: 93, text: "Call the bank about the lost card", status: "backlog", createdAt: daysAgo(1) },
    ],

    // Checklist: an object where each key is a category and each value is a list of items.
    checklist: {
      Learning: [
        { id: 11, text: "Watch the terminal basics video", completedAt: daysAgo(2) },
        { id: 12, text: "Practise cd, ls and mkdir for 10 minutes", completedAt: daysAgo(2) },
        { id: 13, text: "Make a GitHub account", completedAt: null },
      ],
      Research: [
        { id: 21, text: "Read two articles on onboarding flows", completedAt: null },
        { id: 22, text: "Compare three habit-tracker apps", completedAt: null },
        { id: 23, text: "Save competitor screenshots", completedAt: daysAgo(1) },
      ],
      Work: [
        { id: 31, text: "Reply to the roadmap thread", completedAt: daysAgo(1) },
        { id: 32, text: "Draft next sprint goals", completedAt: null },
        { id: 33, text: "Prep for Tuesday's stakeholder sync", completedAt: null },
        { id: 34, text: "Tidy the backlog (15 min only)", completedAt: null },
      ],
      Chores: [
        { id: 41, text: "Laundry", completedAt: daysAgo(1) },
        { id: 42, text: "Order groceries", completedAt: null },
        { id: 43, text: "Water the plants", completedAt: null },
      ],
    },

    // Progress dashboard
    streak: { days: 12, studiedToday: false },
    habits: [
      { id: 1, name: "Walk for 20 minutes", days: [true, true, false, true, true, false, false] },
      { id: 2, name: "Read 10 pages",       days: [true, false, true, true, false, true, false] },
      { id: 3, name: "Drink 6 glasses of water", days: [false, true, true, false, true, true, false] },
    ],
    finance: { name: "Emergency fund", saved: 3200, goal: 5000 },

    // Learning plan: Week 1
    lessons: [
      { id: 1, text: "Install Git and set up GitHub",             mins: 20, completedAt: daysAgo(3) },
      { id: 2, text: "Terminal basics: cd, ls, mkdir",            mins: 30, completedAt: daysAgo(3) },
      { id: 3, text: "Your first commit and push",                mins: 25, completedAt: null },
      { id: 4, text: "HTML: page structure and semantic tags",    mins: 40, completedAt: null },
      { id: 5, text: "CSS: the box model and flexbox",            mins: 45, completedAt: null },
      { id: 6, text: "JavaScript: variables, functions, events",  mins: 45, completedAt: null },
      { id: 7, text: "Mini project: a one-page \"about me\"",     mins: 60, completedAt: null },
    ],

    // ADHD planner
    parking: [
      { id: 1, text: "Try a template for meeting notes" },
      { id: 2, text: "Look into a standing desk" },
      { id: 3, text: "Read about APIs once week 6 starts" },
    ],
  };

  // Habits: days after today start empty (you can't have done tomorrow's walk yet)
  data.habits.forEach(h => h.days = h.days.map((d, i) => i < TODAY_INDEX ? d : false));
  return data;
}

// "Start fresh": the same shape as the sample data, but with YOUR slate clean.
// We keep the lesson plan and habit names (just unticked), and empty everything else.
function emptyData() {
  const sample = sampleData();
  return {
    ...sample,
    top3: [],
    backlog: [],
    parking: [],
    checklist: Object.fromEntries(Object.keys(sample.checklist).map(category => [category, []])),
    streak: { days: 0, studiedToday: false },
    habits: sample.habits.map(h => ({ ...h, days: Array(7).fill(false) })),
    finance: { ...sample.finance, saved: 0 },
    lessons: sample.lessons.map(l => ({ ...l, completedAt: null })),
  };
}

// The live state: the sample data, plus a few things that are never saved.
const state = {
  view: "today",                        // which screen you're on (not saved)
  drafts: {},                           // text typed into each "Add an item" box (not saved)
  name: "Sam",                          // used in the greeting; change it in "Data & backup"
  ...sampleData(),
};

/* ---------- 1b. SAVING AND LOADING (localStorage) ----------
   localStorage stores TEXT, so we turn `state` into text with JSON.stringify()
   when saving, and back into objects with JSON.parse() when loading. */

// The name of our box in localStorage.
const STORAGE_KEY = "personal-hub:v1";

// Bump this when the shape of saved data changes, and teach migrate() the old shape.
// 1 = items had `done: true/false`.   2 = items have `completedAt`.
const DATA_VERSION = 2;

// Which parts of `state` to save. We leave out `view` and `drafts`,
// because those aren't worth keeping.
const SAVED_KEYS = ["name", "nextId", "dump", "archive", "top3", "backlog", "checklist", "streak", "habits", "finance", "lessons", "parking"];

// Today's date as text, like "2026-12-06". Used to spot when a new day has started.
const todayString = () => new Date().toLocaleDateString("en-CA");

// Copy the saved parts of a data object into `state`.
function applyData(data) {
  SAVED_KEYS.forEach(key => { if (key in data) state[key] = data[key]; });
}

function saveState() {
  const data = { version: DATA_VERSION, savedOn: todayString() };
  SAVED_KEYS.forEach(key => data[key] = state[key]);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    // Saving can fail (storage full, or a browser that blocks it). The Hub keeps
    // working for this visit; it just won't remember. Check the console.
    console.warn("Could not save:", error);
  }
}

// Upgrade older saved data to the current shape.
function migrate(data) {
  if (!data.version || data.version < 2) {
    // Version 1 -> 2: `done: true/false` became `completedAt`.
    // We don't know WHEN old items were finished, so we use the day it was saved.
    const when = new Date((data.savedOn || todayString()) + "T12:00:00").toISOString();
    const fix = (list) => (Array.isArray(list) ? list : []).forEach(item => {
      if (item && "done" in item) {
        item.completedAt = item.done ? when : null;
        delete item.done;
      }
    });
    fix(data.top3);
    fix(data.lessons);
    Object.values(data.checklist || {}).forEach(fix);
  }
  return data;
}

// Is this data safe to load? We check the shape of every piece, because the data can come
// from a file you chose, and a wrong or edited file shouldn't be able to break the page.
const isList = (v) => Array.isArray(v) && v.every(i => i && Number.isFinite(i.id) && typeof i.text === "string");
const CHECKS = {
  name:      (v) => typeof v === "string",
  nextId:    (v) => Number.isFinite(v),
  dump:      (v) => typeof v === "string",
  archive:   isList,
  top3:      isList,
  backlog:   isList,
  lessons:   isList,
  parking:   isList,
  checklist: (v) => v && typeof v === "object" && !Array.isArray(v) && Object.values(v).every(isList),
  streak:    (v) => v && Number.isFinite(v.days) && typeof v.studiedToday === "boolean",
  habits:    (v) => Array.isArray(v) && v.every(h => h && Number.isFinite(h.id) && typeof h.name === "string" && Array.isArray(h.days) && h.days.length === 7),
  finance:   (v) => v && typeof v.name === "string" && Number.isFinite(v.saved) && Number.isFinite(v.goal),
};
const isValidData = (data) => !!data && typeof data === "object" && SAVED_KEYS.every(key => !(key in data) || CHECKS[key](data[key]));

// Turn saved text into checked, up-to-date data. Throws an Error if it isn't usable.
function parseData(text) {
  const data = migrate(JSON.parse(text));
  if (!isValidData(data)) throw new Error("That doesn't look like Personal Hub data.");
  return data;
}

// A new day has started since the last save.
function startNewDay() {
  state.streak.studiedToday = false;      // "I studied today" shouldn't carry over from yesterday
  // Yesterday's finished Top 3 move to the archive (kept for milestones); unfinished ones carry over.
  state.archive.push(...state.top3.filter(isDone).map(item => ({ ...item, from: "top3" })));
  state.top3 = state.top3.filter(item => !isDone(item));
  // (TODO for later: habits show a Monday-to-Sunday week and don't reset on a new week yet.)
}

function loadState() {
  try {
    const text = localStorage.getItem(STORAGE_KEY);
    if (!text) return;                                  // nothing saved yet: keep the sample data
    const data = parseData(text);
    applyData(data);
    if (data.savedOn !== todayString()) { startNewDay(); saveState(); }
  } catch (error) {
    // The saved text was damaged. Don't crash: ignore it and start from the sample data.
    console.warn("Could not load saved data:", error);
  }
}

loadState();

/* ---------- 2. SMALL HELPERS ---------- */

// Short names for grabbing elements
const $  = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

// IMPORTANT: we build HTML from strings, so anything you type must be "escaped" first.
// Otherwise typing <b> or <script> into a box would be treated as real HTML.
function esc(text) {
  return String(text)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

const countDone = (items) => items.filter(isDone).length;
const percent   = (part, whole) => whole === 0 ? 0 : Math.round((part / whole) * 100);

// The list of items identified by a key like "top3", "lessons" or "checklist:Work"
function getList(key) {
  if (key.startsWith("checklist:")) return state.checklist[key.slice("checklist:".length)];
  return state[key];
}

// One checkbox row. `listKey` + `id` tell us which item to toggle when it's clicked.
// `removable` adds a small × button. The button sits NEXT to the label, not inside it,
// so clicking × never ticks the box.
function checkboxRow(listKey, item, meta = "", removable = false) {
  return `
    <li class="row">
      <label class="check">
        <input type="checkbox" data-list="${listKey}" data-id="${item.id}" ${isDone(item) ? "checked" : ""}>
        <span class="box" aria-hidden="true"></span>
        <span class="text">${esc(item.text)}</span>
        ${meta ? `<span class="meta">${meta}</span>` : ""}
      </label>
      ${removable ? `<button class="icon-btn" data-action="remove-item" data-list="${listKey}" data-id="${item.id}" aria-label="Remove: ${esc(item.text)}">×</button>` : ""}
    </li>`;
}

// Remove an item. If it was finished, it moves to the archive instead of disappearing,
// so your history (and future milestones) stay intact.
function removeItem(listKey, id) {
  const list = getList(listKey);
  const index = list.findIndex(i => i.id === id);
  if (index === -1) return;
  const [item] = list.splice(index, 1);
  if (isDone(item)) state.archive.push({ ...item, from: listKey });
}

// A progress bar. `label` is read aloud by screen readers.
function progressBar(pct, label) {
  return `<div class="bar" role="progressbar" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><span style="width:${pct}%"></span></div>`;
}

/* ---------- 3. RENDER FUNCTIONS (one per view) ---------- */

// ----- TODAY -----
function renderToday() {
  // Greeting depends on the time of day
  const hour = new Date().getHours();
  const part = hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";
  const name = state.name.trim();
  $("#greeting").textContent = `Good ${part}${name ? ", " + name : ""}.`;
  $("#today-date").textContent = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });

  // The focus card: the FIRST unfinished item of the Top 3. One thing, not a list.
  const open = state.top3.filter(i => !isDone(i));
  const next = open[0];
  const details = [];
  if (next && next.mins) details.push(`About ${next.mins} min`);
  if (open[1]) details.push(`Then: ${esc(open[1].text)}`);

  if (next) {
    $("#focus-card").innerHTML = `
      <p class="eyebrow">Do this now</p>
      <p class="focus-title">${esc(next.text)}</p>
      <div class="focus-foot">
        <button class="btn" data-action="finish-focus" data-id="${next.id}">Mark done</button>
        ${details.length ? `<span class="muted">${details.join(" · ")}</span>` : ""}
      </div>`;
  } else if (state.top3.length === 0) {
    $("#focus-card").innerHTML = `
      <p class="eyebrow">Start here</p>
      <p class="focus-title">What are the three things that matter today?</p>
      <div class="focus-foot"><span class="muted">Add them below. Just three, no more.</span></div>`;
  } else {
    $("#focus-card").innerHTML = `
      <p class="eyebrow">All clear</p>
      <p class="focus-title">Top 3 done. Everything else today is a bonus.</p>
      <div class="focus-foot"><span class="muted">Rest counts too.</span></div>`;
  }

  // The Top 3 list, and the "add" form (hidden once you have three)
  $("#top3-list").innerHTML = state.top3.map(i => checkboxRow("top3", i, i.mins ? `${i.mins} min` : "", true)).join("");
  $("#top3-count").textContent = `${countDone(state.top3)} of ${state.top3.length}`;
  $("#top3-form").hidden = state.top3.length >= 3;

  updateRing();
}

// ----- BACKLOG -----
// Everything captured in Reminders, pasted in here and waiting to be picked for Today.
function renderBacklog() {
  $("#backlog-count").textContent = state.backlog.length ? `${state.backlog.length} waiting` : "";
  $("#backlog-list").innerHTML = state.backlog.length
    ? state.backlog.map(item => `
        <li class="park-item">
          <span>${esc(item.text)}</span>
          <button class="icon-btn" data-action="remove-backlog" data-id="${item.id}" aria-label="Remove: ${esc(item.text)}">×</button>
        </li>`).join("")
    : `<li class="empty">Nothing in the backlog. Paste some lines from Reminders above.</li>`;
}

// The weekly ring counts tasks from the last 7 days: everything still open, plus everything
// finished in the last week (Top 3, archive and checklist). It's an SVG circle:
// we draw only part of the outline by changing stroke-dashoffset.
function updateRing() {
  const all = [...state.top3, ...state.archive, ...Object.values(state.checklist).flat()];
  const tasks = all.filter(i => !isDone(i) || doneThisWeek(i));
  const done = countDone(tasks);
  const pct = percent(done, tasks.length);

  const circumference = 2 * Math.PI * 52;                 // 2πr, with r = 52 (same as the SVG)
  const fill = $("#ring-fill");
  fill.style.strokeDasharray  = circumference;
  fill.style.strokeDashoffset = circumference * (1 - pct / 100);

  $("#ring-label").textContent = pct + "%";
  $("#ring-caption").textContent = tasks.length ? `${done} of ${tasks.length} tasks done` : "Add a task to get started";
  $("#ring-svg").setAttribute("aria-label", `${pct} percent of this week's tasks done`);
}

// ----- CHECKLIST -----
function renderChecklist() {
  $("#checklist-cards").innerHTML = Object.entries(state.checklist).map(([category, items]) => {
    const done = countDone(items);
    const name = esc(category);          // escape: the category name ends up inside HTML
    return `
      <div class="card">
        <div class="card-head"><h2>${name}</h2><span class="count">${done} of ${items.length}</span></div>
        ${progressBar(percent(done, items.length), category + " progress")}
        <ul class="list" style="margin-top: 12px">
          ${items.map(i => checkboxRow("checklist:" + category, i, "", true)).join("")}
        </ul>
        <form class="add-form" data-category="${name}">
          <input class="field" type="text" data-draft="${name}" aria-label="Add an item to ${name}"
                 placeholder="Add an item…" value="${esc(state.drafts[category] || "")}" autocomplete="off">
          <button class="btn btn-ghost" type="submit">Add</button>
        </form>
      </div>`;
  }).join("");
}

// ----- PROGRESS DASHBOARD -----
function renderProgress() {
  const { streak, habits, finance } = state;

  // Streak card: seven little circles for this week
  const dots = DAY_LETTERS.map((letter, i) => {
    const on = i < TODAY_INDEX || (i === TODAY_INDEX && streak.studiedToday);
    return `<span class="dot ${on ? "on" : ""} ${i === TODAY_INDEX ? "today" : ""}">${letter}</span>`;
  }).join("");

  // Habits card: each habit shows the week; today's circle is a button you can press
  const habitRows = habits.map(h => {
    const circles = h.days.map((on, i) => i === TODAY_INDEX
      ? `<button class="dot today ${on ? "on" : ""}" data-action="toggle-habit" data-id="${h.id}" aria-pressed="${on}" aria-label="${esc(h.name)}: today">${DAY_LETTERS[i]}</button>`
      : `<span class="dot ${on ? "on" : ""}">${DAY_LETTERS[i]}</span>`).join("");
    return `<div class="habit"><span class="habit-name">${esc(h.name)}</span><div class="week-dots">${circles}</div></div>`;
  }).join("");

  // Finance card
  const fPct = percent(finance.saved, finance.goal);
  const money = (n) => "$" + n.toLocaleString();

  $("#progress-cards").innerHTML = `
    <div class="card">
      <h2>Learning streak</h2>
      <div class="big-number">${streak.days}<small>days</small></div>
      <div class="week-dots" aria-hidden="true">${dots}</div>
      <button class="btn btn-ghost" data-action="toggle-studied" aria-pressed="${streak.studiedToday}">
        ${streak.studiedToday ? "Studied today ✓" : "I studied today"}
      </button>
    </div>

    <div class="card">
      <h2>Habits</h2>
      <div>${habitRows}</div>
    </div>

    <div class="card">
      <h2>${esc(finance.name)}</h2>
      <div>
        <div class="big-number">${fPct}<small>%</small></div>
        <p class="muted" style="margin-top: 8px">${money(finance.saved)} of ${money(finance.goal)}</p>
      </div>
      ${progressBar(fPct, finance.name + " progress")}
      <div class="row-between">
        <span class="muted">${money(Math.max(finance.goal - finance.saved, 0))} to go</span>
        <button class="btn btn-ghost" data-action="add-savings">+ $100</button>
      </div>
    </div>`;
}

// ----- LEARNING -----
function renderLearning() {
  // 12-week timeline: week 1 is highlighted
  $("#timeline").innerHTML = Array.from({ length: 12 }, (_, i) => `<span class="${i === 0 ? "now" : ""}"></span>`).join("");

  const done = countDone(state.lessons);
  const totalMins = state.lessons.reduce((sum, l) => sum + (l.mins || 0), 0);
  $("#lessons-card").innerHTML = `
    <div class="card-head"><h2>This week's lessons</h2><span class="count">${done} of ${state.lessons.length} · about ${Math.round(totalMins / 60)} hrs total</span></div>
    ${progressBar(percent(done, state.lessons.length), "Week 1 progress")}
    <ul class="list" style="margin-top: 12px">
      ${state.lessons.map(l => checkboxRow("lessons", l, l.mins ? `${l.mins} min` : "")).join("")}
    </ul>`;
}

// ----- ADHD PLANNER (only the parking lot is re-rendered; the textarea stays as is) -----
function renderPlanner() {
  $("#park-count").textContent = state.parking.length ? `${state.parking.length} parked` : "";
  $("#parking-list").innerHTML = state.parking.length
    ? state.parking.map(p => `
        <li class="park-item">
          <span>${esc(p.text)}</span>
          <button class="icon-btn" data-action="remove-park" data-id="${p.id}" aria-label="Remove: ${esc(p.text)}">×</button>
        </li>`).join("")
    : `<li class="empty">Nothing parked. Your head is clear.</li>`;
}

// Redraw everything. Cheap, because the page is small.
function render() {
  renderToday();
  renderBacklog();
  renderChecklist();
  renderProgress();
  renderLearning();
  renderPlanner();
}

// Call this after ANY change to `state`: save it, then redraw.
// (The very first draw at startup uses render() alone, since nothing has changed yet.)
function update() {
  saveState();
  render();
}

/* ---------- 4. SWITCHING VIEWS ---------- */

function showView(name) {
  state.view = name;
  // Show the chosen section, hide the others
  $$(".view").forEach(section => { section.hidden = section.id !== "view-" + name; });
  // Highlight the matching nav button
  $$(".nav button").forEach(btn => {
    if (btn.dataset.view === name) btn.setAttribute("aria-current", "page");
    else btn.removeAttribute("aria-current");
  });
  history.replaceState(null, "", "#" + name);   // so a refresh keeps you on the same view
  window.scrollTo(0, 0);
}

/* ---------- 4b. THE "DATA & BACKUP" PANEL ----------
   A <dialog> is a built-in pop-up. showModal() opens it (and dims the page behind it),
   close() closes it, and the Esc key closes it for free. */

function openData(focusImport = false) {
  $("#name-input").value = state.name;
  // The category dropdown for the Obsidian import lists whatever categories exist
  $("#import-category").innerHTML = Object.keys(state.checklist).map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
  $("#import-result").textContent = "";
  $("#data-dialog").showModal();
  if (focusImport) $("#import-text").focus();
}

// Download all your data as a file. We build the file in memory (a "Blob"),
// make a temporary link to it, and click that link ourselves.
function downloadBackup() {
  const data = { app: "personal-hub", version: DATA_VERSION, savedOn: todayString(), exportedAt: new Date().toISOString() };
  SAVED_KEYS.forEach(key => data[key] = state[key]);
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `personal-hub-${todayString()}.backup.json`;   // ".backup.json" is in .gitignore
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(link.href);
}

// Load a backup file you picked. It REPLACES what's in the Hub now, so we ask first.
async function restoreBackup(file) {
  try {
    const data = parseData(await file.text());
    if (!confirm("Replace everything in the Hub with this backup? Download a backup first if you're not sure.")) return;
    applyData(data);
    if (data.savedOn !== todayString()) startNewDay();
    update();
    $("#data-dialog").close();
  } catch (error) {
    alert("Couldn't restore that file. " + (error instanceof SyntaxError ? "It isn't valid JSON." : error.message));
  }
}

// Read checklist lines from Obsidian (or any markdown): "- [ ] Call dentist" and "- [x] Done thing".
// Returns the items it understood, and how many lines it skipped.
function parseChecklistMarkdown(text) {
  const items = [];
  let skipped = 0;
  text.split("\n").forEach(line => {
    if (!line.trim()) return;                                     // blank lines don't count
    const match = line.match(/^\s*[-*+]\s+\[([ xX])\]\s+(.+)$/);  // dash, [ ] or [x], then the text
    if (!match) { skipped++; return; }
    const clean = match[2]
      .replace(/\[\[(?:[^\]|]*\|)?([^\]]+)\]\]/g, "$1")           // [[Note|alias]] -> alias
      .trim();
    items.push({ text: clean, done: match[1] !== " " });
  });
  return { items, skipped };
}

function importMarkdown() {
  const category = $("#import-category").value;
  const { items, skipped } = parseChecklistMarkdown($("#import-text").value);
  const list = state.checklist[category];

  // Skip anything already in that category, and repeats within the paste itself,
  // so pasting the same note twice is safe. (A Set remembers what it has seen.)
  const seen = new Set(list.map(i => i.text.toLowerCase()));
  const fresh = items.filter(i => {
    const key = i.text.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  fresh.forEach(i => {
    const item = { id: newId(), text: i.text, completedAt: null };
    if (i.done) setDone(item, true);
    list.push(item);
  });

  let message;
  if (!items.length) {
    message = "Nothing to import yet. Paste lines that look like: - [ ] Call dentist";
  } else {
    const parts = [`Imported ${fresh.length} ${fresh.length === 1 ? "item" : "items"} into ${category}.`];
    if (items.length - fresh.length) parts.push(`${items.length - fresh.length} already there.`);
    if (skipped) parts.push(skipped === 1 ? "Skipped 1 line that isn't a checklist item." : `Skipped ${skipped} lines that aren't checklist items.`);
    message = parts.join(" ");
  }

  if (fresh.length) { $("#import-text").value = ""; update(); }
  $("#import-result").textContent = message;
}

/* ---------- 5. EVENTS ----------
   Instead of attaching a listener to every button, we attach ONE listener to the
   whole page and look at what was clicked. This is called "event delegation".
   It keeps working even though render() keeps replacing the buttons. */

// Clicks on buttons that have a data-action (and the sidebar)
document.addEventListener("click", (event) => {
  const nav = event.target.closest(".nav button");
  if (nav) return showView(nav.dataset.view);

  // Clicking the dimmed area outside the pop-up closes it
  if (event.target.id === "data-dialog") return event.target.close();

  const btn = event.target.closest("[data-action]");
  if (!btn) return;
  const id = Number(btn.dataset.id);

  switch (btn.dataset.action) {
    case "finish-focus":   setDone(state.top3.find(i => i.id === id), true); break;
    case "toggle-studied": toggleStudied(); break;
    case "toggle-habit":   { const h = state.habits.find(h => h.id === id); h.days[TODAY_INDEX] = !h.days[TODAY_INDEX]; break; }
    case "add-savings":    state.finance.saved = Math.min(state.finance.saved + 100, state.finance.goal); break;
    case "remove-park":    state.parking = state.parking.filter(p => p.id !== id); break;
    case "remove-backlog": state.backlog = state.backlog.filter(i => i.id !== id); break;
    case "remove-item":    removeItem(btn.dataset.list, id); break;

    // Data & backup panel (these don't change `state` directly, so they return early)
    case "open-data":       return openData(btn.dataset.focus === "import");
    case "close-data":      return $("#data-dialog").close();
    case "download-backup": return downloadBackup();
    case "restore-click":   return $("#restore-file").click();
    case "import-md":       return importMarkdown();
    case "start-fresh":
      if (!confirm("Clear the sample data and start with an empty Hub? Download a backup first if you have real data.")) return;
      applyData(emptyData());
      $("#data-dialog").close();
      break;
    case "reset-sample":
      if (!confirm("Replace everything with the sample data? Download a backup first if you have real data.")) return;
      applyData(sampleData());
      $("#data-dialog").close();
      break;
  }
  update();
});

// Ticking a checkbox: find the item by list + id, then mark it done (or not)
document.addEventListener("change", (event) => {
  const box = event.target.closest("input[type=checkbox][data-list]");
  if (!box) return;
  const item = getList(box.dataset.list).find(i => i.id === Number(box.dataset.id));
  setDone(item, box.checked);
  update();
});

// Remember what's typed in each "Add an item" box, so a redraw doesn't wipe it
document.addEventListener("input", (event) => {
  if (event.target.dataset.draft) state.drafts[event.target.dataset.draft] = event.target.value;
});

// Adding a checklist item (the "Add" button or pressing Enter)
document.addEventListener("submit", (event) => {
  const category = event.target.dataset.category;
  if (category === undefined) return;                  // some other form: leave it alone
  event.preventDefault();
  const text = (state.drafts[category] || "").trim();
  if (!text) return;                                   // ignore empty input
  state.checklist[category].push({ id: newId(), text, completedAt: null });
  state.drafts[category] = "";
  update();
  // Put the cursor back in the box so you can keep adding
  [...$$("[data-draft]")].find(el => el.dataset.draft === category)?.focus();
});

// Adding a Top 3 item (the form only shows while you have fewer than three)
$("#top3-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = $("#top3-input");
  const text = input.value.trim();
  if (!text || state.top3.length >= 3) return;
  state.top3.push({ id: newId(), text, mins: Number($("#top3-mins").value), completedAt: null });
  input.value = "";
  update();
  input.focus();
});

// Backlog: each non-empty pasted line becomes a backlog item, newest on top.
// Same idea as the brain-dump "park" button (see line ~690), but these items
// stay in the backlog until a later slice picks them for Today.
$("#backlog-add-btn").addEventListener("click", () => {
  const lines = $("#backlog-input").value.split("\n").map(l => l.trim()).filter(Boolean);
  lines.forEach(text => state.backlog.unshift({ id: newId(), text, status: "backlog", createdAt: new Date().toISOString() }));
  $("#backlog-input").value = "";
  update();
  $("#backlog-input").focus();
});

function toggleStudied() {
  const s = state.streak;
  s.studiedToday = !s.studiedToday;
  s.days += s.studiedToday ? 1 : -1;
}

// Brain dump: each non-empty line becomes a parking lot item
$("#park-btn").addEventListener("click", () => {
  const lines = $("#dump").value.split("\n").map(l => l.trim()).filter(Boolean);
  lines.forEach(text => state.parking.unshift({ id: newId(), text }));   // newest on top
  $("#dump").value = "";
  state.dump = "";
  update();
  $("#dump").focus();
});
$("#clear-btn").addEventListener("click", () => {
  $("#dump").value = "";
  state.dump = "";
  saveState();
  $("#dump").focus();
});

// Save the brain dump as you type. Losing a thought you just wrote down
// would defeat the point of a brain dump. (No render() needed: the box already shows the text.)
$("#dump").addEventListener("input", () => {
  state.dump = $("#dump").value;
  saveState();
});

// The greeting name, in the Data & backup panel
$("#name-input").addEventListener("input", () => {
  state.name = $("#name-input").value;
  update();
});

// Picking a backup file
$("#restore-file").addEventListener("change", (event) => {
  const file = event.target.files[0];
  event.target.value = "";                // so picking the same file again still fires
  if (file) restoreBackup(file);
});

/* ---------- 6. START ---------- */
$("#dump").value = state.dump;          // put back any brain dump that wasn't parked yet
render();
const startView = location.hash.slice(1);
showView(["today", "checklist", "progress", "learning", "planner"].includes(startView) ? startView : "today");
// Turn animations on only AFTER the first draw (see ".ready" in style.css)
requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add("ready")));
