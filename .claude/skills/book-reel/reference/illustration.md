# Illustration style

How every object in a reel is drawn. visual-language.md says *what* a scene shows; this file says *how it is drawn*. The numbers come from the reels the reviewer approved (Neuromancer, Rendezvous with Rama, Earthsea), not from guesses.

## The style in one paragraph

**2D editorial illustration with a space-age infographic feel.** Geometric shapes and simplified forms, flat vector surfaces, matte colours, soft light from the top left, minimal shading, a quiet paper texture. Stylized, never photorealistic, never cartoonish. Think of a well-designed science-magazine spread from the 1960s–70s, redrawn cleanly: the retro-futurist influence lives in the **palette, typography and diagram language** (warm paper, amber, teal-grey, scopes, orbits, dimension lines), **not in object design**. No fins, chrome, bubble cockpits or ray-gun shapes: that is where it turns into Futurama.

## Forms

- Build every object from **geometric primitives**: rectangles with modest radii, circles, ellipses, simple paths. If a shape needs more than ~10 path points to read, simplify the idea instead.
- **Level of detail follows on-screen size.** Under ~40 px an object is a silhouette plus at most one accent (a ship = hull + panels + one band). Detail that disappears at small size turns into noise (a detailed ship shrank into a "missile").
- **People** are full-body pictograms (`fig()`): head, torso, arms, legs. Never faces, never detailed humans, never bust icons rotated at odd angles.
- **Bust or full body?** A bust (`person()`, head and shoulders) is a close-up: a portrait, an ID card, two people face to face across a table, the head someone is "inside". Anyone **standing, walking, jumping or part of a crowd in a space** (on a floor, a roof, a line, a map) is a `fig()`. A bust standing on a floor line reads as a chess pawn. Busts behind a table need a table with a closed front panel and their shoulders tucked behind the top; on an open table with legs they read as legless people standing on it.
- **Animal emblems:** give the animal its tell-tale parts (snout, ear, feet, tail shape) in flat fills. A rounded, shaded body with a straight tail read as a computer mouse; a pointed pentagon ear read as a little house; a red dot inside a round white ear read as an eye.
- **Victim in a thought image:** a different colour from the thinker, or it reads as the thinker harming himself.
- **One view per scene.** Side view, end-on view, top view or perspective: pick one and draw everything in that scene from it. (The Cylindrical Sea scene first mixed a side-view cylinder with a top-down island.)
- **Perspective** only when depth *is* the idea (the tunnel looking down the cylinder). Then everything scales with depth consistently, and depth rings or fading carry the eye to the vanishing point.

## Line

Three books' worth of scenes use the same four stroke tiers. Keep to them:

| Tier | Width | Used for |
|---|---|---|
| Hairline | 0.8–1 | grids, graticules, dashed orbit rings, depth rings, minor ticks |
| Detail | 1.4–1.6 | diagram lines, leader lines, small object outlines, rails |
| Main | 1.8–2.2 | hero object outline, primary ring or frame, main paths |
| Emphasis | 2.4–3 | routes and trails, the one line the scene is about |

- Width 4+ only for the strike line and very bold marks.
- **Outline or not:** hero objects and objects on a busy background get a dark outline (`#10171a` / `#2b2f33`, 1.6–2). Diagram elements (rings, axes, trails) are lines without fills. Background masses (walls, land, skylines) have **no outline**: a fill edge is enough.
- `stroke-linecap="round"` and `stroke-linejoin="round"` by default; square ends only on rulers and dimension ticks.
- Dashes: `2 4` for dotted orbits/rings, `3 6`–`4 5` for paths, `1 7` with a round cap for dotted routes.

## Colour

- Per book: one accent family (base / light / dark), e.g. Rama `RA #f2b552 · RAL #ffd88a · RAD #b8741a`.
- Shared neutrals: `var(--ink)`, `var(--ink-soft)` for text and diagram lines; the stage background (`var(--stage-bg)` light, `var(--dark)` dark).
- **Hero object neutrals** (Rama's teal-grey family, reuse for any metal or machine): `#6b8581` highlight · `#4f6663` light surface · `#3e4f4d` mid · `#26322f` dark · `#10171a` outline.
- **Recurring objects:** Earth `#3f7f8c` (flat disc, optional `#fff` 30 % highlight), Sun `#ffb347` with a 25 % halo, warm paper `#f0e6cc` / `#efe9dc` for maps and cards.
- Every colour must read on the stage it sits on. An accent that works on the light stage may need its light variant on the dark stage.

## Light, shading and texture

- **Light comes from the top left**, always: highlights on the top/left edge, darker toward the bottom/right.
- **Flat by default.** Diagrams, maps, labels, people and small icons are flat colour.
- **Minimal shading only on hero objects and large masses:** one vertical linear gradient (light top → dark bottom) plus one soft, low-opacity highlight strip. No specular glints, no bevels, no hard reflections. Matte, not glossy.
- **Shadows: almost none.** No drop shadows on objects. If something must sit on a surface, use a flat, low-opacity ellipse under it. (One legacy exception: Earthsea's shadow creature uses a glow filter.)
- **Soft light, not neon.** Glow (`.glow`, halos) is reserved for light sources and pings: a sun, a lit strip, a beacon. Neuromancer is the one book where neon is the world; even there, keep it to signs and lines.
- **Paper grain:** the stage background already has a fine printed-speckle texture (three layered dot patterns in `.reel .stage`). That is the grain. Do not add SVG noise filters per scene: `feTurbulence` is costly to animate on phones and fights with hairlines. Paper-coloured cards and maps inside a scene (`#f0e6cc`) carry the "printed" feel.
- **Dark scenes:** fewer elements, slightly heavier lines (detail tier → main tier) so they hold up, and light sources are the only glowing things.

## Composition

- **Strong scale contrast.** Show size by putting something small next to something huge: a pictogram person on a giant stair, a dimension line under the cylinder, a tiny ship beside the hero object.
- **One focal point per scene.** Everything else is supporting: smaller, lighter, or ink-soft.
- **Negative space** is part of the design. Aim for at least a third of the stage (outside the caption zone) empty.
- **Asymmetry for the visual, centred titles as the anchor.** Titles stay centred (mobile, readable). The illustration can and often should sit off-centre (Sun on the left, path sweeping in from the top right) to create direction and tension.
- **Leave room to move.** If something will travel, enter or grow, compose the empty space it will move into before drawing anything else.
- **Remove until it breaks.** If deleting an element does not hurt the meaning, delete it.

## Consistency within a reel

- The same character, ship or hero object looks identical in every scene: one helper, no per-scene recolours or outline variants.
- The palette, the stroke tiers and the shading model stay the same from the first scene to the last.
- One illustration technique for the whole reel: do not switch between flat icons, detailed drawings and textured paintings.
- The camera and motion language stays the same: if the reel uses slow camera drift, use it on similar scenes throughout, not once.
- After changing any of these on one scene, grep the book's array and update every other scene that shares it.

## Gold-standard scenes to look at before drawing

- **Rama, Spaceguard scope:** diagram language, line tiers, one accent, a bridge to the next scene.
- **Rama, Endeavour orbit diagram:** asymmetric layout, motion that explains itself, scale.
- **Rama, tunnel view:** perspective done consistently, light coming on as the beat.
- **Rama, 2130 + dimension lines:** hero object shading, scale through measurement.
- **Neuromancer, three-city route map:** paper card, dotted route, labels with halos.
