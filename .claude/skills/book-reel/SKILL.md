---
name: book-reel
description: Build, revise or review an animated book-intro reel for the Reading page of serkandogantekin.com (reel.js + index.html). Use whenever Serkan wants to add a new book to the Reading page, change a scene in an existing reel, or asks how a reel looks; also when he names a book and says "next book" / "sıradaki kitap".
---

# Book reel

The Reading page shows one silent, captioned, animated "reel" per book: a 9:16 SVG stage (viewBox 360×640) that plays a sequence of scenes, each with an inline SVG and a caption. Everything lives in `reel.js` (one array of scenes per book) and `index.html` (one block per book). No build step.

This skill holds everything learned across seven reels (Red Rising → Rendezvous with Rama). Most of it exists because Serkan caught a problem I had not looked for. Follow it, and do the design review yourself before he has to.

## The five roles, and where each one lives

A good reel needs five kinds of expertise. Wear each hat in turn; each has its own reference file.

| Role | Responsible for | Read |
|---|---|---|
| **Creative director** | the book's own visual concept: mood, palette, hero object, signature visual | [visual-language.md](reference/visual-language.md) → "The book's own visual concept" |
| **Storyteller** | choosing the beats, the arc, bridges between scenes, captions, hook and closing question | [storytelling.md](reference/storytelling.md) |
| **Art director** | illustration style (forms, line, colour, light, composition), type scale, safe areas, consistency, the list of past mistakes | [illustration.md](reference/illustration.md), [visual-language.md](reference/visual-language.md) |
| **Animation designer** | what moves, in what order, with what timing and easing, what the motion implies, camera moves | [motion.md](reference/motion.md) |
| **Production** | files, helpers, CSS classes, preview, duration check, shipping and live verification | [technical.md](reference/technical.md), [scripts/](scripts/) |

Read all five reference files before starting a new book. For a single-scene change, read at least illustration.md, visual-language.md and motion.md.

## Who decides what

- Serkan reviews every reel **locally before anything is committed, pushed or deployed**. Never ship a new reel or a scene change without his "commit push deploy" (or similar clear go-ahead) in chat.
- He often writes or picks the **opening hook** and the **closing question** himself. Offer two or three candidates, in English and in a short on-screen line layout, and say honestly which you think is strongest and why. Use his wording when he gives it.
- When he **asks a question** about a scene ("is that an ice cube?", "does that outline have to be there?"), answer it. Do not change the scene unless he asks for the change. When the question clearly implies a fix, propose the fix and ask.
- When he says a scene is bad, redraw it from a new concept rather than nudging the old one.
- Reply in Turkish. All on-screen text and captions are in English.

## Process for a new book

1. **Research.** Confirm the facts you will show (years, sizes, names, places, awards) from reliable sources, not memory. Decide the **spoiler line**: cover the setup and the first half's wonders. Never reveal the ending, the twist, or who is behind it. A question about it is fine ("Who pulls the strings?").
2. **Outline, then wait.** Send Serkan, in Turkish, the outline in the format at the end of [storytelling.md](reference/storytelling.md):
   - the **visual concept** (mood, palette, hero object, light/dark rhythm, signature visual)
   - the **spoiler line**
   - the **scene list** (about 12–14 scenes, one idea each, with what the *visual* shows, the caption, and the duration)
   - 2–3 **hook** and **closing-question** candidates
   - the **badge** and two **quote** options (one from the book, one well-known line by the author)
   
   Start drawing only after he replies. This step exists because redrawing finished scenes cost far more than agreeing on the outline.
3. **Build.** Draw the hero object helper first and check it alone at full size. Then add the book's palette constants, helpers and scene array before `/* ---------- engine ---------- */`, register it in `BOOKS`, add the `index.html` block, and add the key to the list in `CLAUDE.md` (see technical.md). Prefix every SVG `id` with the book's own short prefix.
4. **Check the timing.** Run `node .claude/skills/book-reel/scripts/duration.mjs` (all books) or pass the array name (`… duration.mjs RAMA`). Target 55–60 s total, hard limit < 60 s. Every element must land before its scene's `dur` ends.
5. **Look at every scene yourself** in the Browser pane (see "Previewing" in technical.md): 480×900 viewport, each scene frozen near its end, plus mid-scene for anything that moves. Run the design review below on each one. Fix and look again. Reset the viewport to desktop when done.
6. **Hand over for review.** Leave everything uncommitted. Tell Serkan what each scene shows, what you fixed during your own review, and what still feels weak to you. Give the local URL (`python3 -m http.server 8990` from the repo root → `http://localhost:8990/index.html#reading`).
7. **Iterate** on his notes. After each change, look at the changed scenes again before reporting.
8. **Ship on his go-ahead:** commit (message names the book and what changed), `git push origin main`, `npx --yes vercel deploy --prod --yes` (retry once on a transient "Not authorized"), then `curl` the live `reel.js` / `index.html` with a cache-buster and grep for a string unique to the change.

For an edit to an existing reel, skip steps 1–2 and 6's full tour: change, review the changed scenes (and every other place the same motif appears, see below), show him, ship on go-ahead.

## Design review: run on every scene, every time

Look at the scene at full size as a **cold viewer who has not read the book**:

1. **Does the picture alone say what the caption says?** If you need the caption to understand the drawing, the drawing is wrong.
2. **One idea per scene.** If a scene carries two facts, split or cut.
3. **Accidental symbols.** Squint at the composition: does it read as a known sign? (Three wedges around a centre = radiation trefoil; a tiny rotated person = an eye or "!".)
4. **Implied motion.** Does any movement suggest something false (an object heading *at* Earth, a ship ramming another)?
5. **Scary or ambiguous imagery.** No eyes, ghosts, gore, rockets standing in for ships, question marks painted on objects. Simple pictogram people are fine; detailed humans are not.
6. **Consistency.** The same object looks the same in every scene (one Rama cylinder, one ship). After changing a motif, `grep` the book's array for every other use and fix them all.
7. **Text and safe areas.** Sizes follow the type scale; lines stay within x 20–340; important content stays above y ≈ 535 (two-line caption) or ≈ 560 (one-line caption) and clear of the play/replay buttons (top right); no label colliding with a title or a moving object; nothing appearing before it should (wrap looping elements like `.halo` in a delayed `.a` group). See visual-language.md.
8. **Motion and timing.** One main motion with a stated purpose; elements enter in reading order; the payoff lands with its caption line; everything has settled by `dur − 0.8 s`. See motion.md.
