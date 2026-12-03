# Technical reference

## Where things go

- `reel.js`: one IIFE. Shared helpers at the top, then one block per book (a comment banner naming the book, palette constants, book helpers, `const BOOK = [ …scenes ]`), then `/* ---------- engine ---------- */`, then the `BOOKS` map at the very end.
- New book: insert its block **right before** `  /* ---------- engine ---------- */`, then add `'book-key': ARRAY` to `BOOKS`.
- `index.html`: insert the book block right before `  </section>\n\n  <section id="page-contact"` (the end of the Reading section). Template below.
- `CLAUDE.md`: add the key to the list of keys in the `reel.js` bullet.
- `style.css`: only if you truly need a new animation class. Scope it under `.reel` and prefix keyframes `rr-`.

Helpers are `const` arrow functions: they must be **defined above** the code that uses them (temporal dead zone). A later book may reuse an earlier book's helper (e.g. `nrnd`, `person`), never the other way round.

Edit `reel.js` with the Edit tool or a small Python script with `assert s.count(old) == 1` before each replace. Do not use `sed -i` (it failed silently once). Run `node --check reel.js` after every edit.

## Scene object

```js
{
  dur: 4.4,                 // seconds
  dark: true,               // optional: dark stage
  cap: 'One *caption* line.',                     // or:
  caps: [{ at: 0, text: 'First line,' }, { at: 2.2, text: 'second *line.*' }],
  svg: `…` ,                // string, or (() => { …; return `…`; })()
}
```

`*word*` highlights words in the caption (a phrase can span words: `*the lights come on,*`).

## Shared helpers (top of reel.js)

- `T(x, y, size, text, { f, w, ls, a, c, st })`: text. `f` fill, `w` weight, `ls` letter-spacing, `a` anchor (`start`/`end`), `c` class (usually `'a'`), `st` inline style (usually `'--d:.4s'`).
- `pill(x, y, 0, 0, fill, text, { d, pop, sm, tf })`: label pill, sized from its text, clamped inside the stage. `sm:1` (11 px) only when three pills share a row.
- `spaceship(x, y, s, { hull, accent, dark, glow, label })`: flat, blunt-nosed freighter (bridge, portholes, colour band at the stern, twin engines), ≈240 px wide at s = 1, nose to +x. Used by Status Civilization and Tiger! Tiger! (`vorga`). With `label` the name replaces the portholes. Keep it un-rocket-like: no fins, no pointed nose.
- `archive/`: retired designs kept for possible reuse, not loaded by the site (e.g. `retro-spaceship.js`, the old detailed "Futurama-style" ship). Copy from there; never load it from `reel.js`.
- Others defined in earlier book blocks and reusable after them: `person(x, y, s, fill)` (bust icon), `starPath`, `wiz`, `shade`, `vorga`, `pistol`, `nrnd(n)` (seeded random, from Neuromancer), `ramaSide`, `rship` (from Rama).
- `fig(s, colour)`: full-body pictogram, feet at (0,0), head towards −y, ≈30 px tall at s = 1. Shared helper (top of reel.js), so every book can use it. Place it with a wrapping `<g transform="translate(x y)">`; rotate that `<g>` to stand it on curved ground. See illustration.md for bust vs full body.
- `rship(x, y, s)`: flat diagram ship, nose to +x, ≈84 px wide at s = 1.

## Animation classes (style.css, all scoped under `.reel`, run when the scene is `.active`)

One element can carry only **one** animation class (they override each other). Nest `<g>`s to combine, e.g. `<g class="squad"><g class="a">…</g></g>`.

