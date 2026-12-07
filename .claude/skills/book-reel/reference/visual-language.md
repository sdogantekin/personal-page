# Visual language

Across many reels and review rounds, this is the look that held up:

- **Diagram, not cartoon.** Thin lines, flat shapes, scopes, orbit rings, dimension lines, counters, maps, labelled pills. It feels like an information graphic, not a children's book.
- **One neutral + one accent per scene.** Ink / ink-soft for everything structural, one book accent for the thing that matters. A second accent needs a reason.
- **Lots of empty space.** One to three objects per scene. If it feels busy, remove things.
- **The visual carries the fact.** A counter for time pressure, a measure line for size, a scope for "watching the sky", a route map for travel. Not a generic silhouette with a pill on it.
- **Kinetic words as beats.** Big words that pop in, struck-through wrong expectations (`.strike`), a number that lands.
- **Consistent hero object.** The book's central object is drawn once as a helper and reused everywhere (e.g. `ramaSide()`), with no per-scene variants in other colours.

## The book's own visual concept

The house style above is shared; each book also needs its own concept, decided in the outline (step 2) before any drawing:

- **Mood in three words** (Rama: calm, vast, clinical · Neuromancer: neon, noisy, claustrophobic · Earthsea: sea, wind, old magic).
- **Palette:** one accent family for the book (base, light, dark: `RA/RAL/RAD`, `NEO.cy/cyl/mg`, `ES/ESD/ESL`), plus the shared ink colours. Check the accent reads on both the light stage and the dark stage.
- **Hero object or figure:** the one thing drawn as a reusable helper and shown the same way everywhere (Rama's cylinder, Earthsea's shadow, Tiger! Tiger!'s ship *Vorga*). Design it first and get it right; it appears in half the scenes.
- **Light/dark rhythm:** which scenes are dark and why (space, night, inside, threat). Roughly alternate; never more than three dark scenes in a row.
- **Signature visual:** the one diagram or image that is unique to this book and that a viewer will remember (Rama's tunnel view, Neuromancer's three-city route map, Red Rising's caste pyramid).
- **Diagram vocabulary that fits the world:** scopes and orbits for space, maps and routes for journeys, cross-sections for structures, timelines and counters for deadlines.

## Type scale and safe areas

Units are SVG user units on the 360 × 640 stage.

| Role | Size | Weight / spacing | Example |
|---|---|---|---|
| Hero word or number | 56–72 | 800, ls 4 | `2130`, `RAMA`, `WEEKS` |
| Scene title | 30–42 | 800, ls 2–3 | `SPACEGUARD`, `A SEA INSIDE` |
| Secondary title line | 22–28 | 800, ls 2 | `A WORLD INSIDE`, `ENTERS OUR` |
| Kicker / subtitle | 12–14 | 700, ls 3–4, ink-soft | `IN THE YEAR`, `THE CYLINDRICAL SEA` |
| Diagram label | 9–11 | 800, ls 2–3 | `EARTH`, `SUN`, `HUB`, `20 KM` |
| Pill | 13 (11 with `sm`) | from `pill()` | `50 KM`, `NEW OBJECT` |

- Uppercase titles at weight 800 take roughly `chars × size × 0.72 + chars × ls` units. Keep lines within **x 20–340**; split into two lines rather than shrinking below the table.
- **Top:** the progress bar sits at y ≈ 8–14 and the play/replay buttons at **x ≈ 277–349, y ≈ 25–58**. Start titles at y ≥ 100; nothing important on the right above y ≈ 70.
- **Bottom:** the caption box ends at y ≈ 611. A one-line caption starts at **y ≈ 568**, a two-line caption at **y ≈ 545**. Keep anything important above y ≈ 535. Backgrounds and texture may run underneath.
- Labels on top of lines or diagrams get a stage-coloured halo (`paint-order:stroke` with a 3–4 px stroke in the background colour) so they stay readable.

## Structure of a reel

- Scene 0: **hook**, a short question that makes a stranger want to know more. Dark stage works well.
- Scene 1: **cover card** (title, author, small hero motif). Keep stars and decorations off the text.
- Middle: setup and wonders, one idea per scene, alternating light and dark stages for rhythm. Vary `dur` with the weight of the idea (2.2 s for the cover, 4.2–5.2 s for a real beat).
- Second to last: an open question pointing at the mystery, not the answer.
- Last: **wrap card** with genre tag, title, author · year, and the **closing question**: thematic, not an answer, ideally in the reviewer's own wording.
- Total 55–60 s, never ≥ 60 s.

## Captions

- Two caption lines per scene at most (`caps: [{at:0,…},{at:~2.2,…}]`). Highlight the key words with `*…*`.
- Read each caption the way a stranger would. "He wins a place at the wizard school" sounded like a contest; "He sails to the wizard school on Roke" did not.
- Captions and on-screen words in English. Avoid book jargon unless the scene explains it.

## Things that went wrong before (do not repeat)

**Accidental meanings**
- Three light wedges converging on a centre looked like a **radiation hazard sign** (Rama interior). Keep three-fold radial layouts narrow and broken up by depth rings, or avoid them.
- Tiny person icons rotated on a ring read as **eyes**, then as **"!"**. Use the full-body pictogram (`fig()`, a shared helper: head, torso, arms, legs); it reads as a person at any angle.
- A ship moving towards a planet along a straight line read as **a collision course**. Show orbits and paths so the motion explains itself.
- A thought bubble about a murder showed only a **gun**; it must show the act and the victim (simple icons).
- A muzzle flash star read as decoration; the shot line has to start at the barrel tip.

**Cartoonish or amateur**
- The detailed retro `spaceship()` helper looks like **Futurama** in diagram-style reels. Use a flat silhouette (`rship()` in the Rama block: hull, two solar panels, one accent band). Never a rocket shape for a spaceship.
- Crab-like **robots with feelers**, speech waves coming out of a chip, a "?" painted on the hero object: all too cartoonish. Prefer cutting the scene over drawing a cute creature.
- A blue ball with green blobs as **Earth** looks like clip-art. Use a small flat teal disc with a label, inside a diagram.
- A **flat rectangle with ribs** as a cylinder looked like a cardboard tube. Give 3D objects a vertical gradient, a soft highlight and real elliptical end caps.
- Stacked blocks under a curve looked like a **slide**, not stairs. Stairs need even, visible treads and risers, a thin rail, and a tiny figure for scale.
- Rings of brown with ticks read as a **clock face**.
- A glowing outline around the hero object on dark stages was unnecessary once the object had its own highlight.

**Content**
- Introducing side characters the reel does not need (Molly in Neuromancer) dilutes it. Keep to the protagonist and the hook.
- Never reveal the twist or the ending (Neuromancer's AI behind Armitage, the orbital station). Point at it with a question instead.
- Details that only make sense with a name you don't explain ("they call it New York") are clutter.

**City and texture**
- Readable skylines need layered silhouettes (far / mid / near, different tower shapes), not uniform rectangles. Do not put words on buildings (HOTEL, BAR) or neon bands across them. When the reviewer prefers an earlier version, restore it exactly.
- Noise or static textures need small cells (≈10 px), or they look pixelated.

## Things that worked

- Spaceguard as a **tracking scope**: rings, ticks, a rotating sweep, objects locking in with corner brackets, and a "NEW OBJECT" that bridges to the next scene.
- Endeavour as an **orbit diagram**: Sun, Earth's orbit, the hero's curved path towards the Sun, the ship's transfer arc meeting it, "RENDEZVOUS" pill.
- Looking **down the length of a cylinder** (perspective tunnel with shrinking rings and buildings scaled by depth) to show "a world inside".
- A world map with an **Indiana-Jones-style dotted route** between named cities (Neuromancer).
- A **dimension line** with a pill ("50 KM") under the hero object.
- Struck-through expectations (Rama's discarded names), big kinetic numbers ("2130", "WEEKS").
