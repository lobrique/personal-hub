# Personal Hub

A calm, low-friction to-do and planning app, designed for a brain that gets overwhelmed by long lists. It shows **one thing to do now** instead of a wall of options.

**Live demo: https://lobrique.github.io/personal-hub/** (starts with sample data)

Built from scratch with plain HTML, CSS and JavaScript as a 12-week beginner learning project. There are no frameworks, no build step and no backend.

![Today view: a single "Do this now" card, the Top 3 list, and a weekly progress ring](docs/screenshot-today.png)

## Features

- **Today:** a "Do this now" card for your first unfinished item, a Top 3 checklist with rough time estimates, and a weekly progress ring.
- **Checklist:** categories (Learning, Research, Work, Chores) with a progress bar each. Add, check off and remove items.
- **Progress:** a learning streak, daily habits and a simple savings goal.
- **Learning:** this week's lessons from a 12-week plan.
- **ADHD planner:** a brain dump box that turns each line into a parking-lot idea, so thoughts get captured now and decided later.
- **Your data stays yours:** everything is saved in your own browser (`localStorage`). Nothing is sent to a server.
- **Backup and restore:** download all your data as a JSON file and load it back later.
- **Import from Obsidian:** paste markdown checklist lines (`- [ ] Call dentist`) and they become items.

| Checklist | Progress |
|---|---|
| ![Checklist view](docs/screenshot-checklist.png) | ![Progress view](docs/screenshot-progress.png) |

## Design choices

- **One focus at a time.** The home screen leads with a single task, not a list of everything.
- **Calm by default.** One accent colour on warm neutrals, no red, and streaks that only count what you've done.
- **Easy to hit.** Rows and buttons are large, and checkboxes and controls are real HTML elements, so keyboard and screen readers work.
- **Low friction.** One add box per category, and no sorting is needed to get a thought out of your head.

## How it works

All the data lives in one `state` object. Any change calls `update()`, which saves the state to `localStorage` and redraws the screen from it. The code is commented throughout, so `app.js` reads top to bottom as a walkthrough.

Each task stores a `completedAt` timestamp instead of a plain done/true flag. That keeps a history for milestones later. Finished items that get cleared away move to an archive rather than disappearing. Saved data carries a version number, and older saves are upgraded automatically.

## Run it locally

No install needed. Download or clone the repo and open `index.html` in a browser.

```bash
git clone https://github.com/lobrique/personal-hub.git
cd personal-hub
open index.html        # macOS. Or just double-click the file.
```

## Project structure

```
index.html   the page: sidebar, five views, and the "Data & backup" panel
style.css    the look: colour tokens, layout, components
app.js       the behaviour: data, saving, drawing, events, backup and import
docs/        screenshots used in this README
```

## Privacy

The live demo is a static site. Whatever you type is stored only in your own browser, and each browser or device has its own separate copy. Clearing a site's data in your browser deletes it, so use **Data & backup → Download backup** now and then. Backup files are named `*.backup.json` and are git-ignored, so real data can't be committed by accident.

## Roadmap

- Habits that reset each week
- A milestones view built from the `completedAt` history
- Editable savings goal and habits
- Installable as a home-screen app on a phone
