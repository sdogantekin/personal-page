---
name: book-reel
description: Build, revise or review a short animated book-intro reel (a silent, captioned 9:16 SVG "trailer" of about 60 seconds) for a reading page (reel.js + index.html). Use whenever the user wants to add a new book, change a scene in an existing reel, or asks how a reel looks; also when they name a book and say "next book" / "sıradaki kitap".
---

# Book reel

The Reading page shows one silent, captioned, animated "reel" per book: a 9:16 SVG stage (viewBox 360×640) that plays a sequence of scenes, each with an inline SVG and a caption. Everything lives in `reel.js` (one array of scenes per book) and `index.html` (one block per book). No build step.

This skill holds what was learned building more than a dozen reels with a human reviewer. Most of its rules exist because the reviewer caught a problem the model had not looked for. Follow them, and run the design review yourself before the reviewer has to.

Project-specific choices (language, release flow, deploy commands) live in [local-setup.md](reference/local-setup.md). Read it first; when reusing this skill elsewhere, replace that file and keep the rest.

## The five roles, and where each one lives

A good reel needs five kinds of expertise. Wear each hat in turn; each has its own reference file.

| Role | Responsible for | Read |
|---|---|---|
| **Creative director** | the book's own visual concept: mood, palette, hero object, signature visual | [visual-language.md](reference/visual-language.md) → "The book's own visual concept" |
| **Storyteller** | choosing the beats, the arc, bridges between scenes, captions, hook and closing question | [storytelling.md](reference/storytelling.md) |
| **Art director** | illustration style (forms, line, colour, light, composition), type scale, safe areas, consistency, the list of past mistakes | [illustration.md](reference/illustration.md), [visual-language.md](reference/visual-language.md) |
| **Animation designer** | what moves, in what order, with what timing and easing, what the motion implies, camera moves | [motion.md](reference/motion.md) |
| **Production** | files, helpers, CSS classes, preview, duration check, shipping and live verification | [technical.md](reference/technical.md), [scripts/](scripts/) |

Read local-setup.md and all five role files before starting a new book. For a single-scene change, read at least illustration.md, visual-language.md and motion.md.

## Who decides what

The reel is made by the model and a human **reviewer** (usually the site owner). The model builds; the reviewer decides.

- The reviewer sees every reel **locally before anything is committed, pushed or deployed**. Never ship a new reel or a scene change without a clear go-ahead in chat.
- The reviewer often writes or picks the **opening hook** and the **closing question**. Offer two or three candidates, in a short on-screen line layout, and say honestly which you think is strongest and why. When the reviewer gives their own wording, use it.
- When the reviewer **asks a question** about a scene ("is that an ice cube?", "does that outline have to be there?"), answer it. Do not change the scene unless they ask for the change. When the question clearly implies a fix, propose the fix and ask.
- When the reviewer says a scene is bad, redraw it from a new concept rather than nudging the old one.
- Language for the conversation and for on-screen text: see [local-setup.md](reference/local-setup.md).

## Process for a new book

1. **Research.** Confirm the facts you will show (years, sizes, names, places, awards) from reliable sources, not memory. Decide the **spoiler line**: cover the setup and the first half's wonders. Never reveal the ending, the twist, or who is behind it. A question about it is fine ("Who pulls the strings?").
2. **Outline, then wait.** Send the reviewer the outline in the format at the end of [storytelling.md](reference/storytelling.md):
   - the **visual concept** (mood, palette, hero object, light/dark rhythm, signature visual)
   - the **spoiler line**
   - the **scene list** (about 12–14 scenes, one idea each, with what the *visual* shows, the caption, and the duration)
   - 2–3 **hook** and **closing-question** candidates
   - the **badge** and two **quote** options (one from the book, one well-known line by the author)
   
   Start drawing only after the reviewer replies. This step exists because redrawing finished scenes cost far more than agreeing on the outline.
3. **Build.** Draw the hero object helper first and check it alone at full size. Then add the book's palette constants, helpers and scene array before `/* ---------- engine ---------- */`, register it in `BOOKS`, add the `index.html` block, and add the key to the list in `CLAUDE.md` (see technical.md). Prefix every SVG `id` with the book's own short prefix.
4. **Check the timing.** Run `node .claude/skills/book-reel/scripts/duration.mjs` (all books) or pass the array name (`… duration.mjs RAMA`). Target 55–60 s total, hard limit < 60 s. Every element must land before its scene's `dur` ends.
5. **Look at every scene yourself** in the Browser pane (see "Previewing" in technical.md): 480×900 viewport, each scene frozen near its end, plus mid-scene for anything that moves. Run the design review below on each one. Fix and look again. Reset the viewport to desktop when done.
6. **Hand over for review.** Leave everything uncommitted. Tell the reviewer what each scene shows, what you fixed during your own review, and what still feels weak to you. Give the local preview URL (see local-setup.md).
7. **Iterate** on the reviewer's notes. After each change, look at the changed scenes again before reporting.
8. **Ship on the reviewer's go-ahead**, following the release flow and shipping steps in [local-setup.md](reference/local-setup.md). Always finish by checking the live files for a string unique to the change.

For an edit to an existing reel, skip steps 1–2 and 6's full tour: change, review the changed scenes (and every other place the same motif appears, see below), show the reviewer, ship on go-ahead.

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
