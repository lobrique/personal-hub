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
   ========================================================================== */

// Change this to your own name :)
const USER_NAME = "Sam";

/* ---------- 1. DATA ---------- */

// Gives every new item a unique id. The counter lives in `state` (below) so it gets
// saved too; otherwise, after a reload, new items could reuse an id that already exists.
const newId = () => state.nextId++;

// Which day of the week is it? 0 = Monday ... 6 = Sunday (JS uses Sunday = 0, so we shift it)
const TODAY_INDEX = (new Date().getDay() + 6) % 7;
const DAY_LETTERS = ["M", "T", "W", "T", "F", "S", "S"];

const state = {
  view: "today",
  nextId: 100,                          // see newId() above
  dump: "",                             // brain dump text that hasn't been parked yet

  // Top 3 for today. `mins` is a rough time estimate; time-boxing helps with starting.
  top3: [
    { id: 1, text: "Finish the Git lesson: make my first commit", mins: 25, done: false },
    { id: 2, text: "Write up notes from the user interviews",     mins: 40, done: false },
    { id: 3, text: "Book the dentist appointment",                mins: 5,  done: false },
  ],

  // Checklist: an object where each key is a category and each value is a list of items.
  checklist: {
    Learning: [
      { id: 11, text: "Watch the terminal basics video", done: true },
      { id: 12, text: "Practise cd, ls and mkdir for 10 minutes", done: true },
      { id: 13, text: "Make a GitHub account", done: false },
    ],
    Research: [
      { id: 21, text: "Read two articles on onboarding flows", done: false },
      { id: 22, text: "Compare three habit-tracker apps", done: false },
      { id: 23, text: "Save competitor screenshots", done: true },
    ],
    Work: [
      { id: 31, text: "Reply to the roadmap thread", done: true },
      { id: 32, text: "Draft next sprint goals", done: false },
      { id: 33, text: "Prep for Tuesday's stakeholder sync", done: false },
      { id: 34, text: "Tidy the backlog (15 min only)", done: false },
    ],
    Chores: [
      { id: 41, text: "Laundry", done: true },
      { id: 42, text: "Order groceries", done: false },
      { id: 43, text: "Water the plants", done: false },
    ],
  },
  drafts: {},                           // text typed into each "Add an item" box, per category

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
    { id: 1, text: "Install Git and set up GitHub",             mins: 20, done: true },
    { id: 2, text: "Terminal basics: cd, ls, mkdir",            mins: 30, done: true },
    { id: 3, text: "Your first commit and push",                mins: 25, done: false },
    { id: 4, text: "HTML: page structure and semantic tags",    mins: 40, done: false },
    { id: 5, text: "CSS: the box model and flexbox",            mins: 45, done: false },
    { id: 6, text: "JavaScript: variables, functions, events",  mins: 45, done: false },
    { id: 7, text: "Mini project: a one-page \"about me\"",     mins: 60, done: false },
  ],

  // ADHD planner
  parking: [
    { id: 1, text: "Try a template for meeting notes" },
    { id: 2, text: "Look into a standing desk" },
    { id: 3, text: "Read about APIs once week 6 starts" },
  ],
};

// Habits: make sure days after today start empty (you can't have done tomorrow's walk yet)
// (This runs on the sample data only. Saved data is loaded after it, below.)
state.habits.forEach(h => h.days = h.days.map((d, i) => i < TODAY_INDEX ? d : false));

/* ---------- 1b. SAVING AND LOADING (localStorage) ----------
   localStorage stores TEXT, so we turn `state` into text with JSON.stringify()
   when saving, and back into objects with JSON.parse() when loading. */

// The name of our box in localStorage. "v1" lets us change the format later
// without confusing old saved data.
const STORAGE_KEY = "personal-hub:v1";

// Which parts of `state` to save. We leave out `view` (which screen you're on)
// and `drafts` (half-typed text), because those aren't worth keeping.
const SAVED_KEYS = ["nextId", "dump", "top3", "checklist", "streak", "habits", "finance", "lessons", "parking"];

// Today's date as text, like "2026-12-06". Used to spot when a new day has started.
const todayString = () => new Date().toLocaleDateString("en-CA");

function saveState() {
  const data = { savedOn: todayString() };
  SAVED_KEYS.forEach(key => data[key] = state[key]);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    // Saving can fail (storage full, or a browser that blocks it). The Hub keeps
    // working for this visit; it just won't remember. Check the console.
    console.warn("Could not save:", error);
  }
}

