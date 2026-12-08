# Decision log

A short record of product and technical decisions: what was chosen, why, and what to revisit. Newest at the bottom. Edit freely.

**How to add an entry:** copy the template, fill it in, and give it the next number.

```
## D0. Short title
- **Date:** YYYY-MM-DD
- **Decision:** what we chose, in one sentence.
- **Why:** the reason, in plain words.
- **Alternatives:** what else we considered.
- **Trade-off / revisit when:** what this costs us, and what would make us change our mind.
```

---

## D1. Plain HTML, CSS and JavaScript, no framework
- **Date:** 2026-12-05
- **Decision:** Build with no framework and no build step.
- **Why:** This is a learning project, and the rule is to only ship code I can read and explain. Plain files are the easiest to understand, and they run by opening `index.html`.
- **Alternatives:** React or another framework; a component library.
- **Trade-off / revisit when:** More code to write by hand and no ready-made components. Revisit in Weeks 3 to 5, when the plan introduces a UI component library.

## D2. One "Do this now" focus on the home screen
- **Date:** 2026-12-05
- **Decision:** The Today view leads with a single task, the first unfinished item of the Top 3, not a list of everything.
- **Why:** Deciding what to start is the hardest part with ADHD. One clear next action lowers the friction.
- **Alternatives:** A full task list on the home screen; a prioritized inbox.
- **Trade-off / revisit when:** Less visibility of the whole day. Revisit if real use shows I need to see more at once.

## D3. A calm visual style: one accent, no red
- **Date:** 2026-12-05
- **Decision:** One accent colour on warm neutrals, rounded cards, lots of whitespace, no red "overdue" states, and large tap targets.
- **Why:** Red numbers and clutter add guilt and noise. Streaks and progress only count what is done.
- **Alternatives:** A multi-colour category system; a dark theme first.
- **Trade-off / revisit when:** Less at-a-glance urgency signalling. Revisit if I start missing real deadlines.

## D4. Save data in the browser (localStorage), no backend
- **Date:** 2026-12-06
- **Decision:** Store everything in the browser's `localStorage`. No server and no accounts.
- **Why:** It is free, private and simple, and fits a beginner project. My real data never leaves my computer.
- **Alternatives:** A hosted database (Supabase or Firebase); a local file.
- **Trade-off / revisit when:** Data lives in one browser on one device, and clearing site data deletes it. Revisit when I want the phone and laptop to share data, or want to capture tasks from my phone.

## D5. Public demo with sample data; real data stays local
- **Date:** 2026-12-06
- **Decision:** One public repo and live site (GitHub Pages) that shows sample data to visitors. My real data lives only in my own browser. Backup files (`*.backup.json`) and a `private/` folder are git-ignored.
- **Why:** It doubles as a portfolio piece without exposing anything personal, and avoids maintaining two repos.
- **Alternatives:** A second private repo for the real version.
- **Trade-off / revisit when:** A careless commit could leak data, so the ignore rules matter. Revisit if I add a backend or want my real version to look different.

## D6. Host on GitHub Pages
- **Date:** 2026-12-06
- **Decision:** Publish the site with GitHub Pages straight from the `main` branch.
- **Why:** Free, no extra account, and it practices the Git skills from Week 1.
- **Alternatives:** Netlify, Cloudflare Pages, Vercel.
- **Trade-off / revisit when:** Static sites only. Revisit if I need server-side features.

## D7. Store `completedAt`, not a done flag; archive instead of delete
- **Date:** 2026-12-06
- **Decision:** Each task records when it was completed (or null). Finished items that get cleared move to an archive.
- **Why:** It gives me history for milestones and streaks later without building a separate tracker. "Done" is simply "has a completion time".
- **Alternatives:** A plain `done: true/false`; deleting finished items.
- **Trade-off / revisit when:** Slightly more data to store. Revisit if the archive grows large enough to slow the page.

## D8. Version the saved data and offer backup and restore
- **Date:** 2026-12-06
- **Decision:** Saved data carries a version number, and older saves are upgraded automatically. A "Data & backup" panel downloads and restores a JSON file, and restored files are validated first.
- **Why:** Real data now lives in the browser, so changing the data shape must never lose it, and a backup protects against clearing the browser.
- **Alternatives:** Reset data on every change; no backup.
- **Trade-off / revisit when:** Every shape change needs a small migration and a test. Revisit the format if it becomes hard to maintain.

## D9. Bring Obsidian tasks in by paste, not a live connection
- **Date:** 2026-12-06
- **Decision:** Import checklist lines by pasting markdown (`- [ ] task`) into the Hub.
- **Why:** A website can't read local files, and a live sync is a much bigger build. Pasting is simple, private and good enough.
- **Alternatives:** An Obsidian plugin or connector; automatic two-way sync.
- **Trade-off / revisit when:** Manual, one-way, and sub-bullet detail is not imported. Revisit if I'm pasting more than once a week.

## D10. Save the brain dump as I type
- **Date:** 2026-12-06
- **Decision:** The brain-dump text is saved on every keystroke, so it survives a reload.
- **Why:** Losing a thought I just wrote down would defeat the purpose of a brain dump.
- **Alternatives:** Save only when I press a button.
- **Trade-off / revisit when:** None noticed so far.

## D11. Reminders stays the capture tool; the Hub is for choosing
- **Date:** 2026-12-08
- **Decision:** Apple Reminders keeps being where tasks get captured (it syncs across phone and Mac). The Hub adds a Backlog that I fill by pasting lines from Reminders, and later slices let me pick a few into Today.
- **Why:** Reminders already syncs; the Hub doesn't (yet). Rebuilding capture+sync in the Hub is a bigger project than this slice needs. Pasting is simple, private, and good enough to start.
- **Alternatives:** Build live sync with Reminders now; capture new tasks directly in the Hub from day one.
- **Trade-off / revisit when:** Still a manual, one-way paste, same as the Obsidian import (D9). Revisit when capture-in-hub or phone/Mac sync becomes a real slice.

## D12. Backlog items carry a `status` field from the start
- **Date:** 2026-12-08
- **Decision:** Each backlog item is saved as `{ id, text, status, createdAt }`, with `status` one of `"backlog"`, `"today"` or `"done"`, instead of just living in a `backlog` list.
- **Why:** The planned next slices (pick into Today, send back to Backlog) and a future kanban view all need to know an item's status. Choosing the shape now means later slices just change `status`, with no migration.
- **Alternatives:** Keep status implicit by which list an item sits in (a `backlog` array vs. a `today` array), and move items between arrays.
- **Trade-off / revisit when:** One more field to keep in sync than a bare list. Revisit if the status values need to grow beyond backlog/today/done.
