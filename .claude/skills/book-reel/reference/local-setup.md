# Local setup for this project

Everything else in this skill is general: how to plan, draw, animate and check a book reel. This file holds the choices that belong to this particular site and its owner. If you reuse the skill for your own site, replace this file and keep the rest.

## Language

- Talk to the reviewer in **Turkish**.
- All on-screen text and captions are in **English**.
- Triggers include "next book" and the Turkish "sıradaki kitap".

## Releases: prepare several, ship one at a time

The site owner prepares several reels ahead and releases them one by one at a regular pace.

- Each new book is built and approved on **its own branch**, usually in its own worktree. Once approved, commit it there.
- Do not merge it into `main`, push it or deploy it until the owner says so for **that book** ("ship it", "pushla ve canlıya al").
- On release, merge only that book's branch into `main`. Two lines conflict between books and are resolved by hand: the `BOOKS` map in `reel.js` and the key list in `CLAUDE.md`. Keep both keys in each.

## Shipping

1. Commit. The message names the book and what changed.
2. `git push origin main`
3. `npx --yes vercel deploy --prod --yes` from the repo root. If it fails with a transient "Not authorized", retry once.
4. `curl` the live `reel.js` / `index.html` with a cache-buster (`?cb=$(date +%s%N)`) and `grep` for a string unique to the change.

## Local preview

Serve the repo with `python3 -m http.server 8990` and open `http://localhost:8990/index.html#reading`. When several worktrees are open, give each worktree its own port.
