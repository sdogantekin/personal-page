# Motion design

Motion is part of the meaning, not decoration. Before animating a scene, say in one sentence what the movement tells the viewer ("the scope is watching", "the ship goes out to meet it", "the lights come on"). If you cannot, keep the element still.

## Principles

1. **One main motion per scene.** One thing moves with intent (a sweep, a path, a reveal). Everything else just enters and settles. Two competing motions split attention.
2. **Enter in reading order.** Kicker → title → main visual → details → the payoff element. Top to bottom, left to right, unless the story needs another order.
3. **Stagger, don't dump.** Related items enter 0.15–0.3 s apart (`--d` steps). A group of six items should take about 1–1.5 s in total, not 0 s and not 4 s.
4. **Sync with the caption.** The visual payoff of a line lands within about 0.3 s of that caption line appearing (`caps[i].at`). If the second caption says "lights come on", the lights come on then.
5. **Hold the final frame.** Everything important has landed by `dur − 0.8 s`, so the viewer sees the finished picture before the cut.
6. **Motion must not lie.** Check what the movement implies: an object moving straight at a planet means "collision"; a ship ending on top of another means "crash". Paths, orbits and offsets should make the intended meaning obvious.
7. **Physical motion gets physical easing.** Objects in space coast (`linear`); ships launching and arriving speed up and slow down (`ease-in-out`); things that appear pop slightly (`a pop box`); things that grow (`bld`, `grow`) ease out.
8. **Loops are quiet.** Infinite loops (`halo`, `glow`, `orb2`, `walk`) are for ambience: low contrast, slow, never the main motion unless the loop *is* the idea (a radar sweep).
9. **Restraint in dark scenes.** Dark stages amplify motion and glow; use fewer moving parts there.
10. **Reduced motion.** The engine starts paused for reduced-motion users; every scene's final frame must make sense as a still image.

## Motion vocabulary

The moves that fit the style, from most to least used. All are slow and smooth; nothing snaps or bounces except a small pop on entry.

- **Objects entering and leaving the frame.** A hero object slides in from off-stage (Rama in the hook), a ship launches out of view. Start or end fully outside 0–360 so it does not pop in at the edge.
- **Orbits and rotation.** Planets on rings, a radar sweep, a slowly turning object (`orb2`, `spin`). Keep the period long (2.4 s for a sweep, ≥ 10 s for a planet).
- **Travel along a path.** Ships and objects follow curves (`sunpath`), with a trail that draws in step (`draw`, same `--d/--t`).
- **Subtle floating.** A gentle drift of a few pixels (`drift`, `walk`) on objects in space or water. Never on text, never on the focal object while it is the subject of a caption beat.
- **Shape transitions.** One shape becoming another (a dot becoming a cylinder, a name becoming another name): crossfade with a small scale change, or strike-and-replace. **Do not animate the SVG path `d` attribute in CSS**: Safari (most iPhone viewers) does not support it.
- **Camera moves: slow zoom and pan.** Not built yet (see below). Use them for scenes about scale or arrival, not everywhere.
- **Parallax.** Two or three depth layers moving at different speeds (stars far / planet mid / ship near; far towers / near towers). Not built yet (see below). Best on dark establishing shots.

### Camera and parallax (build on first use)

The engine has no camera yet. When a scene needs one:

- Wrap the **illustration layer only** in `<g class="cam" style="--z:1.06;--px:0px;--py:-10px">`. Titles, kickers and labels that must stay readable sit outside it. Add to `style.css` a `.reel .cam { transform-box: view-box; transform-origin: 180px 320px; }` and an `.active .cam` animation from `none` to `translate(var(--px), var(--py)) scale(var(--z))` over the whole `dur`, `ease-in-out`.
- Keep it subtle: zoom 1.03–1.08, pan ≤ 20 units. Check that nothing important leaves the safe area at the end of the move.
- **Parallax:** give each depth layer its own `squad`-style translate with smaller `--tx` for far layers (for example 4 / 10 / 22 units over the scene).
- Test on the 480×900 preview at the start, middle and end of the scene, then add the new classes to the table in technical.md.
- Use camera moves consistently within a reel: if the establishing shots drift, all establishing shots drift.

## Timing guide

| Beat | Typical timing |
|---|---|
| Kicker / title enter | 0.1–0.4 s |
| Main visual enters | 0.3–0.8 s |
| Main motion (path, draw, sweep) | starts 0.5–1.0 s, lasts 1.5–3 s |
| Second caption line | ≈ 2.0–2.4 s |
| Payoff element (pill, label, reveal) | 2.4–3.2 s |
| Everything settled | ≤ dur − 0.8 s |
| Scene length | 2.2 s (cover) · 4.2–4.8 s (normal) · up to 5.2 s (complex diagram) |

## Choosing the animation class

| Intent | Use |
|---|---|
| Appear | `a` (fade up) or `a pop box` (emphasis) |
| A line or route being traced | `draw` with `pathLength="100"`; masked dotted trail for routes |
| Travel along a path | `sunpath` (+ `offset-rotate:auto` to face the direction) |
| Straight move | `squad` with `--tx/--ty` |
| Growth, building, filling | `bld` (vertical), `grow` (horizontal) |
| Scanning, watching | `orb2` sweep with a view-box transform-origin |
| Attention ping | `halo` inside a delayed `.a` group |
| Correction of an expectation | `strike` over the wrong word, then the right word pops |
| Lights on / reveal | dim layer, then the lit layer in a delayed `.a` group |

Check technical.md for each class's knobs, and remember: one animation class per element, nest `<g>`s to combine.
