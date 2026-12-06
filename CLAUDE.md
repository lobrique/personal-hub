# Personal Hub: notes for Claude

A calm, low-friction to-do and planning web app, built by a beginner as a 12-week learning project and a portfolio piece. Plain HTML, CSS and JavaScript. No framework, no build step, no backend. Live at https://lobrique.github.io/personal-hub/ and public on GitHub.

## Files
- `index.html`: page structure (sidebar, five views, "Data & backup" dialog)
- `style.css`: design tokens at the top (`:root`), then layout and components
- `app.js`: everything else. Find sections by grepping for the headings `/* ---------- N.` (1 DATA, 1b SAVING/LOADING, 2 HELPERS, 3 RENDER, 4 VIEWS, 4b DATA PANEL, 5 EVENTS, 6 START)
- `docs/decisions.md`: decision log. Add an entry when a real product or technical choice is made
- `private/`: git-ignored working files with real tasks. Never commit or quote these publicly

## Working efficiently (important)
- Do NOT re-read whole files. Grep for the section or function, then Read only those lines (offset and limit). Don't re-read a file that hasn't changed since you last read it.
- Make small targeted Edits. Don't rewrite a whole file unless asked.
- Keep answers short unless the user asks for depth.
- One small slice per session. If a task is large, write the plan first and build it in steps.
- Verify with short script checks against a local server (`python3 -m http.server`, then the browser tool's JavaScript). Use screenshots only for visual changes. `file://` pages in the preview pane can't load `app.js`, so always use the local server.

## Teaching rules
The user is learning. Explain the why, keep code readable and commented, and only add code they can read and explain. Prefer showing the idea first, and let them type the key parts when it teaches something.

## Data rules
- Saved data lives in `localStorage` under `personal-hub:v1`, with a `version` field (`DATA_VERSION` in `app.js`).
- Adding a new key is cheap. Renaming, removing or reshaping existing data needs: a `migrate()` step, an update to `CHECKS` and `SAVED_KEYS`, and a test with old-format data.
- Items use `completedAt` (null while open), not a done flag. Finished items that get cleared move to `archive`.

## Privacy and git
- This repo is public. Never commit real tasks, backups (`*.backup.json`, `backups/`) or work details. The live site shows sample data only.
- Commit or push only when the user asks. Commit messages are short and describe what changed.