| Class | What it does | Knobs |
|---|---|---|
| `a` | fade + rise in | `--d` delay |
| `a pop box` | pop-scale in around own centre | `--d` |
| `draw` | stroke draws on; add `pathLength="100"` | `--len:100`, `--d`, `--t` |
| `grow` | scaleX from left | `--d`, `--t` |
| `bld` | scaleY from bottom (buildings, bars) | `--d` |
| `land` | scale-in from centre | `--d` |
| `strike` | red strike line grows | inline `animation-delay` |
| `halo` | expanding fading ring, loops | inline `animation-delay`; wrap in a delayed `.a` or it is visible early |
| `glow` | opacity pulse, loops | inline `animation-delay` |
| `spark` | flicker | `--d` |
| `squad` | translate by `--tx/--ty` | inline `animation-delay/-duration/-timing-function` |
| `sunpath` | follow `offset-path` | inline `offset-path:path('…')`, `--t`, `--d`; add `offset-rotate:auto` to face the motion |
| `orb2` | rotate loop | `--s` period; inline `transform-box:view-box;transform-origin:Xpx Ypx` to rotate about a point |
| `spin` | slow rotate about own centre | — |
| `fadeTo` | fade out | inline delay/duration |
| `drift`, `walk`, `rise`, `blink`, `shake`, `beam`, `scan`, `daynight`, `lightsout`, `swing`, `trailhead`, `recolor`, `tint`, `fill-level`, `miner`, `orb`, `climb`, `band` | older special-purpose motions; read style.css before reusing |

Patterns:
- **Dotted trail that draws on:** a masked dotted path. Put a `.draw` stroke in a `<mask>` and apply the mask to the dotted path (see Neuromancer's `nm-trail`).
- **Object travelling along a path:** `.sunpath` with the path in `offset-path`; it stops at the end (`fill: both`). Draw the object with its anchor at (0,0).
- **Lights coming on / reveal:** draw the dim version, then the lit version in a `.a` group with a delay on top.
- **Depth fade:** a `radialGradient` or `linearGradient` mask from opaque to transparent.
- Unique `id`s per book (`rm-…`, `nm-…`): defs live in one document.

## index.html block template

```html
    <div class="project-grid book">
      <div>
        <div class="project-heading">
          <h2>Book Title</h2>
          <span class="badge">Sci-fi</span>
        </div>
        <p>Author's YEAR novel: one-paragraph pitch, no spoilers, awards if any.</p>
        <blockquote class="book-quote">
          <p>“Quote.”</p>
          <cite>Author</cite>
        </blockquote>
      </div>

      <div class="reel" data-reel="book-key">
        <div class="stage" tabindex="0" aria-label="Book Title, animated introduction (silent, captioned)">
          <div class="progress"></div>
          <div class="reel-controls">
            <button type="button" class="reel-btn" data-reel-toggle data-ga="book_reel_toggle" aria-label="Pause">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-pause" d="M7 5v14M17 5v14"/><path class="i-play" d="M8 5l11 7-11 7z"/></svg>
            </button>
            <button type="button" class="reel-btn" data-reel-replay data-ga="book_reel_replay" aria-label="Replay">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5"/></svg>
            </button>
          </div>
        </div>
      </div>
    </div>
```

Badges in use: `Sci-fi` (all science fiction), `Fantasy`, `Cyberpunk` (Neuromancer). Use `Sci-fi`, never "Science Fiction".

## Previewing

1. `python3 -m http.server 8990` from the repo root (run in the background).
2. Browser pane: `resize_window` 480×900, then `navigate` to `http://localhost:8990/index.html?v=N#reading`. Bump `v` after every edit: the browser caches `reel.js`.
3. If an Edit swapped the pane to a file preview, navigating again opens a new tab: keep using that tab id.
4. Paste [scripts/preview.js](../scripts/preview.js) (with the book key) via `javascript_tool`. It defines `go(k)` and `snap(k, ms)`: `snap` seeks to scene k (it clicks twice, the first click is sometimes swallowed) and pauses after `ms`. Wait `ms + 1 s`, then screenshot (scale 0.5–0.6) or `zoom` into a region.
5. Freeze near the end (`dur − 0.3 s`) to check the final layout, mid-way for moving parts.
6. Resume the reel and `resize_window` preset `desktop` when finished.