function loadState() {
  try {
    const text = localStorage.getItem(STORAGE_KEY);
    if (!text) return;                                  // nothing saved yet: keep the sample data
    const data = JSON.parse(text);
    SAVED_KEYS.forEach(key => { if (key in data) state[key] = data[key]; });

    // A new day has started: "I studied today" shouldn't carry over from yesterday.
    // (TODO for later: habits show a Monday-to-Sunday week and don't reset on a new week yet.)
    if (data.savedOn !== todayString()) state.streak.studiedToday = false;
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

const countDone = (items) => items.filter(i => i.done).length;
const percent   = (part, whole) => whole === 0 ? 0 : Math.round((part / whole) * 100);

// The list of items identified by a key like "top3", "lessons" or "checklist:Work"
function getList(key) {
  if (key.startsWith("checklist:")) return state.checklist[key.split(":")[1]];
  return state[key];
}

// One checkbox row. `listKey` + `id` tell us which item to toggle when it's clicked.
function checkboxRow(listKey, item, meta = "") {
  return `
    <li>
      <label class="check">
        <input type="checkbox" data-list="${listKey}" data-id="${item.id}" ${item.done ? "checked" : ""}>
        <span class="box" aria-hidden="true"></span>
        <span class="text">${esc(item.text)}</span>
        ${meta ? `<span class="meta">${meta}</span>` : ""}
      </label>
    </li>`;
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
  $("#greeting").textContent = `Good ${part}, ${USER_NAME}.`;
  $("#today-date").textContent = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });

  // The focus card: the FIRST unfinished item of the Top 3. One thing, not a list.
  const next = state.top3.find(i => !i.done);
  const after = state.top3.filter(i => !i.done)[1];
  $("#focus-card").innerHTML = next ? `
      <p class="eyebrow">Do this now</p>
      <p class="focus-title">${esc(next.text)}</p>
      <div class="focus-foot">
        <button class="btn" data-action="finish-focus" data-id="${next.id}">Mark done</button>
        <span class="muted">About ${next.mins} min${after ? ` · Then: ${esc(after.text)}` : ""}</span>
      </div>`
    : `
      <p class="eyebrow">All clear</p>
      <p class="focus-title">Top 3 done. Everything else today is a bonus.</p>
      <div class="focus-foot"><span class="muted">Rest counts too.</span></div>`;

  // The Top 3 list
  $("#top3-list").innerHTML = state.top3.map(i => checkboxRow("top3", i, `${i.mins} min`)).join("");
  $("#top3-count").textContent = `${countDone(state.top3)} of ${state.top3.length}`;

  updateRing();
}

// The weekly ring counts every task (Top 3 + checklist). It's an SVG circle:
// we draw only part of the outline by changing stroke-dashoffset.
function updateRing() {
  const all = [...state.top3, ...Object.values(state.checklist).flat()];
  const done = countDone(all);
  const pct = percent(done, all.length);

  const circumference = 2 * Math.PI * 52;                 // 2πr, with r = 52 (same as the SVG)
  const fill = $("#ring-fill");
  fill.style.strokeDasharray  = circumference;
  fill.style.strokeDashoffset = circumference * (1 - pct / 100);

  $("#ring-label").textContent = pct + "%";
  $("#ring-caption").textContent = `${done} of ${all.length} tasks done`;
  $("#ring-svg").setAttribute("aria-label", `${pct} percent of this week's tasks done`);
}

// ----- CHECKLIST -----
function renderChecklist() {
  $("#checklist-cards").innerHTML = Object.entries(state.checklist).map(([category, items]) => {
    const done = countDone(items);
    return `
      <div class="card">
        <div class="card-head"><h2>${category}</h2><span class="count">${done} of ${items.length}</span></div>
        ${progressBar(percent(done, items.length), category + " progress")}
        <ul class="list" style="margin-top: 12px">
          ${items.map(i => checkboxRow("checklist:" + category, i)).join("")}
        </ul>
        <form class="add-form" data-category="${category}">
          <input class="field" type="text" data-draft="${category}" aria-label="Add an item to ${category}"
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
  const totalMins = state.lessons.reduce((sum, l) => sum + l.mins, 0);
  $("#lessons-card").innerHTML = `
    <div class="card-head"><h2>This week's lessons</h2><span class="count">${done} of ${state.lessons.length} · about ${Math.round(totalMins / 60)} hrs total</span></div>
    ${progressBar(percent(done, state.lessons.length), "Week 1 progress")}
    <ul class="list" style="margin-top: 12px">
      ${state.lessons.map(l => checkboxRow("lessons", l, `${l.mins} min`)).join("")}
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

/* ---------- 5. EVENTS ----------
   Instead of attaching a listener to every button, we attach ONE listener to the
   whole page and look at what was clicked. This is called "event delegation".
   It keeps working even though render() keeps replacing the buttons. */

// Clicks on buttons that have a data-action (and the sidebar)
document.addEventListener("click", (event) => {
  const nav = event.target.closest(".nav button");
  if (nav) return showView(nav.dataset.view);

  const btn = event.target.closest("[data-action]");
  if (!btn) return;
  const id = Number(btn.dataset.id);

  switch (btn.dataset.action) {
    case "finish-focus":   state.top3.find(i => i.id === id).done = true; break;
    case "toggle-studied": toggleStudied(); break;
    case "toggle-habit":   { const h = state.habits.find(h => h.id === id); h.days[TODAY_INDEX] = !h.days[TODAY_INDEX]; break; }
    case "add-savings":    state.finance.saved = Math.min(state.finance.saved + 100, state.finance.goal); break;
    case "remove-park":    state.parking = state.parking.filter(p => p.id !== id); break;
  }
  update();
});

// Ticking a checkbox: find the item by list + id, flip `done`
document.addEventListener("change", (event) => {
  const box = event.target.closest("input[type=checkbox][data-list]");
  if (!box) return;
  const item = getList(box.dataset.list).find(i => i.id === Number(box.dataset.id));
  item.done = box.checked;
  update();
});

// Remember what's typed in each "Add an item" box, so a redraw doesn't wipe it
document.addEventListener("input", (event) => {
  if (event.target.dataset.draft) state.drafts[event.target.dataset.draft] = event.target.value;
});

// Adding a checklist item (the "Add" button or pressing Enter)
document.addEventListener("submit", (event) => {
  event.preventDefault();
  const category = event.target.dataset.category;
  const text = (state.drafts[category] || "").trim();
  if (!text) return;                                   // ignore empty input
  state.checklist[category].push({ id: newId(), text, done: false });
  state.drafts[category] = "";
  update();
  // Put the cursor back in the box so you can keep adding
  document.querySelector(`[data-draft="${category}"]`).focus();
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

/* ---------- 6. START ---------- */
$("#dump").value = state.dump;          // put back any brain dump that wasn't parked yet
render();
const startView = location.hash.slice(1);
showView(["today", "checklist", "progress", "learning", "planner"].includes(startView) ? startView : "today");
