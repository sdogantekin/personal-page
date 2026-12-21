/* Animated, silent, captioned book introductions (Reading page). */
(() => {
  'use strict';

  // The usual Red Rising society pyramid: 1 Gold / 3 / 5 triangles, then Gray, then Brown-Obsidian-Pink, then Red.
  const CASTES = ['#e2b24a', '#bfc4cc', '#f4f1ea', '#b8693a', '#4a78c2', '#e8d34a', '#4f9a5b', '#8e5bb5', '#e48a3a', '#8d8d8d', '#7a5a3f', '#2a2a32', '#e79ab5', '#c4382f'];
  const PS = 70, PH = PS * 0.866, PY0 = 140, PCX = 180, PTR = 42;
  const phw = (y) => 1.5 * PS + (y - (PY0 + 3 * PH)) * (PS / 2 / PH);
  const f1 = (n) => n.toFixed(1);

  // Sigils redrawn (simplified) from the reference pyramid. Units are roughly ±12 around the origin.
  const arrow = (x1, y1, x2, y2) => {
    const a = Math.atan2(y2 - y1, x2 - x1), h = 3.4, w = 0.62;
    const p = (t) => `${(x2 - Math.cos(a + t) * h).toFixed(2)} ${(y2 - Math.sin(a + t) * h).toFixed(2)}`;
    return `<path d="M${x1} ${y1} L${x2} ${y2} M${p(w)} L${x2} ${y2} L${p(-w)}"/>`;
  };
  const GLYPHS = [
    // 0 Gold: dark disc with a triangle, wings and a stem
    `<circle r="8.2" fill="#3a1410" stroke="none"/><path d="M0 -5.6 L5.6 3.6 H-5.6 Z" stroke="#e8c15e"/><circle r="8.2" stroke="#e8c15e" stroke-width="1" opacity=".0"/><path d="M-13 3.5 H-9 M-13 6.2 H-8 M13 3.5 H9 M13 6.2 H8 M-10 9 H10 M0 9 V13.5 M-4.5 13.5 H4.5"/><path d="M-9.5 5 A10 10 0 0 0 9.5 5"/>`,
    // 1 Silver: three arrows over a chevron
    `${arrow(0, 3, 0, -11)}${arrow(0, 3, -9, -6.5)}${arrow(0, 3, 9, -6.5)}<path d="M-8 0 L0 9 L8 0"/><path d="M-4.5 2 L0 7 L4.5 2"/>`,
    // 2 White: arrow through a tall loop
    `${arrow(0, 4, 0, -12.5)}<ellipse cx="0" cy="-1.5" rx="5" ry="8"/><circle cy="9" r="2.6"/><path d="M0 11.6 V13"/><path d="M-3.4 6.4 Q0 8 3.4 6.4"/>`,
    // 3 Copper: a cut X with brackets
    `<path d="M-11 -11 L11 11 M11 -11 L-11 11"/><path d="M0 0 L-4.6 -4.6 A6.5 6.5 0 0 1 4.6 -4.6 Z M0 0 L-4.6 4.6 A6.5 6.5 0 0 0 4.6 4.6 Z" fill="currentColor" stroke="none"/><path d="M-9.5 -3.6 Q-11.6 0 -9.5 3.6 M9.5 -3.6 Q11.6 0 9.5 3.6"/>`,
    // 4 Blue: trident
    `${arrow(-7, 3, -7, -10)}${arrow(0, 3, 0, -10)}${arrow(7, 3, 7, -10)}<path d="M-7 3 H7 M0 3 V12 M-4 7.5 H4 M-6.5 11 H6.5"/>`,
    // 5 Yellow: nested triangle, solid
    `<path d="M-12 -9 H12 L0 12 Z"/><path d="M-6.5 -5 H6.5 L0 7 Z" fill="currentColor"/>`,
    // 6 Green: circle with a stem and arcs
    `<circle cy="4.5" r="7.4"/><path d="M-10.8 3 A11 11 0 0 0 -5.2 13.2 M10.8 3 A11 11 0 0 1 5.2 13.2 M0 -2.9 V-11.5 M-3.4 -12 H3.4 M-3.4 -8.6 H3.4"/>`,
    // 7 Violet: hub with three arrows
    `<circle r="3.2"/>${arrow(-2.4, -2, -10, -8.5)}${arrow(2.4, -2, 10, -8.5)}${arrow(0, 3.2, 0, 12)}`,
    // 8 Orange: cog
    `<circle r="7.4"/><path stroke-width="2.4" d="${Array.from({ length: 16 }, (_, k) => { const a = k * Math.PI / 8; return `M${(7.4 * Math.cos(a)).toFixed(2)} ${(7.4 * Math.sin(a)).toFixed(2)} L${(10 * Math.cos(a)).toFixed(2)} ${(10 * Math.sin(a)).toFixed(2)}`; }).join(' ')}"/>`,
    // 9 Gray: cup over a ring
    `<circle cy="6" r="6.2"/><path d="M-10 -11 A10 10 0 0 0 10 -11 M0 -2.5 V0 M-2.8 -1.2 H2.8 M-9.2 4 A9.8 9.8 0 0 0 -6 11.4 M9.2 4 A9.8 9.8 0 0 1 6 11.4"/>`,
    // 10 Brown: circle with cross
    `<circle r="11"/><path d="M-8.4 -6.4 L6.4 8.4 M-6.4 -8.4 L8.4 6.4 M8.4 -6.4 L-6.4 8.4 M6.4 -8.4 L-8.4 6.4"/>`,
    // 11 Obsidian: crescent
    `<path d="M-12.19 -4.5 A13 13 0 1 0 12.19 -4.5 A12.2 12.2 0 0 1 -12.19 -4.5 Z" fill="currentColor" stroke="none"/>`,
    // 12 Pink: open triangle with a dot
    `<path d="M-3 8.5 H-11.5 L0 -10 L11.5 8.5 H3"/><circle cy="8.5" r="1.5" fill="currentColor" stroke="none"/>`,
    // 13 Red: ringed bulb with a downward arrow
    `<circle r="6.4"/><path d="M-2.8 -10.5 H2.8 M0 -9 V-6.4"/>${arrow(0, 6.4, 0, 13)}`,
  ];

  // returns [{pts, cx, cy}] for the 14 castes in rank order
  function pyramidCells() {
    const cells = [];
    const tri = (up, xc, yt, yb) => {
      const pts = up ? [[xc, yt], [xc + PS / 2, yb], [xc - PS / 2, yb]] : [[xc - PS / 2, yt], [xc + PS / 2, yt], [xc, yb]];
      const cy = up ? yt + (2 / 3) * (yb - yt) : yt + (1 / 3) * (yb - yt);
      return { pts, cx: xc, cy };
    };
    for (let r = 1; r <= 3; r++) {
      const yt = PY0 + (r - 1) * PH, yb = PY0 + r * PH;
      for (let k = 0; k < 2 * r - 1; k++) {
        const up = k % 2 === 0;
        const xc = PCX - (r - 1) * PS / 2 + k * PS / 2;
        cells.push(tri(up, xc, yt, yb));
      }
    }
    const y4 = PY0 + 3 * PH, y5 = y4 + PTR, y6 = y5 + PTR, y7 = y6 + PTR;
    const trap = (ya, yb, xa, xb) => ({ pts: [[xa(ya), ya], [xb(ya), ya], [xb(yb), yb], [xa(yb), yb]], cx: (xa((ya + yb) / 2) + xb((ya + yb) / 2)) / 2, cy: (ya + yb) / 2 });
    cells.push(trap(y4, y5, (y) => PCX - phw(y), (y) => PCX + phw(y)));
    cells.push(trap(y5, y6, (y) => PCX - phw(y), (y) => PCX - 0.36 * phw(y)));
    cells.push(trap(y5, y6, (y) => PCX - 0.36 * phw(y), (y) => PCX + 0.36 * phw(y)));
    cells.push(trap(y5, y6, (y) => PCX + 0.36 * phw(y), (y) => PCX + phw(y)));
    cells.push(trap(y6, y7, (y) => PCX - phw(y), (y) => PCX + phw(y)));
    return cells;
  }
  const CELLS = pyramidCells();
  const GOLD_Y = CELLS[0].cy;
  const RED_Y = CELLS[13].cy;
  const PY_BOTTOM = PY0 + 3 * PH + 3 * PTR;

  function pyramid({ build = false, dim = [], extra = '' } = {}) {
    let out = `<g class="${build ? '' : 'static'}">`;
    CELLS.forEach((c, i) => {
      const d = build ? ` style="--d:${(i === 0 ? 1.4 : 0.15 + (13 - i) * 0.09).toFixed(2)}s"` : '';
      const pts = c.pts.map((p) => `${f1(p[0])},${f1(p[1])}`).join(' ');
      const ink = i === 11 ? '#fff' : '#26100d';
      const gs = i === 0 ? 1.45 : i <= 8 ? 1.12 : i === 12 ? 1.55 : 1.3;
      out += `<g class="band${dim.includes(i) ? ' dim' : ''}"${d}><polygon points="${pts}" fill="${CASTES[i]}" stroke="var(--stage-bg)" stroke-width="4" stroke-linejoin="round"/><g transform="translate(${f1(c.cx)} ${f1(c.cy)}) scale(${gs})" fill="none" stroke="${ink}" color="${ink}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" opacity=".92">${GLYPHS[i]}</g></g>`;
    });
    return out + extra + '</g>';
  }
  const allBut = (keep) => [...Array(14).keys()].filter((i) => !keep.includes(i));

  const T = (x, y, s, txt, o = {}) =>
    `<text x="${x}" y="${y}" font-size="${s}" font-weight="${o.w || 600}" text-anchor="${o.a || 'middle'}" fill="${o.f || 'var(--ink)'}" letter-spacing="${o.ls || 0}" class="${o.c || ''}" style="${o.st || ''}">${txt}</text>`;
  // Label pill. Size is derived from the text (min 13 px font so it stays legible on phones); the w/h/fs args
  // are kept for call-site compatibility but only fs>13 is honoured. Pills are clamped inside the 360 px stage.
  const PILL_FS = 13, PILL_H = 30;
  const pill = (x, y, w, h, fill, txt, o = {}) => {
    const fs = o.sm ? 11 : Math.max(o.fs || 0, PILL_FS), hh = Math.max(h, PILL_H);
    const ww = Math.round(String(txt).length * fs * 0.77 + 26);
    const cx = Math.min(350 - ww / 2, Math.max(10 + ww / 2, x));
    return `<g class="a ${o.pop ? 'pop box' : ''}" style="--d:${o.d || 0}s"><rect x="${cx - ww / 2}" y="${y - hh / 2}" width="${ww}" height="${hh}" rx="${hh / 2}" fill="${fill}"/>${T(cx, y + fs * 0.35, fs, txt, { f: o.tf || '#fff', w: 700, ls: 1.2 })}</g>`;
  };

  // Flat, diagram-style spaceship (the detailed retro version is archived in .claude/skills/book-reel/archive/).
  // A blunt-nosed freighter, not a rocket: no fins, no pointed nose; portholes, a bridge and a colour band at the stern say "ship".
  // Nose points right; origin is the middle of the hull; ~240 px wide at s = 1. Same options as before.
  const spaceship = (x, y, s, o = {}) => {
    const hull = o.hull || '#e8e1d0', acc = o.accent || '#7b5cf0', dk = o.dark || '#2b393c', glow = o.glow || '#ffb347';
    const L = `stroke="${dk}" stroke-width="2.2" stroke-linejoin="round"`;
    const body = 'M-100 -18 H70 L102 -2 V8 L90 20 H-100Z';
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <g class="glow">${[-8, 10].map((ey) => `<path d="M-116 ${ey - 4} L-132 ${ey} L-116 ${ey + 4}Z" fill="${glow}"/>`).join('')}</g>
      ${[-15, 3].map((ey) => `<rect x="-118" y="${ey}" width="20" height="14" rx="3" fill="${dk}" ${L}/>`).join('')}
      <path d="M-44 -18 L-32 -34 H34 L48 -18Z" fill="${hull}" ${L}/><rect x="-22" y="-29" width="44" height="5" rx="2.5" fill="${dk}"/>
      <path d="${body}" fill="${hull}"/>
      <rect x="-100" y="-18" width="16" height="38" fill="${acc}"/>
      <path d="${body}" fill="none" ${L}/>
      <path d="M74 -12 L94 -2 H74Z" fill="${dk}"/>
      ${o.label ? `<text x="-14" y="-3" font-size="12" font-weight="800" text-anchor="middle" letter-spacing="1.6" fill="${dk}">${o.label}</text>` : [-66, -46, -26, -6, 14, 34, 54].map((px) => `<circle cx="${px}" cy="-6" r="3.4" fill="${dk}"/>`).join('')}
    </g>`;
  };
  // full-body pictogram, feet at (0,0), head pointing to -y; ~30 px tall at s = 1.
  // Use it for people standing or moving in a space; keep person() busts for close-ups (portraits, ID cards, faces).
  const fig = (s, c = '#fff') => `<g transform="scale(${s})" fill="${c}" stroke="${c}" stroke-linecap="round"><path d="M-2.2 -1 V-10 M2.2 -1 V-10" stroke-width="3" fill="none"/><path d="M-4.6 -19 L-6 -10 M4.6 -19 L6 -10" stroke-width="2.2" fill="none"/><rect x="-4" y="-21" width="8" height="12" rx="2.5" stroke="none"/><circle cy="-25.5" r="3.9" stroke="none"/></g>`;

  /* ---- scene helpers ---- */
  const MARS = 'oklch(84% .07 45)';

  // wobbly contour lines for the "proving ground" map
  function contours() {
    let out = '';
    for (let i = 0; i < 7; i++) {
      const R = 128 - i * 17;
      let d = '';
      for (let k = 0; k <= 48; k++) {
        const a = (k / 48) * Math.PI * 2;
        const r = R * (1 + 0.08 * Math.sin(3 * a + i) + 0.05 * Math.sin(5 * a + i * 2));
        d += `${k ? 'L' : 'M'}${(180 + Math.cos(a) * r).toFixed(1)} ${(285 + Math.sin(a) * r * 1.2).toFixed(1)}`;
      }
      out += `<path class="a" style="--d:${i * .08}s" d="${d}Z" fill="none" stroke="oklch(66% .05 200 / ${0.55 - i * 0.04})" stroke-width="1.4"/>`;
    }
    return out;
  }

  function squads() {
    const cfg = [[84, 160, 70, 100], [276, 160, -70, 100], [84, 410, 70, -100], [276, 410, -70, -100]];
    return cfg.map(([x, y, tx, ty], s) => {
      let dots = '';
      for (let k = 0; k < 5; k++) {
        const dx = (k % 3) * 11 - 11, dy = Math.floor(k / 3) * 12 - 6;
        const hero = s === 0 && k === 0;
        const fate = (s * 5 + k) % 4 === 1 ? ' blink' : '';
        dots += `<circle class="${fate.trim()}" style="--d:${2.2 + ((s + k) % 3) * .35}s" cx="${x + dx}" cy="${y + dy}" r="${hero ? 5.5 : 4.5}" fill="${hero ? 'var(--red)' : '#e2b24a'}" ${hero ? 'stroke="#fff" stroke-width="2"' : ''}/>`;
      }
      return `<g class="squad" style="--tx:${tx}px;--ty:${ty}px">${dots}</g>`;
    }).join('');
  }

  const RED_RISING = [
    // 0 — hook: a question the whole reel answers
    {
      dur: 3.6, dark: true, caps: [{ at: 0, text: 'Would you *become your enemy*' }, { at: 1.8, text: 'to *destroy them?*' }],
      svg: `
        ${[[50, 150], [300, 120], [320, 340], [60, 450], [250, 470], [180, 90]].map(([x, y], i) => `<circle class="a glow" style="--d:${i * .2}s" cx="${x}" cy="${y}" r="2" fill="#fff"/>`).join('')}
        ${T(180, 200, 34, 'WOULD YOU', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        ${T(180, 246, 34, 'BECOME YOUR', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.5s' })}
        ${T(180, 292, 34, 'ENEMY', { f: 'var(--gold)', w: 800, ls: 2, c: 'a', st: '--d:.8s' })}
        <g class="a pop box" style="--d:1.9s">${T(180, 384, 30, 'TO DESTROY THEM?', { f: 'var(--red)', w: 800, ls: 1 })}</g>`,
    },
    // 1 — title card
    {
      dur: 2.2, cap: 'Pierce Brown’s *Red Rising.*',
      svg: `
        <g class="a pop box" style="--d:.2s">
          <rect x="102" y="150" width="156" height="226" rx="7" fill="#fff" stroke="var(--border)" stroke-width="1.5"/>
          <rect x="113" y="161" width="134" height="204" rx="3" fill="#8e2a22"/>
          <circle cx="180" cy="222" r="30" fill="none" stroke="var(--gold)" stroke-width="2.8"/>
          <circle cx="180" cy="222" r="15" fill="var(--gold)"/>
          ${T(180, 296, 24, 'RED', { f: '#fff', w: 800, ls: 5 })}
          ${T(180, 322, 24, 'RISING', { f: '#fff', w: 800, ls: 5 })}
          ${T(180, 348, 9, 'PIERCE BROWN', { f: 'oklch(90% .02 75)', ls: 3 })}
        </g>`,
    },
    // 1 — humanity has spread across the solar system
    {
      dur: 5, caps: [{ at: 0, text: 'Humanity has spread across' }, { at: 2.1, text: 'the *solar system.*' }],
      svg: (() => {
        const C = [180, 262];
        const at = (r, deg) => [C[0] + r * Math.cos(deg * Math.PI / 180), C[1] - r * Math.sin(deg * Math.PI / 180)];
        const orbits = [24, 40, 56, 72, 112, 134, 152, 168];
        const planets = [[24, 200, 2.6, '#8f8a86'], [40, 40, 4.4, '#cdb98a'], [56, 335, 5.6, '#4f86b8'], [72, 215, 4.8, '#b8573a'], [112, 70, 8, '#c9a27a'], [134, 250, 7, '#d8c08a'], [152, 130, 5, '#8cc5c9'], [168, 300, 5, '#4a68c2']];
        let out = `<circle class="a" cx="${C[0]}" cy="${C[1]}" r="8" fill="#3a3430" style="--d:.1s"/><circle class="a" cx="${C[0]}" cy="${C[1]}" r="12" fill="none" stroke="var(--accent)" stroke-width="1.2" style="--d:.15s"/>`;
        orbits.forEach((r, i) => {
          const len = Math.round(2 * Math.PI * r);
          out += `<circle class="draw" style="--len:${len};--d:${.1 + i * .08}s;--t:1.2s" cx="${C[0]}" cy="${C[1]}" r="${r}" fill="none" stroke="oklch(45% .01 75 / .55)" stroke-width="1"/>`;
        });
        // asteroid belt
        for (let k = 0; k < 46; k++) {
          const [x, y] = at(92 + (k * 7 % 9) - 4, k * 360 / 46 + (k % 3) * 3);
          out += `<circle class="a" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.8 + (k % 3) * 0.4).toFixed(1)}" fill="#8f8a86" style="--d:${.5 + (k % 10) * .04}s"/>`;
        }
        planets.forEach(([r, deg, pr, col], i) => {
          const [x, y] = at(r, deg);
          out += `<circle class="a pop box" style="--d:${.6 + i * .1}s" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${pr}" fill="${col}"/>`;
        });
        // Moons that host settlements: dashed orbit + grey moon, with the pin sitting on the moon.
        // [planet orbit radius, planet angle, moon orbit radius, moon angle]
        const MOONS = [[56, 335, 15.6, 45], [112, 70, 14, 200], [112, 70, 20, 30], [134, 250, 13, 300], [152, 130, 10.5, 45], [168, 300, 10.5, 320]];
        const pins = [];
        MOONS.forEach(([r, deg, mr, ma], i) => {
          const [px, py] = at(r, deg);
          const [mx2, my2] = [px + mr * Math.cos(ma * Math.PI / 180), py - mr * Math.sin(ma * Math.PI / 180)];
          out += `<circle class="a" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${mr}" fill="none" stroke="var(--ink-soft)" stroke-dasharray="1.5 2.5" style="--d:${.9 + i * .05}s"/><circle class="a pop box" style="--d:${1 + i * .05}s" cx="${mx2.toFixed(1)}" cy="${my2.toFixed(1)}" r="4.4" fill="#b9b4ae"/>`;
          pins.push([mx2, my2]);
        });
        // settlements directly on planets / belt (Mercury is left out: sources disagree)
        pins.push(at(40, 40), at(56, 335), at(72, 215), at(92, 160));   // Venus, Earth, Mars, Ceres
        pins.forEach(([x, y], i) => {
          out += `<g class="a" style="--d:${2.2 + i * .24}s"><circle class="halo" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" fill="var(--accent)"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" fill="var(--accent)" stroke="#fff" stroke-width="1.4"/></g>`;
        });
        const [ex, ey] = at(56, 335), [mx, my] = at(72, 215);
        out += T(ex, ey + 26, 8.5, 'EARTH', { a: 'middle', f: 'var(--ink)', ls: 1.6, c: 'a', st: '--d:1.2s', w: 700 });
        out += `<g class="a pop box" style="--d:1.5s"><rect x="${mx - 46}" y="${my + 6}" width="40" height="17" rx="8.5" fill="var(--accent)"/>${T(mx - 26, my + 17.6, 8.5, 'MARS', { f: '#fff', ls: 1.6, w: 700 })}</g>`;
        out += `<g class="a" style="--d:3.4s"><circle cx="82" cy="508" r="4" fill="var(--accent)" stroke="#fff" stroke-width="1.4"/>${T(94, 511.5, 9, 'HUMAN SETTLEMENTS', { a: 'start', f: 'var(--ink)', ls: 1.8, w: 700 })}</g>`;
        return out;
      })(),
    },
    // 1 — deep beneath Mars (shaft stays near the surface, far from the core)
    {
      dur: 3.6, cap: 'Deep beneath the surface of *Mars,*',
      svg: `
        ${T(180, 112, 12, 'MARS · CROSS-SECTION', { f: 'var(--ink-soft)', w: 700, ls: 3, c: 'a', st: '--d:.1s' })}
        <g class="a" style="--d:.15s">
          <path d="M0 214 Q180 184 360 214 V470 H0 Z" fill="${MARS}"/>
          <path d="M0 290 Q180 266 360 290 V470 H0 Z" fill="#000" opacity=".07"/>
          <path d="M0 360 Q180 340 360 360 V470 H0 Z" fill="#000" opacity=".08"/>
          <path d="M0 214 Q180 184 360 214" fill="none" stroke="var(--ink)" stroke-width="2"/>
        </g>
        ${T(28, 186, 12, 'SURFACE', { f: 'var(--ink-soft)', w: 800, ls: 2, a: 'start', c: 'a', st: '--d:.3s' })}
        <path class="draw" pathLength="100" style="--len:100;--d:.5s;--t:.8s" d="M180 199 V396" stroke="var(--accent)" stroke-width="4" fill="none" stroke-linecap="round"/>
        <rect class="land" style="--d:1.2s" x="64" y="380" width="232" height="30" rx="5" fill="oklch(30% .03 30)"/>
        ${[96, 136, 224, 264].map((x, i) => `<g class="a" style="--d:${(1.5 + i * .12).toFixed(2)}s"><g transform="translate(${x} 406)">${fig(.75, 'var(--accent)')}</g></g>`).join('')}
        <path class="draw" pathLength="100" style="--len:100;--d:2.0s;--t:.3s" d="M282 380 V358" stroke="var(--ink)" stroke-width="1.4" fill="none"/>
        ${pill(282, 344, 0, 0, 'var(--accent)', 'REDS', { d: 2.2, pop: 1 })}`,
    },
    // 2 — helium-3 mining
    {
      dur: 4.6, cap: 'the Reds mine *helium-3,*',
      svg: `
        <g class="a pop box" style="--d:0.2s">${T(180, 106, 30, 'HELIUM-3', { f: 'var(--ink)', w: 800, ls: 3 })}</g>
        <g transform="translate(180 204) scale(1.2)">
          ${[28, -28].map((ang, i) => `
            <g transform="rotate(${ang})"><g transform="scale(1 .38)">
              <circle class="a" style="--d:${.4 + i * .2}s" r="74" fill="none" stroke="var(--ink-soft)" stroke-width="1.4" vector-effect="non-scaling-stroke"/>
              <g class="orb2" style="--s:${3.4 + i * .8}s"><ellipse cx="74" rx="5.5" ry="14.5" fill="oklch(66% .13 205)" stroke="#fff" stroke-width="1.5" vector-effect="non-scaling-stroke"/></g>
            </g></g>`).join('')}
          <g class="a pop box" style="--d:.7s">
            <circle cx="-7" cy="-5" r="9.5" fill="var(--accent)" stroke="#fff" stroke-width="1.5"/>
            <circle cx="7" cy="-5" r="9.5" fill="var(--accent)" stroke="#fff" stroke-width="1.5"/>
            <circle cx="0" cy="8" r="9.5" fill="oklch(50% .01 75)" stroke="#fff" stroke-width="1.5"/>
          </g>
        </g>
        ${T(180, 304, 18, '³He', { w: 800, f: 'var(--ink)', c: 'a', st: '--d:1s' })}
        <rect class="a" x="28" y="336" width="304" height="100" rx="18" fill="oklch(80% .06 45 / .65)" stroke="var(--ink)" stroke-width="1.6" style="--d:1.1s"/>
        <rect class="a" x="44" y="364" width="236" height="44" rx="22" fill="oklch(96% .01 75)" stroke="var(--ink-soft)" style="--d:1.25s"/>
        ${[[56, 386, 7], [67, 375, 5], [67, 397, 5]].map(([x, y, r], i) => `<path class="a glow" style="--d:${1.5 + i * .1}s" d="M${x} ${y - r} L${x + r * .8} ${y} L${x} ${y + r} L${x - r * .8} ${y} Z" fill="oklch(82% .1 195)" stroke="oklch(55% .09 200)"/>`).join('')}
        ${[0, .75, 1.5, 2.25].map((d) => `<circle class="orb" style="--d:${d + 2.1}s;--dx:176px" cx="86" cy="386" r="4.5" fill="oklch(82% .1 195)" stroke="oklch(55% .09 200)"/>`).join('')}
        <g class="a" style="--d:1.7s">
          <rect x="270" y="352" width="42" height="68" rx="9" fill="oklch(98% .005 75)" stroke="var(--ink)" stroke-width="2"/>
          <rect class="fill-level" style="animation-delay:2.6s" x="274" y="356" width="34" height="60" rx="6" fill="oklch(82% .1 195)"/>
        </g>
        ${T(70, 462, 9.5, 'ORE', { f: 'var(--ink-soft)', ls: 2.5, c: 'a', st: '--d:1.9s', w: 700 })}
        ${T(291, 462, 9.5, 'FUEL', { f: 'var(--ink-soft)', ls: 2.5, c: 'a', st: '--d:1.9s', w: 700 })}`,
    },
    // 3 — terraforming: a scan line passes over Mars; it stays red, but crater lakes and broad green belts cover about half of it, red highlands stay between them, small white ice caps ringed by a band of sea form at both poles as the scan passes (no concentric rings: they read as eyes), and a thin atmosphere appears
    {
      dur: 4.2, caps: [{ at: 0, text: 'They’re told it will make' }, { at: 2, text: 'Mars *livable for humans.*' }],
      svg: `
        <defs>
          <clipPath id="pc"><circle cx="180" cy="254" r="96"/></clipPath>
          <clipPath id="rv"><rect class="grow" x="84" y="150" width="192" height="210" style="--t:2.6s;--d:.9s"/></clipPath>
        </defs>
        <g class="fadeTo" style="animation-delay:2.9s;animation-duration:.8s"><circle class="a" cx="180" cy="254" r="116" fill="none" stroke="var(--ink-soft)" stroke-dasharray="2 5" opacity=".7" style="--d:.2s"/></g>
        <g class="a" style="--d:3.1s"><circle class="glow" cx="180" cy="254" r="104" fill="none" stroke="#8fd0f0" stroke-width="9" opacity=".55"/></g>
        <circle class="a" cx="180" cy="254" r="96" fill="${MARS}" style="--d:.1s"/>
        <g clip-path="url(#pc)" class="a" style="--d:.3s" fill="none" stroke="oklch(35% .04 45 / .45)" stroke-width="1.4">
          <circle cx="140" cy="210" r="13"/><circle cx="214" cy="236" r="9"/><circle cx="168" cy="300" r="16"/><circle cx="232" cy="290" r="7"/><circle cx="120" cy="268" r="6"/>
        </g>
        <g clip-path="url(#pc)">
          <g clip-path="url(#rv)">
            <g fill="#86b86f" opacity=".92"><path d="M267.3 178.9 Q283.3 192.0 268.6 205.5 Q253.8 219.0 225.8 221.6 Q197.8 224.1 168.6 235.0 Q139.3 246.0 127.4 229.5 Q115.5 213.0 100.0 202.5 Q84.5 192.0 86.7 176.9 Q88.9 161.7 121.3 160.5 Q153.7 159.2 180.9 151.9 Q208.1 144.7 229.7 155.3 Q251.3 165.8 267.3 178.9Z"/><path d="M153.0 253.9 Q158.7 262.0 152.0 269.4 Q145.2 276.9 139.5 285.3 Q133.7 293.8 122.6 292.1 Q111.5 290.5 104.2 284.3 Q96.9 278.1 91.0 270.0 Q85.1 262.0 89.7 253.1 Q94.2 244.2 103.5 240.6 Q112.8 237.0 123.5 232.9 Q134.2 228.8 140.8 237.3 Q147.3 245.8 153.0 253.9Z"/><path d="M210.0 293.5 Q214.5 300.0 212.3 307.6 Q210.1 315.1 200.9 321.3 Q191.7 327.4 179.5 324.5 Q167.2 321.5 155.8 318.7 Q144.5 315.8 138.9 307.9 Q133.4 300.0 143.1 294.1 Q152.9 288.2 158.0 279.2 Q163.1 270.2 176.4 273.4 Q189.7 276.6 197.6 281.8 Q205.5 287.0 210.0 293.5Z"/><path d="M257.7 271.9 Q255.3 282.0 259.2 293.4 Q263.2 304.8 252.9 305.3 Q242.7 305.7 235.5 307.6 Q228.3 309.4 219.4 306.4 Q210.5 303.4 213.5 292.7 Q216.5 282.0 214.2 271.9 Q211.9 261.8 219.8 257.4 Q227.8 253.0 235.4 255.2 Q242.9 257.4 251.5 259.6 Q260.0 261.9 257.7 271.9Z"/><path d="M234.5 233.6 Q238.4 238.0 234.8 242.5 Q231.1 247.0 225.6 249.4 Q220.2 251.8 213.0 254.0 Q205.9 256.1 202.6 251.0 Q199.3 245.8 195.3 241.9 Q191.3 238.0 192.4 232.6 Q193.4 227.1 201.2 227.0 Q209.1 227.0 215.8 223.0 Q222.5 219.1 226.5 224.2 Q230.5 229.3 234.5 233.6Z"/><path d="M181.5 333.6 Q182.5 338.0 178.8 341.6 Q175.0 345.3 166.7 346.8 Q158.4 348.3 149.2 349.2 Q140.1 350.2 132.4 347.8 Q124.6 345.4 124.6 341.7 Q124.5 338.0 123.2 333.9 Q121.9 329.8 131.5 328.5 Q141.2 327.1 149.6 327.6 Q158.1 328.0 169.2 328.6 Q180.4 329.2 181.5 333.6Z"/></g>
            <g fill="#6fb0d8"><path d="M152.0 207.0 Q154.3 210.0 152.3 213.2 Q150.3 216.3 146.6 217.0 Q143.0 217.7 139.0 220.3 Q135.0 222.8 133.6 218.8 Q132.1 214.8 129.8 212.4 Q127.5 210.0 127.8 206.4 Q128.1 202.7 132.7 202.8 Q137.2 202.8 140.9 200.5 Q144.6 198.1 147.1 201.1 Q149.7 204.1 152.0 207.0Z"/><path d="M221.5 234.2 Q223.1 236.0 221.2 237.6 Q219.2 239.2 218.3 242.0 Q217.4 244.9 214.6 243.2 Q211.9 241.6 209.5 240.9 Q207.2 240.2 205.5 238.1 Q203.7 236.0 206.3 234.4 Q208.8 232.8 209.9 230.4 Q210.9 228.0 213.8 228.6 Q216.6 229.2 218.3 230.7 Q220.0 232.3 221.5 234.2Z"/><path d="M180.5 295.8 Q179.2 300.0 181.5 304.8 Q183.8 309.7 177.9 310.0 Q171.9 310.2 167.7 310.9 Q163.5 311.6 158.4 310.3 Q153.2 309.0 154.7 304.5 Q156.2 300.0 155.2 295.8 Q154.2 291.6 158.7 289.5 Q163.2 287.5 167.6 288.4 Q172.1 289.4 176.9 290.5 Q181.7 291.6 180.5 295.8Z"/><path d="M239.0 288.3 Q240.4 290.0 238.6 291.4 Q236.7 292.9 235.3 293.9 Q233.9 295.0 231.7 295.7 Q229.5 296.4 228.6 294.5 Q227.6 292.7 226.2 291.3 Q224.8 290.0 225.6 288.3 Q226.3 286.5 228.3 285.9 Q230.2 285.3 232.2 284.8 Q234.2 284.3 235.9 285.4 Q237.6 286.6 239.0 288.3Z"/><path d="M124.6 266.8 Q125.2 268.0 124.7 269.3 Q124.2 270.6 123.1 272.0 Q122.1 273.4 120.3 272.6 Q118.5 271.9 116.9 271.4 Q115.2 270.9 114.6 269.5 Q113.9 268.0 114.8 266.7 Q115.8 265.5 117.0 264.4 Q118.2 263.3 120.1 263.2 Q121.9 263.0 122.9 264.3 Q124.0 265.6 124.6 266.8Z"/></g>
            <g fill="#6fb0d8"><path d="M70 150 H290 V182 Q260 192 232 186 Q204 196 176 188 Q146 196 118 187 Q92 192 70 184Z"/><path d="M70 360 H290 V330 Q262 320 234 327 Q206 318 180 326 Q152 318 124 327 Q96 322 70 330Z"/></g>
            <g fill="#f5f7f8" stroke="#c9d3d8" stroke-width="1.2"><path d="M70 150 H290 V166 Q252 174 222 169 Q196 177 168 170 Q138 176 112 169 Q90 172 70 166Z"/><path d="M70 360 H290 V344 Q256 338 228 342 Q202 336 176 342 Q148 337 122 343 Q96 340 70 345Z"/></g>
          </g>
        </g>
        <circle class="a" cx="180" cy="254" r="96" fill="none" stroke="var(--ink)" stroke-width="2.2" style="--d:.1s"/>
        <line style="animation:none" x1="84" y1="148" x2="84" y2="360" stroke="var(--accent)" stroke-width="2.4" stroke-linecap="round" class="scan"/>
        ${T(70, 416, 20, 'BARREN', { f: 'var(--ink-soft)', w: 800, ls: 2, c: 'a', st: '--d:.3s' })}
                <g class="a pop box" style="--d:3.2s">${T(290, 416, 22, 'LIVABLE', { f: '#3f8a4b', w: 800, ls: 2 })}</g>
        <rect class="a" x="70" y="452" width="220" height="9" rx="4.5" fill="oklch(30% .012 75 / .15)" style="--d:.3s"/>
        <rect class="grow" x="70" y="452" width="220" height="9" rx="4.5" fill="#4f9a5b" style="--t:2.6s;--d:.9s"/>
        ${T(180, 486, 10, 'TERRAFORMING', { f: 'var(--ink-soft)', ls: 3, c: 'a', st: '--d:.4s', w: 700 })}`,
    },
    // 4 — the surface is already inhabited; the Reds work underneath (flat cross-section, same language as the "deep beneath Mars" scene)
    {
      dur: 4.6, caps: [{ at: 0, text: 'Except the surface' }, { at: 1.7, text: 'is *already inhabited.*' }],
      svg: (() => {
        const G = 300, TY = 396;
        // joined skyline: [left, width, height, cap] (cap: 's' setback, 'a' antenna), so it reads as a city, not a bar chart
        const bl = [[34, 22, 34], [56, 18, 58, 'a'], [74, 26, 42], [100, 20, 76, 's'], [120, 24, 50], [144, 22, 98, 'a'], [166, 26, 84, 's'], [192, 20, 60], [212, 28, 44], [240, 20, 72, 'a'], [260, 24, 48], [284, 18, 64, 's'], [302, 24, 36]];
        const towers = bl.map(([x, w, h, cap], i) => {
          let win = '';
          for (let y = G - h + 9; y < G - 8; y += 11) for (let c = x + 5; c < x + w - 6; c += 7) win += `<rect x="${c}" y="${y}" width="3" height="5" fill="#f6dc94"/>`;
          const top = cap === 's' ? `<rect x="${x + 4}" y="${G - h - 12}" width="${w - 8}" height="13" fill="#e2b24a" stroke="#a97f22" stroke-width="1.4"/>` : cap === 'a' ? `<line x1="${x + w / 2}" y1="${G - h}" x2="${x + w / 2}" y2="${G - h - 16}" stroke="#a97f22" stroke-width="1.6"/>` : '';
          return `<g class="bld" style="--d:${(.3 + i * .06).toFixed(2)}s">${top}<rect x="${x}" y="${G - h}" width="${w}" height="${h + 2}" fill="#e2b24a" stroke="#a97f22" stroke-width="1.4"/>${win}</g>`;
        }).join('');
        const reds = Array.from({ length: 8 }, (_, k) => `<circle class="a pop box" style="--d:${(2.4 + k * .1).toFixed(1)}s" cx="${76 + k * 29.7}" cy="${TY}" r="5" fill="var(--accent)" stroke="#fff" stroke-width="1.5"/>`).join('');
        return `
        <rect class="a" x="0" y="${G}" width="360" height="${640 - G}" fill="${MARS}" style="--d:.1s"/>
        ${towers}
        <line class="a" x1="0" y1="${G}" x2="360" y2="${G}" stroke="var(--ink)" stroke-width="2" style="--d:.1s"/>
        ${T(30, G + 20, 10, 'SURFACE', { a: 'start', f: 'var(--ink-soft)', ls: 3, w: 700, c: 'a', st: '--d:.3s' })}
        <g class="a pop box" style="--d:1.7s">${T(180, 172, 26, 'INHABITED', { f: '#a97f22', w: 800, ls: 3 })}</g>
        <path class="draw" style="--len:100;--d:1.9s;--t:.5s" pathLength="100" d="M180 ${G} V${TY}" stroke="var(--accent)" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path class="draw" style="--len:100;--d:2.2s;--t:.7s" pathLength="100" d="M180 ${TY} H56 M180 ${TY} H304" stroke="var(--accent)" stroke-width="4" fill="none" stroke-linecap="round" opacity=".45"/>
        ${reds}
        ${T(180, 440, 10, 'REDS WORK BELOW', { f: 'var(--ink)', ls: 2.5, c: 'a', st: '--d:2.8s', w: 700 })}
        ${T(104, 489, 20, 'PIONEERS', { f: 'var(--ink-soft)', w: 800, ls: 2, c: 'a', st: '--d:3.1s' })}
        <rect class="strike" x="40" y="480" width="128" height="3" fill="var(--red)" style="animation-delay:3.6s"/>
        <g class="a pop box" style="--d:3.6s">${T(256, 490, 26, 'SLAVES', { f: 'var(--red)', w: 800, ls: 2 })}</g>`;
      })(),
    },
    // 5 — society split by colour
    {
      dur: 3.6, cap: 'Society is split into *colors.*',
      svg: `
        ${T(180, 96, 11, 'SOCIETY', { f: 'var(--ink-soft)', ls: 4, c: 'a', w: 700 })}
        ${pyramid({ build: true })}`,
    },
    // 6 — gold on top, red at the bottom
    {
      dur: 4.0, caps: [{ at: 0, text: '*Golds* rule at the top,' }, { at: 2.0, text: '*Reds* labor at the bottom.' }],
      svg: `
        ${pyramid({ dim: allBut([0, 13]) })}
        <line class="draw" style="--len:60;--d:.4s;--t:.5s" x1="214" y1="${f1(GOLD_Y)}" x2="262" y2="${f1(GOLD_Y)}" stroke="var(--ink)" stroke-width="1.5"/>
        <g class="a pop box" style="--d:0.8s">${T(300, GOLD_Y + 7, 22, 'GOLD', { f: '#a37b12', w: 800, ls: 2 })}</g>
        ${T(300, GOLD_Y + 30, 9.5, 'RULERS', { f: 'var(--ink-soft)', c: 'a', st: '--d:1s', w: 700, ls: 2 })}
        <line class="draw" style="--len:20;--d:2.3s;--t:.4s" x1="180" y1="${f1(PY_BOTTOM + 4)}" x2="180" y2="${f1(PY_BOTTOM + 22)}" stroke="var(--ink)" stroke-width="1.5"/>
        <g class="a pop box" style="--d:2.6s">${T(180, PY_BOTTOM + 44, 26, 'RED', { f: 'var(--red)', w: 800, ls: 3 })}</g>
        ${T(180, PY_BOTTOM + 66, 9.5, 'LABORERS', { f: 'var(--ink-soft)', c: 'a', st: '--d:2.8s', w: 700, ls: 2 })}`,
    },
    // 7 — Darrow
    {
      dur: 2.8, cap: 'Darrow is a *Red.*',
      svg: `
        ${pyramid({ dim: allBut([13]) })}
        <circle class="halo" cx="180" cy="${f1(RED_Y)}" r="9" fill="var(--red)"/>
        <circle class="a pop box" style="--d:.4s" cx="180" cy="${f1(RED_Y)}" r="9" fill="var(--red)" stroke="#fff" stroke-width="2.5"/>
        <g class="a pop box" style="--d:0.9s">${T(180, PY_BOTTOM + 46, 30, 'DARROW', { f: 'var(--ink)', w: 800, ls: 3 })}</g>`,
    },
    // 8 — the offer
    {
      dur: 3.6, caps: [{ at: 0, text: 'After a devastating loss,' }, { at: 1.8, text: 'he’s offered *a deal:*' }],
      svg: `
        ${pyramid({ dim: allBut([]) })}
        <g class="a pop box" style="--d:.5s">
          <rect x="84" y="250" width="192" height="130" rx="12" fill="#fff" stroke="var(--gold)" stroke-width="3" transform="rotate(-3 180 315)"/>
          <circle cx="180" cy="286" r="20" fill="var(--gold)"/>
          <circle cx="180" cy="286" r="9" fill="none" stroke="#fff" stroke-width="2.5"/>
          ${T(180, 346, 16, 'THE DEAL', { f: 'var(--ink)', w: 800, ls: 4 })}
          ${T(180, 364, 9, 'FROM RED TO GOLD', { f: 'var(--ink-soft)', ls: 2.5, w: 600 })}
        </g>`,
    },
    // 9 — infiltration
    {
      dur: 3.6, cap: 'become a *Gold* and infiltrate them.',
      svg: `
        ${pyramid({ dim: [] })}
        <path class="draw" style="--len:260;--d:.35s;--t:2.5s" d="M180 ${f1(RED_Y)} V${f1(GOLD_Y)}" stroke="var(--ink)" stroke-width="2" fill="none" opacity=".5"/>
        <g class="climb" style="--dy:${f1(GOLD_Y - RED_Y)}px"><circle class="recolor" cx="180" cy="${f1(RED_Y)}" r="10" fill="var(--red)" stroke="#fff" stroke-width="2.5"/></g>
        ${T(180, PY_BOTTOM + 44, 22, 'DARROW · UNDERCOVER', { f: 'var(--ink)', w: 800, ls: 1.5, c: 'a', st: '--d:.5s' })}`,
    },
    // 10 — bringing it down from inside
    {
      dur: 3.8, cap: 'to take the system down *from within.*',
      svg: `
        <g class="shake">${pyramid({ dim: [] })}</g>
        <path class="draw" style="--len:440;--d:.5s;--t:1.4s" d="M180 ${PY0} L170 ${PY0 + 42} L192 ${PY0 + 80} L166 ${PY0 + 120} L194 ${PY0 + 160} L168 ${PY0 + 200} L192 ${PY0 + 240} L170 ${PY0 + 276} L190 ${PY0 + 298} L180 ${f1(PY_BOTTOM)}" fill="none" stroke="var(--red)" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>
        <path class="draw" style="--len:60;--d:1.2s;--t:.6s" d="M192 ${PY0 + 80} L232 ${PY0 + 92} M166 ${PY0 + 120} L124 ${PY0 + 134} M194 ${PY0 + 160} L240 ${PY0 + 168}" fill="none" stroke="var(--red)" stroke-width="2.5" stroke-linecap="round"/>
        <g class="a pop box" style="--d:1.4s">${T(180, PY_BOTTOM + 46, 30, 'FROM WITHIN', { f: 'var(--red)', w: 800, ls: 3 })}</g>`,
    },
    // 11 — the proving ground (dark, like the Rama interior)
    {
      dur: 4.0, dark: true, caps: [{ at: 0, text: 'First, he must survive' }, { at: 2, text: 'a *deadly* proving ground.' }],
      svg: `
        ${contours()}
        <line class="a" x1="180" y1="120" x2="180" y2="450" stroke="oklch(66% .05 200 / .25)" style="--d:.6s"/>
        <line class="a" x1="40" y1="285" x2="320" y2="285" stroke="oklch(66% .05 200 / .25)" style="--d:.6s"/>
        <circle class="a" cx="180" cy="285" r="9" fill="none" stroke="var(--gold)" stroke-width="2" style="--d:.8s"/>
        ${squads()}
        <g class="a pop box" style="--d:0.8s">${T(180, 118, 28, 'THE INSTITUTE', { f: 'var(--red)', w: 800, ls: 3 })}</g>`,
    },
    // 12 — wrap-up
    {
      dur: 4.2, cap: 'A dystopian space opera about *class, revenge, and power.*',
      svg: `
        ${T(180, 150, 15, 'FROM RED TO GOLD', { f: 'var(--accent)', ls: 4, w: 700, c: 'a' })}
        ${T(180, 214, 46, 'RED', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        ${T(180, 262, 46, 'RISING', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.35s' })}
        ${T(180, 296, 12, 'PIERCE BROWN · 2014', { f: 'var(--ink-soft)', ls: 3, c: 'a', st: '--d:.5s' })}
        ${T(180, 372, 20, 'CAN YOU TEAR DOWN A', { f: 'var(--red)', w: 800, ls: 1.5, c: 'a', st: '--d:1.20s' })}
        ${T(180, 402, 20, 'PYRAMID FROM WITHIN', { f: 'var(--red)', w: 800, ls: 1.5, c: 'a', st: '--d:1.55s' })}
        ${T(180, 432, 20, 'WITHOUT BECOMING', { f: 'var(--red)', w: 800, ls: 1.5, c: 'a', st: '--d:1.90s' })}
        ${T(180, 462, 20, 'A TYRANT?', { f: 'var(--red)', w: 800, ls: 1.5, c: 'a', st: '--d:2.25s' })}`,
    },
  ];
  /* ================= The Status Civilization (Robert Sheckley, 1960) ================= */
  const NAVY = '#1f2f3a', ORANGE = '#e08a3c';
  const STATUS_CIV = [
    // 0 — hook: a question the whole reel answers
    {
      dur: 3.6, dark: true, caps: [{ at: 0, text: 'What if the only way *up the ladder*' }, { at: 1.8, text: 'is to *kill?*' }],
      svg: `
        ${[[50, 150], [300, 120], [320, 340], [60, 450], [250, 470], [180, 90]].map(([x, y], i) => `<circle class="a glow" style="--d:${i * .2}s" cx="${x}" cy="${y}" r="2" fill="#fff"/>`).join('')}
        ${T(180, 196, 40, 'WHAT IF', { f: '#fff', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        ${T(180, 240, 29, 'THE ONLY WAY UP', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.6s' })}
        <g class="a pop box" style="--d:1.9s">${T(180, 336, 50, 'IS TO KILL?', { f: 'var(--red)', w: 800, ls: 2 })}</g>
        ${[0, 1, 2, 3, 4].map((k) => `<rect class="a" style="--d:${(2.2 + k * .15).toFixed(2)}s" x="${96 + k * 36}" y="${470 - (k + 1) * 22}" width="30" height="${(k + 1) * 22}" fill="${ORANGE}" fill-opacity="${(.35 + k * .12).toFixed(2)}"/>`).join('')}`,
    },
    // 1 — title card
    {
      dur: 2.2, cap: 'Robert Sheckley’s *The Status Civilization.*',
      svg: `
        <g class="a pop box" style="--d:.2s">
          <rect x="102" y="150" width="156" height="226" rx="7" fill="#fff" stroke="var(--border)" stroke-width="1.5"/>
          <rect x="113" y="161" width="134" height="204" rx="3" fill="${NAVY}"/>
          <circle cx="180" cy="224" r="36" fill="#2b4452" stroke="${ORANGE}" stroke-width="2.4"/>
          ${T(180, 240, 38, 'Ω', { f: ORANGE, w: 800 })}
          ${T(180, 292, 17, 'THE STATUS', { f: '#fff', w: 800, ls: 3.5 })}
          ${T(180, 313, 14.2, 'CIVILIZATION', { f: '#fff', w: 800, ls: 3 })}
          ${T(180, 346, 8.6, 'ROBERT SHECKLEY', { f: 'oklch(90% .02 75)', ls: 3 })}
        </g>`,
    },
    // 1 — a man on a prison ship, memory wiped
    {
      dur: 4.0, caps: [{ at: 0, text: 'Will Barrent wakes up on a prison ship,' }, { at: 2.2, text: 'with *no memory* of his past.' }],
      svg: `
        <g class="a" style="--d:.1s"><g class="drift" style="--d:0s">
          ${spaceship(196, 186, .95, { hull: '#cfd2d4', accent: ORANGE, glow: ORANGE })}
        </g></g>
        <g class="a" style="--d:.9s">
          <circle cx="180" cy="366" r="30" fill="var(--accent)"/>
          <path d="M120 452 Q120 404 180 404 Q240 404 240 452Z" fill="var(--accent)"/>
        </g>
        <g class="a" style="--d:.9s">${Array.from({ length: 12 }, (_, k) => { const x = 158 + (k * 37 % 46), y = 346 + (k * 13 % 26), d = (1.5 + k * .13).toFixed(2); return `<g class="climb" style="--dy:${-56 - (k % 4) * 14}px;animation-delay:${d}s"><g class="fadeTo" style="animation-delay:${d}s"><rect x="${x}" y="${y}" width="${6 + k % 3 * 2}" height="${6 + k % 3 * 2}" fill="var(--accent)"/></g></g>`; }).join('')}</g>
        <g class="a pop box" style="--d:2.4s">${T(180, 492, 28, 'MEMORY ERASED', { f: 'var(--ink)', w: 800, ls: 2 })}</g>`,
    },
    // 2 — Omega, convicted of murder
    {
      dur: 4.0, caps: [{ at: 0, text: 'He’s been convicted of *murder*' }, { at: 2.2, text: 'and sent to *Omega,* a prison planet.' }],
      svg: `
        <circle class="a" cx="196" cy="266" r="96" fill="oklch(28% .012 75)" stroke="var(--ink)" stroke-width="2" style="--d:.1s"/>
        <path class="a" d="M118 300 Q150 330 214 322 M164 214 Q206 232 270 224 M130 252 Q180 262 250 276" stroke="oklch(46% .012 75)" stroke-width="3" fill="none" stroke-linecap="round" style="--d:.3s"/>
        <clipPath id="om-clip"><circle cx="196" cy="266" r="96"/></clipPath>
        <g clip-path="url(#om-clip)">${[-72, -48, -24, 0, 24, 48, 72].map((dx, i) => `<line class="a" style="--d:${.4 + i * .08}s" x1="${196 + dx}" y1="160" x2="${196 + dx}" y2="372" stroke="${ORANGE}" stroke-width="3.2" stroke-linecap="round" opacity=".85"/>`).join('')}</g>
        <circle class="a" cx="196" cy="266" r="96" fill="none" stroke="${ORANGE}" stroke-width="3.2" style="--d:.4s"/>
        ${T(196, 292, 84, 'Ω', { f: ORANGE, w: 800, c: 'a', st: '--d:.6s' })}
        <path class="draw" pathLength="100" style="--len:100;--d:.9s;--t:1.6s" d="M30 130 Q96 104 126 196" fill="none" stroke="var(--ink-soft)" stroke-width="2.4" stroke-linecap="round"/>
        <path class="trailhead" pathLength="100" style="--d:.9s;--t:1.6s" d="M30 130 Q96 104 126 196" fill="none" stroke="var(--red)" stroke-width="11" stroke-linecap="round" stroke-dasharray="0.01 300"/>
        ${T(180, 414, 30, 'CONVICTED', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.5s' })}
        <g class="a pop box" style="--d:2.2s">${T(180, 456, 28, 'PRISON PLANET', { f: 'var(--accent)', w: 800, ls: 2 })}</g>`,
    },
    // 3 — Landing Day: killing is legal until sunset
    {
      dur: 4.0, caps: [{ at: 0, text: 'On Landing Day, killing a newcomer' }, { at: 2.1, text: 'is *legal* until *sunset.*' }],
      svg: `
        <path class="a" d="M40 330 Q180 -20 320 330" fill="none" stroke="var(--ink-soft)" stroke-width="1.5" stroke-dasharray="3 5" style="--d:.2s"/>
        <g class="sunpath" style="offset-path:path('M40 330 Q180 -20 320 330');--t:3.4s;--d:.3s"><g class="a" style="--d:.2s">
          <circle r="30" fill="oklch(86% .12 80 / .55)"/>
          <circle r="20" fill="#f1b83f"/>
        </g></g>
        <path class="a" d="M0 330 H360 V470 H0Z" fill="oklch(76% .05 55)" style="--d:.3s"/>
        <line class="a" x1="0" y1="330" x2="360" y2="330" stroke="var(--ink)" stroke-width="2" style="--d:.3s"/>
        ${[[60, 378], [112, 400], [250, 384], [300, 410], [150, 432], [220, 440]].map(([x, y], i) => `<g class="a" style="--d:${.6 + i * .1}s"><g transform="translate(${x} ${y + 20})">${fig(1.1, 'oklch(40% .012 75)')}</g></g>`).join('')}
        <g class="a" style="--d:1.2s">
          <g transform="translate(180 420)">${fig(1.2, 'var(--accent)')}</g>
          <circle class="halo" cx="180" cy="400" r="16" fill="none" stroke="var(--red)" stroke-width="2"/>
          <circle cx="180" cy="400" r="22" fill="none" stroke="var(--red)" stroke-width="2"/>
          <path d="M180 370 V386 M180 414 V430 M150 400 H166 M194 400 H210" stroke="var(--red)" stroke-width="2" stroke-linecap="round"/>
        </g>
        ${T(180, 116, 30, 'LANDING DAY', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.4s' })}`,
    },
    // 4 — the only way up is crime
    {
      dur: 4.8, caps: [{ at: 0, text: 'Kill, and your *rank rises.*' }, { at: 2.8, text: 'Life expectancy is *three years.*' }],
      svg: `
        ${[0, 1, 2, 3, 4, 5].map((k) => `<g class="bld" style="--d:${.2 + k * .15}s"><rect x="${60 + k * 40}" y="${430 - (k + 1) * 36}" width="40" height="${(k + 1) * 36}" fill="oklch(${86 - k * 9}% .01 75)" stroke="var(--ink)" stroke-width="1.6"/></g>`).join('')}
        ${[1, 2, 3, 4, 5].map((k) => `<g class="a" style="--d:${.9 + k * .38}s"><path d="M${72 + k * 40} ${430 - (k + 1) * 36 + 11} l14 14 M${86 + k * 40} ${430 - (k + 1) * 36 + 11} l-14 14" stroke="var(--red)" stroke-width="3" stroke-linecap="round"/></g>`).join('')}
        <g class="squad" style="--tx:200px;--ty:-180px"><g class="a" style="--d:.5s"><g transform="translate(80 394)">${fig(1.1, 'var(--accent)')}</g></g></g>
        ${T(60, 456, 9.5, 'LOW RANK', { a: 'start', f: 'var(--ink-soft)', ls: 2, c: 'a', st: '--d:.6s', w: 700 })}
        ${T(300, 456, 9.5, 'HIGH RANK', { a: 'end', f: 'var(--ink-soft)', ls: 2, c: 'a', st: '--d:2s', w: 700 })}
        <g class="a pop box" style="--d:2.8s">${T(180, 506, 30, 'LIFE: 3 YEARS', { f: 'var(--red)', w: 800, ls: 2 })}</g>`,
    },
    // 5 — the religion of Evil (dark)
    {
      dur: 3.4, dark: true, caps: [{ at: 0, text: 'Its state religion worships' }, { at: 1.9, text: '*Evil* itself.' }],
      svg: `
        <g class="spin" style="transform-box:view-box;transform-origin:180px 250px">${Array.from({ length: 16 }, (_, k) => { const a = k * Math.PI / 8; return `<path d="M${(180 + 92 * Math.cos(a)).toFixed(1)} ${(250 + 92 * Math.sin(a)).toFixed(1)} L${(180 + 132 * Math.cos(a)).toFixed(1)} ${(250 + 132 * Math.sin(a)).toFixed(1)}" stroke="oklch(58% .13 35 / .7)" stroke-width="2.4" stroke-linecap="round"/>`; }).join('')}</g>
        <circle class="a" cx="180" cy="250" r="72" fill="#000" stroke="var(--accent)" stroke-width="3" style="--d:.2s"/>
        <circle class="halo" cx="180" cy="250" r="72" fill="none" stroke="var(--accent)" stroke-width="2"/>
        ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => `<g class="a" style="--d:${.9 + k * .08}s"><g transform="translate(${86 + k * 23.5} ${434 + (k % 2) * 12})">${fig(1, 'oklch(86% .01 75)')}</g></g>`).join('')}
        ${T(180, 118, 28, 'THE BLACK ONE', { f: 'var(--red)', w: 800, ls: 3, c: 'a', st: '--d:.6s' })}`,
    },
    // 5b — invited to the Games for not conforming
    {
      dur: 4.0, caps: [{ at: 0, text: 'But he won’t follow the local customs,' }, { at: 2.2, text: 'so he’s invited to *the Games.*' }],
      svg: `
        ${T(180, 118, 28, 'WON’T CONFORM', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <g class="a pop box" style="--d:.6s">
          <g transform="rotate(-3 180 270)">
            <rect x="70" y="170" width="220" height="200" rx="10" fill="#fbf8f1" stroke="var(--ink)" stroke-width="2"/>
            <path d="M70 180 L180 290 L290 180" fill="none" stroke="var(--ink-soft)" stroke-width="1.6"/>
            ${T(180, 214, 10, 'YOU ARE INVITED TO', { f: 'var(--ink-soft)', ls: 2.5, w: 700 })}
            ${T(180, 256, 30, 'THE GAMES', { f: 'var(--ink)', w: 800, ls: 3 })}
            ${T(180, 352, 9, 'ATTENDANCE: COMPULSORY', { f: 'var(--ink-soft)', ls: 2.5, w: 700 })}
          </g>
        </g>
        <g class="a pop box" style="--d:1.6s">
          <circle cx="180" cy="292" r="24" fill="var(--red)" stroke="#fff" stroke-width="2.5"/>
          ${T(180, 302, 28, 'Ω', { f: '#fff', w: 800 })}
        </g>`,
    },
    // 6 — all day and night in the hunt, then the arena in daylight
    {
      dur: 6.4, caps: [{ at: 0, text: 'He hides from the hunters all day and night,' }, { at: 3.8, text: 'then he’s sent into the arena to *fight a robot.*' }],
      svg: (() => {
        const bl = [[150, 24], [210, 90], [120, 156], [180, 222], [140, 288]];
        const wins = (fill) => bl.map(([h, x]) => Array.from({ length: Math.floor(h / 32) }, (_, r) => `<rect x="${x + 10}" y="${420 - h + 12 + r * 32}" width="9" height="12" fill="${fill}"/><rect x="${x + 36}" y="${420 - h + 12 + r * 32}" width="9" height="12" fill="${fill}"/>`).join('')).join('');
        const stars = [[40, 90], [96, 140], [150, 70], [220, 120], [262, 84], [320, 150], [70, 200], [330, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#fff"/>`).join('');
        return `
        <g class="fadeTo" style="animation-duration:.8s;animation-delay:3.6s">
          <g class="sunpath" style="offset-path:path('M30 230 Q150 40 330 440');--t:2.1s;--d:0s"><circle r="28" fill="oklch(86% .12 80 / .5)"/><circle r="18" fill="#f1b83f"/></g>
          ${bl.map(([h, x], k) => `<g class="bld" style="--d:${.3 + k * .12}s"><rect x="${x}" y="${420 - h}" width="58" height="${h}" fill="oklch(${68 + k * 2}% .012 75)" stroke="var(--ink)" stroke-width="1.4"/></g>`).join('')}
          <g class="a" style="--d:.3s"><rect x="0" y="420" width="360" height="56" fill="oklch(70% .02 75)"/><line x1="0" y1="420" x2="360" y2="420" stroke="var(--ink)" stroke-width="2"/></g>
          <g class="a" style="--d:.5s">${wins('oklch(88% .02 85 / .9)')}</g>
          <rect class="daynight" style="--t:2.4s;--d:.5s;--pk:.34" x="0" y="0" width="360" height="640" fill="oklch(74% .16 48)"/>
          <rect class="daynight" style="--t:3.4s;--d:0s" x="0" y="0" width="360" height="640" fill="oklch(20% .04 255)"/>
          <g class="daynight" style="--t:3.4s;--d:0s;--pk:1">${stars}${wins('oklch(88% .13 85)')}</g>
          <g class="sunpath" style="offset-path:path('M-10 330 Q110 90 280 170');--t:2.2s;--d:1.0s"><g class="a" style="--d:1.0s"><circle r="30" fill="#ece6cf" opacity=".14"/><path d="M0 -17 A17 17 0 0 0 0 17 A22 22 0 0 1 0 -17Z" fill="#ece6cf"/></g></g>
          ${[[70, 1], [250, -1], [318, -1]].map(([x, dir], i) => `<g class="a" style="--d:${1 + i * .2}s"><g class="drift" style="--d:${i * 1.3}s">
            <polygon points="${x},440 ${x + dir * 78},${414 - i * 4} ${x + dir * 78},462" fill="var(--red)" opacity=".36"/>
            <g transform="translate(${x} 466)">${fig(1.2, 'oklch(24% .012 75)')}</g>
          </g></g>`).join('')}
          <g class="a" style="--d:.9s"><g transform="translate(164 466)">${fig(1.2, 'var(--accent)')}</g><rect x="146" y="452" width="36" height="18" rx="2" fill="oklch(58% .05 60)" stroke="var(--ink)" stroke-width="1.6"/></g>
          ${T(180, 118, 30, 'THE HUNT', { f: 'var(--red)', w: 800, ls: 3, c: 'a', st: '--d:.4s' })}
        </g>
        <g class="a" style="--d:3.9s">
          <rect x="20" y="250" width="320" height="150" rx="18" fill="oklch(84% .01 75)" stroke="var(--ink)" stroke-width="2"/>
          ${Array.from({ length: 19 }, (_, k) => `<line x1="${36 + k * 16.5}" y1="266" x2="${36 + k * 16.5}" y2="392" stroke="oklch(70% .012 75)" stroke-width="1.4"/>`).join('')}
          <ellipse cx="180" cy="436" rx="152" ry="34" fill="oklch(88% .05 80)" stroke="var(--ink)" stroke-width="2"/>
          <ellipse cx="180" cy="424" rx="38" ry="7" fill="var(--ink)" opacity=".2"/>
        </g>
<g transform="translate(180 418) scale(.42) translate(-180 -418)"><g class="a" style="--d:4.4s"><g class="walk" style="--w:0s">
          <g fill="#2c333b" stroke="#6b7885" stroke-width="1.6" stroke-linejoin="round">
            <rect x="148" y="300" width="26" height="110" rx="3"/><rect x="186" y="300" width="26" height="110" rx="3"/>
            <rect x="138" y="404" width="40" height="14" rx="3"/><rect x="182" y="404" width="40" height="14" rx="3"/>
            <polygon points="124,176 236,176 222,308 138,308" fill="#343c46"/>
            <rect x="104" y="164" width="38" height="46" rx="5"/><rect x="218" y="164" width="38" height="46" rx="5"/>
            <rect x="110" y="212" width="24" height="96" rx="3"/><rect x="226" y="212" width="24" height="96" rx="3"/>
            <polygon points="106,308 138,308 132,336 112,336"/><polygon points="222,308 254,308 248,336 228,336"/>
            <rect x="162" y="200" width="36" height="52" rx="3" fill="#262d35"/>
            <polygon points="156,118 204,118 214,150 146,150" fill="#38414b"/>
            <rect x="168" y="150" width="24" height="26"/>
          </g>
          <path d="M168 214 H192 M168 224 H192 M168 234 H192" stroke="#6b7885" stroke-width="1.6"/>
          <rect class="glow" x="156" y="130" width="48" height="9" rx="2" fill="var(--red)"/>
        </g></g>

        </g>
        <g class="a" style="--d:5.1s">
          <g transform="translate(180 466)">${fig(1.2, 'var(--accent)')}</g>
        </g>
        <g class="a pop box" style="--d:4.2s">${T(180, 104, 26, 'TRIAL BY ORDEAL', { f: 'var(--ink)', w: 800, ls: 2 })}</g>`;
      })(),
    },
    // 6b — the Black One appears (dark): darkness closes in around him, no face
    {
      dur: 4.2, dark: true, caps: [{ at: 0, text: 'Win, and something *darker* waits:' }, { at: 2.4, text: 'the *Black One.*' }],
      svg: `
        ${T(180, 118, 28, 'THE BLACK ONE', { f: 'var(--red)', w: 800, ls: 3, c: 'a', st: '--d:1.6s' })}
        ${[[156, .35, .3], [118, .6, .7], [82, .9, 1.1]].map(([r, o, d]) => `<g class="a" style="--d:${d}s"><circle cx="180" cy="320" r="${r}" fill="#000" fill-opacity="${o}" stroke="var(--accent)" stroke-opacity=".55" stroke-width="1.6"/></g>`).join('')}
        <g class="a" style="--d:2.4s"><circle class="halo" style="animation-delay:2.5s" cx="180" cy="320" r="82" fill="none" stroke="var(--accent)" stroke-width="2"/></g>
        <g class="a" style="--d:.2s">
          <g transform="translate(180 340)">${fig(1.1, 'oklch(96% .01 75)')}</g>
        </g>`,
    },
    // 7 — was he really guilty? (case file: GUILTY stamp, struck out, FRAMED?)
    {
      dur: 4.2, caps: [{ at: 0, text: 'The deeper he digs,' }, { at: 2, text: 'the more it looks like he was *framed.*' }],
      svg: `
        <g class="a pop box" style="--d:.2s">
          <rect x="70" y="150" width="220" height="290" rx="10" fill="#fbf8f1" stroke="var(--ink)" stroke-width="2"/>
          <path d="M70 150 H150 V138 Q150 132 156 132 H204 Q210 132 210 138 V150" fill="#fbf8f1" stroke="var(--ink)" stroke-width="2" transform="translate(0 0)"/>
          ${T(180, 176, 10, 'CASE FILE', { f: 'var(--ink-soft)', ls: 3, w: 700 })}
          <rect x="92" y="194" width="74" height="86" rx="4" fill="oklch(86% .01 75)" stroke="var(--ink-soft)"/>
          <circle cx="129" cy="226" r="14" fill="var(--accent)"/><path d="M104 280 Q104 250 129 250 Q154 250 154 280Z" fill="var(--accent)"/>
          <rect x="180" y="198" width="92" height="8" rx="4" fill="oklch(70% .012 75)"/>
          <rect x="180" y="216" width="70" height="8" rx="4" fill="oklch(80% .012 75)"/>
          <rect x="180" y="242" width="92" height="8" rx="4" fill="oklch(70% .012 75)"/>
          <rect x="180" y="260" width="56" height="8" rx="4" fill="oklch(80% .012 75)"/>
          ${T(92, 316, 10, 'CHARGE', { a: 'start', f: 'var(--ink-soft)', ls: 2, w: 700 })}
          ${T(92, 340, 18, 'MURDER', { a: 'start', f: 'var(--ink)', ls: 2, w: 800 })}
        </g>
        <g class="a pop box" style="--d:.9s">
          <g transform="rotate(-12 180 392)">
            <rect x="96" y="364" width="168" height="54" rx="6" fill="none" stroke="var(--red)" stroke-width="4"/>
            ${T(180, 402, 30, 'GUILTY', { f: 'var(--red)', w: 800, ls: 3 })}
          </g>
        </g>
        <rect class="strike" x="86" y="388" width="188" height="5" rx="2.5" fill="var(--ink)" transform="rotate(-12 180 392)" style="animation-delay:1.9s"/>
        <g class="a pop box" style="--d:2.6s">${T(180, 118, 44, 'FRAMED?', { f: 'var(--red)', w: 800, ls: 2 })}</g>`,
    },
    // 8 — back to Earth
    {
      dur: 4.0, caps: [{ at: 0, text: 'The answers are waiting back on *Earth,*' }, { at: 2.2, text: 'where everything looks *too calm.*' }],
      svg: `
        <defs>
          <clipPath id="ea-clip"><circle cx="180" cy="190" r="70"/></clipPath>
          <radialGradient id="ea-sea" cx=".38" cy=".34" r=".8"><stop offset="0" stop-color="#5b9bd0"/><stop offset="1" stop-color="#2f5f93"/></radialGradient>
          <linearGradient id="ea-land" x1="0" y1="0" x2="0" y2="1"><stop offset=".25" stop-color="#c9b574"/><stop offset=".6" stop-color="#7fb36a"/><stop offset="1" stop-color="#4f9060"/></linearGradient>
          <radialGradient id="ea-shade" cx=".3" cy=".3" r=".9"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0b1d33" stop-opacity=".45"/></radialGradient>
        </defs>
        <g class="a" style="--d:.1s"><circle cx="180" cy="190" r="78" fill="#9cc8ee" opacity=".28"/><circle cx="180" cy="190" r="70" fill="url(#ea-sea)"/></g>
        <g class="a" style="--d:.3s" clip-path="url(#ea-clip)"><g class="drift" style="--d:0s"><g transform="translate(180 190)" fill="url(#ea-land)" stroke="#3c6b46" stroke-width="1.2" stroke-linejoin="round">
          <path d="M-6 -4 C4 -12 22 -10 32 -2 C38 4 46 4 44 14 C38 22 34 28 30 40 C26 52 18 58 12 52 C8 44 10 34 6 26 C0 18 -14 14 -22 2 C-26 -4 -16 -2 -6 -4Z"/>
          <path d="M-12 -20 C-8 -30 6 -34 18 -30 C26 -28 34 -30 36 -22 C30 -14 18 -16 12 -12 C4 -8 -2 -12 -8 -10 C-14 -10 -16 -14 -12 -20Z"/>
          <path d="M6 -34 C10 -46 18 -50 22 -42 C20 -36 12 -32 6 -34Z"/>
          <path d="M34 -30 C48 -44 70 -40 80 -26 L84 -4 C74 0 62 -6 52 -14 C46 -18 38 -16 34 -30Z"/>
          <path d="M36 -4 C44 -8 52 -4 52 4 C46 8 38 4 36 -4Z"/>
          <path d="M-84 -34 C-70 -52 -52 -48 -44 -40 C-48 -28 -56 -18 -62 -8 C-72 -10 -82 -20 -84 -34Z"/>
          <path d="M-62 8 C-52 4 -42 12 -44 26 C-46 40 -52 52 -58 58 C-62 48 -66 28 -62 8Z"/>
          <path d="M-34 -58 C-24 -62 -16 -58 -20 -50 C-28 -48 -34 -52 -34 -58Z" fill="#eef3f6"/>
        </g></g></g>
        <g class="a" style="--d:.5s" clip-path="url(#ea-clip)"><g class="drift" style="--d:1.2s" fill="#fff" opacity=".55"><ellipse cx="150" cy="170" rx="22" ry="5"/><ellipse cx="214" cy="226" rx="26" ry="5"/><ellipse cx="226" cy="168" rx="16" ry="4"/><ellipse cx="160" cy="236" rx="18" ry="4"/></g></g>
        <g class="a" style="--d:.3s"><circle cx="180" cy="190" r="70" fill="url(#ea-shade)"/><circle cx="180" cy="190" r="70" fill="none" stroke="var(--ink)" stroke-width="2"/></g>
        ${T(180, 296, 10, 'EARTH', { f: 'var(--ink-soft)', ls: 3, c: 'a', st: '--d:.5s', w: 700 })}
        ${Array.from({ length: 18 }, (_, n) => { const c = n % 6, r = Math.floor(n / 6); const x = 70 + c * 44, y = 330 + r * 46; const odd = n === 8; return `<g class="bld" style="--d:${.8 + n * .07}s"><rect x="${x}" y="${y}" width="30" height="26" fill="${odd ? 'var(--red)' : 'oklch(86% .01 75)'}" stroke="var(--ink)" stroke-width="1.4"/><path d="M${x - 3} ${y} L${x + 15} ${y - 12} L${x + 33} ${y}Z" fill="${odd ? 'var(--red)' : 'oklch(70% .012 75)'}" stroke="var(--ink)" stroke-width="1.4"/></g>`; }).join('')}`,
    },
    // 9 — Earth: everyone moves in perfect step
    {
      dur: 4.4, caps: [{ at: 0, text: 'Everyone moves in *perfect step.*' }, { at: 2.5, text: 'As if *someone* taught them how.' }],
      svg: `
        ${[300, 392].map((y, row) => Array.from({ length: 7 }, (_, k) => { const odd = row === 1 && k === 3; const x = 48 + k * 44; const col = odd ? 'var(--accent)' : 'var(--ink)'; return `<g class="a" style="--d:${.3 + (row * 7 + k) * .07}s"><g class="walk" style="--w:${odd ? 1.1 : 0}s"><circle cx="${x}" cy="${y}" r="9" fill="${col}"/><path d="M${x - 13} ${y + 40} Q${x - 13} ${y + 16} ${x} ${y + 16} Q${x + 13} ${y + 16} ${x + 13} ${y + 40}Z" fill="${col}"/>${odd ? '' : `<rect class="glow" x="${x - 3}" y="${y - 24}" width="6" height="6" rx="1" fill="${ORANGE}" style="animation-delay:${(k * .2).toFixed(1)}s"/>`}</g></g>`; }).join('')).join('')}
        ${T(180, 168, 11, 'EARTH · EVERY DAY', { f: 'var(--ink-soft)', ls: 3, c: 'a', st: '--d:.2s', w: 700 })}
        <g class="a pop box" style="--d:3s">${T(180, 484, 27, 'WHO TAUGHT THEM?', { f: 'var(--ink)', w: 800, ls: 2 })}</g>`,
    },
    // 10 — wrap-up
    {
      dur: 4.2, cap: 'Sharp satire wrapped in *pulp action.*',
      svg: `
        ${T(180, 148, 13, 'A SATIRE OF STATUS', { f: 'var(--accent)', ls: 4, w: 700, c: 'a' })}
        ${T(180, 206, 40, 'THE STATUS', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        ${T(180, 250, 30, 'CIVILIZATION', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.35s' })}
        ${T(180, 284, 12, 'ROBERT SHECKLEY · 1960', { f: 'var(--ink-soft)', ls: 3, c: 'a', st: '--d:.5s' })}
        ${T(180, 382, 20, 'BEAT AN ORDER BUILT', { f: 'var(--accent)', w: 800, ls: 1.5, c: 'a', st: '--d:1.20s' })}
        ${T(180, 412, 20, 'ON VIOLENCE. ARE YOU', { f: 'var(--accent)', w: 800, ls: 1.5, c: 'a', st: '--d:1.55s' })}
        ${T(180, 442, 20, 'REALLY FREE?', { f: 'var(--accent)', w: 800, ls: 1.5, c: 'a', st: '--d:1.90s' })}`,
    },
  ];

  /* ================= The Demolished Man (Alfred Bester, 1953) ================= */
  const VIO = '#7b5cf0', INDIGO = '#261c47';
  const pistol = (cx, cy, s = 1) => `<g transform="translate(${cx} ${cy}) scale(${s})"><rect x="-26" y="-12" width="50" height="13" rx="2.5" fill="var(--red)"/><path d="M-12 1 H3 L-1 26 H-15Z" fill="var(--red)"/><path d="M-3 1 V11 Q5 11 7 1" fill="none" stroke="var(--red)" stroke-width="2.2"/><rect x="20" y="-9" width="9" height="5" fill="var(--red)"/></g>`;
  const waves = (x, y, n, gap = 15, h = 22, delay = 0, extra = '') => Array.from({ length: n }, (_, k) => `<path class="a" style="--d:${(delay + k * .25).toFixed(2)}s" d="M${x + k * gap} ${y - h - k * 8} Q${x + k * gap + 15} ${y} ${x + k * gap} ${y + h + k * 8}" fill="none" stroke="${VIO}" stroke-width="2.8" stroke-linecap="round" ${extra}/>`).join('');
  const person = (x, y, s = 1, fill = 'var(--ink)') => `<g transform="translate(${x} ${y}) scale(${s})"><circle cy="-14" r="9" fill="${fill}"/><path d="M-15 24 Q-15 0 0 0 Q15 0 15 24Z" fill="${fill}"/></g>`;
  const DEMOLISHED = [
    // 0 — hook: a question the whole reel answers
    {
      dur: 3.6, dark: true, caps: [{ at: 0, text: 'Can you commit *the perfect murder*' }, { at: 1.8, text: 'in a world where *everyone reads minds?*' }],
      svg: `
        ${[[50, 150], [300, 120], [320, 340], [60, 450], [250, 470], [180, 90]].map(([x, y], i) => `<circle class="a glow" style="--d:${i * .2}s" cx="${x}" cy="${y}" r="2" fill="#fff"/>`).join('')}
        ${T(180, 200, 36, 'THE PERFECT', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        ${T(180, 246, 36, 'MURDER?', { f: 'var(--red)', w: 800, ls: 2, c: 'a', st: '--d:.6s' })}
        <g class="a pop box" style="--d:1.9s">${T(180, 346, 26, 'IN A WORLD OF', { f: '#a58bff', w: 800, ls: 2 })}${T(180, 380, 26, 'MIND READERS.', { f: '#a58bff', w: 800, ls: 2 })}</g>
        ${[80, 180, 280].map((x, i) => `<g class="a" style="--d:${2.0 + i * .15}s"><g transform="translate(${x} 492)">${fig(1.6, '#d9d3ff')}</g></g><circle class="halo" style="animation-delay:${2.3 + i * .45}s" cx="${x}" cy="451" r="12" fill="none" stroke="#a58bff" stroke-width="2"/>`).join('')}
        ${[['M96 438 Q130 400 164 438', 2.5], ['M196 438 Q230 400 264 438', 2.65], ['M90 434 Q180 370 270 434', 2.8]].map(([d, t]) => `<path class="draw" pathLength="100" style="--len:100;--d:${t}s;--t:.5s" d="${d}" fill="none" stroke="#a58bff" stroke-width="2" stroke-linecap="round"/>`).join('')}`,
    },
    // 1 — title card
    {
      dur: 2.2, cap: 'Alfred Bester’s *The Demolished Man.*',
      svg: `
        <g class="a pop box" style="--d:.2s">
          <rect x="102" y="150" width="156" height="226" rx="7" fill="#fff" stroke="var(--border)" stroke-width="1.5"/>
          <rect x="113" y="161" width="134" height="204" rx="3" fill="${INDIGO}"/>
          <ellipse cx="180" cy="224" rx="27" ry="34" fill="none" stroke="${VIO}" stroke-width="2.4"/>
          <path d="M142 224 A38 44 0 0 1 180 180 M218 224 A38 44 0 0 0 180 268 M128 224 A52 58 0 0 1 180 166 M232 224 A52 58 0 0 0 180 282" fill="none" stroke="${VIO}" stroke-width="1.4" opacity=".7"/>
          ${T(180, 296, 9, 'THE', { f: 'oklch(90% .02 75)', ls: 4 })}
          ${T(180, 314, 15, 'DEMOLISHED', { f: '#fff', w: 800, ls: 2.4 })}
          ${T(180, 338, 22, 'MAN', { f: '#fff', w: 800, ls: 6 })}
          ${T(180, 356, 8, 'ALFRED BESTER', { f: 'oklch(90% .02 75)', ls: 3 })}
        </g>`,
    },
    // 1 — telepathy is common
    {
      dur: 4.0, caps: [{ at: 0, text: 'In the 24th century,' }, { at: 2, text: '*telepaths* live among us.' }],
      svg: `
        ${T(180, 134, 22, 'ESPERS · TELEPATHS', { f: VIO, w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        ${[0, 1, 2, 3].map((i) => { const x = 56 + i * 62; return `<path class="draw" style="--len:${62};--d:${1 + i * .3}s;--t:.7s" d="M${x + 12} 368 Q${x + 31} 346 ${x + 50} 368" fill="none" stroke="${VIO}" stroke-width="1.8" stroke-dasharray="3 4"/>`; }).join('')}
        ${[0, 1, 2, 3, 4].map((i) => { const x = 56 + i * 62; return `<g class="a" style="--d:${.4 + i * .12}s"><g transform="translate(${x} 430)">${fig(2, i % 2 ? 'var(--ink)' : 'oklch(38% .012 75)')}</g></g>
          <circle class="halo" style="animation-delay:${i * .45}s" cx="${x}" cy="379" r="13" fill="none" stroke="${VIO}" stroke-width="2"/>`; }).join('')}
        <path class="a" d="M20 430 H340" stroke="var(--ink)" stroke-width="2" style="--d:.3s"/>`,
    },
    // 2 — minds are read, so murder is nearly impossible
    {
      dur: 4.4, caps: [{ at: 0, text: 'They read minds, so planning' }, { at: 2.2, text: 'a *murder* is almost impossible.' }],
      svg: `
        <g class="a" style="--d:.1s">${[[20, 120], [70, 170], [120, 100], [170, 150], [220, 124], [270, 176], [312, 110]].map(([x, h]) => `<rect x="${x}" y="${436 - h}" width="44" height="${h}" fill="oklch(84% .012 75)" stroke="oklch(66% .012 75)"/>`).join('')}<line x1="0" y1="436" x2="360" y2="436" stroke="var(--ink)" stroke-width="2"/></g>
        <g class="a" style="--d:.2s"><g transform="translate(62 436)">${fig(1.9, VIO)}</g></g>
        ${waves(104, 392, 3, 14, 16, .9)}
        <g class="a" style="--d:.5s"><g transform="translate(286 436)">${fig(1.9, 'var(--ink)')}</g></g>
        <circle class="a" cx="258" cy="258" r="60" fill="#fff" stroke="var(--ink)" stroke-width="2.4" style="--d:.7s"/>
        <circle class="a" cx="276" cy="334" r="6" fill="#fff" stroke="var(--ink)" stroke-width="2" style="--d:.7s"/>
        <circle class="a" cx="282" cy="350" r="3.5" fill="#fff" stroke="var(--ink)" stroke-width="1.8" style="--d:.7s"/>
        <g class="a pop box" style="--d:1.5s">${pistol(234, 265.6, .65)}
          <path d="M254 262 H281" stroke="var(--red)" stroke-width="2" stroke-dasharray="3 3" fill="none"/>
          ${person(296, 256, 1, 'oklch(62% .015 75)')}
          <g class="glow"><circle cx="296" cy="264" r="5.5" fill="none" stroke="var(--red)" stroke-width="1.8"/><path d="M296 255.5 V259.5 M296 268.5 V272.5 M287.5 264 H291.5 M300.5 264 H304.5" stroke="var(--red)" stroke-width="1.8" stroke-linecap="round"/></g>
        </g>
        <circle class="halo" style="animation-delay:1.6s" cx="258" cy="258" r="60" fill="none" stroke="${VIO}" stroke-width="3"/>
        <g class="a pop box" style="--d:2.3s">${T(180, 492, 30, 'PLAN DETECTED', { f: 'var(--red)', w: 800, ls: 2 })}</g>`,
    },
    // 3 — demolition: a mind (a head built of blocks) crumbles, then is rebuilt calm. Neutral colours on purpose:
    // red = Reich and violet = Powell elsewhere, so red-to-violet blocks spoiled the ending (Reich demolished)
    {
      dur: 6.0, caps: [{ at: 0, text: 'The punishment is *Demolition:*' }, { at: 2.9, text: 'a mind torn down and rebuilt.' }],
      svg: (() => {
        const S = 20, cells = [];
        for (let y = 130; y < 450; y += S) for (let x = 60; x < 300; x += S) {
          const cx = x + S / 2, cy = y + S / 2;
          const head = ((cx - 180) / 72) ** 2 + ((cy - 235) / 88) ** 2 <= 1;
          const neck = Math.abs(cx - 180) <= 22 && cy > 300 && cy < 350;
          const body = ((cx - 180) / 118) ** 2 + ((cy - 440) / 100) ** 2 <= 1 && cy >= 345 && cy < 450;
          if (head || neck || body) cells.push([x, y, cx, cy]);
        }
        const rnd = (i) => { const v = Math.sin(i * 91.7) * 10000; return v - Math.floor(v); };
        let old = '', neu = '';
        cells.forEach(([x, y], i) => {
          const r = rnd(i), r2 = rnd(i + 500);
          const tone = ['oklch(46% .012 240)', 'oklch(54% .012 240)', 'oklch(40% .012 240)', 'oklch(60% .01 240)'][i % 4];
          const appear = (0.2 + (y - 130) / 320 * .5).toFixed(2);
          const fall = (1.7 + r * .9).toFixed(2), dy = Math.round(150 + r2 * 180), dx = Math.round((r - .5) * 90);
          old += `<g class="bld" style="--d:${appear}s"><g class="squad" style="--tx:${dx}px;--ty:${dy}px;animation-delay:${fall}s;animation-duration:1.5s;animation-timing-function:cubic-bezier(.5,0,.9,.6)"><g class="fadeTo" style="animation-duration:.5s;animation-delay:${(+fall + 1).toFixed(2)}s"><rect x="${x + 1}" y="${y + 1}" width="${S - 2}" height="${S - 2}" rx="2" fill="${tone}"/></g></g></g>`;
          const nd = (3.7 + (450 - y) / 320 * .9 + r * .15).toFixed(2);
          const nt = ['#fff', 'oklch(97% .006 80)', 'oklch(93% .012 80)'][i % 3];
          neu += `<g class="a pop box" style="--d:${nd}s"><rect x="${x + 1}" y="${y + 1}" width="${S - 2}" height="${S - 2}" rx="2" fill="${nt}" stroke="oklch(62% .012 240)" stroke-width="1"/></g>`;
        });
        return `
        ${old}
        ${neu}
        ${T(180, 104, 30, 'DEMOLITION', { f: 'var(--red)', w: 800, ls: 3, c: 'a', st: '--d:.5s' })}
        <g class="a pop box" style="--d:4.7s">${T(180, 490, 32, 'REBUILT', { f: 'var(--ink)', w: 800, ls: 3 })}</g>`;
      })(),
    },
    // 4 — Reich's company is failing; the rival is winning
    {
      dur: 4.0, caps: [{ at: 0, text: 'Ben Reich’s company is *going under,*' }, { at: 2.4, text: 'while his rival keeps *winning.*' }],
      svg: `
        <path class="a" d="M50 190 V400 H320" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linecap="round" style="--d:.2s"/>
        <path class="draw" pathLength="100" style="--len:100;--d:.7s;--t:2.2s" d="M54 240 L130 268 L200 322 L262 360 L316 388" fill="none" stroke="var(--red)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <path class="draw" pathLength="100" style="--len:100;--d:1.2s;--t:2.2s" d="M54 386 L130 350 L200 292 L262 246 L316 208" fill="none" stroke="${VIO}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        ${T(110, 164, 20, 'MONARCH', { f: 'var(--red)', w: 800, ls: 2, c: 'a', st: '--d:.5s' })}
        ${T(262, 164, 20, 'D’COURTNEY', { f: VIO, w: 800, ls: 2, c: 'a', st: '--d:1.1s' })}
        <g class="a pop box" style="--d:3s"><circle cx="316" cy="388" r="7" fill="var(--red)" stroke="#fff" stroke-width="2"/></g>`,
    },
    // 6 — the jingle shields his mind
    {
      dur: 4.4, caps: [{ at: 0, text: 'To fool the telepaths, he hides his thoughts' }, { at: 2.8, text: 'behind *a catchy jingle.*' }],
      svg: (() => {
        const note = (x, y, k) => `<g class="a pop box" style="--d:${1.4 + k * .16}s"><g class="glow" style="animation-delay:${k * .2}s"><g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><ellipse cx="-3" cy="6" rx="6.2" ry="4.4" fill="${VIO}" transform="rotate(-22 -3 6)"/><path d="M2.4 5 V-13 q9 2 8 11" fill="none" stroke="${VIO}" stroke-width="2.4" stroke-linecap="round"/></g></g></g>`;
        return `
        <g class="a" style="--d:.2s">${person(52, 372, 1.3, VIO)}</g>
        ${waves(92, 346, 3, 17, 20, .8)}
        <circle class="a" cx="244" cy="348" r="86" fill="${VIO}" fill-opacity=".1" stroke="${VIO}" stroke-width="2.6" style="--d:1.2s"/>
        <circle class="halo" style="animation-delay:1.6s" cx="244" cy="348" r="86" fill="none" stroke="${VIO}" stroke-width="2.6"/>
        <g class="a" style="--d:.5s">${person(244, 366, 1.6)}</g>
        ${Array.from({ length: 6 }, (_, k) => { const a = -Math.PI / 2 + k * Math.PI / 3 + Math.PI / 6; return note(244 + 86 * Math.cos(a) - 3, 348 + 86 * Math.sin(a), k); }).join('')}
        <path class="a" d="M150 332 l-8 -6 M150 346 l-10 0 M150 360 l-8 6" fill="none" stroke="var(--red)" stroke-width="2.6" stroke-linecap="round" style="--d:2s"/>
        <g class="a pop box" style="--d:2.4s">${T(180, 484, 30, 'MIND BLOCKED', { f: VIO, w: 800, ls: 2 })}</g>`;
      })(),
    },
    // 7 — the party: an elegant gala, lights on, then lights out
    {
      dur: 5.4, caps: [{ at: 0, text: 'At a glittering gala, the lights go out,' }, { at: 2.9, text: 'and he commits *the perfect crime.*' }],
      svg: (() => {
        const outfits = ['#1f2a44', '#7a1f3d', '#24473a', '#2b2b33', '#5a2e6b', '#1f2a44', '#7a1f3d', '#24473a', '#2b2b33'];
        const guests = outfits.map((c, k) => {
          const x = 36 + k * 36, y = 398 + (k % 2) * 4, tall = k % 2 ? 1.0 : 1.1;
          return `<g class="a" style="--d:${.5 + k * .08}s"><g transform="translate(${x} ${y + 30})">${fig(tall * 1.45, c)}</g><g transform="translate(${x + 11} ${y + 12})"><path d="M-3 -7 h6 l-1 6 q-2 2 -4 0z" fill="oklch(90% .06 85)" stroke="var(--ink)" stroke-width=".8"/><line y1="-1" y2="5" stroke="var(--ink)" stroke-width=".8"/></g></g>`;
        }).join('');
        const arms = [-120, -70, -30, 30, 70, 120].map((dx, k) => `<path d="M180 150 Q${180 + dx * .6} ${176} ${180 + dx} ${166}" fill="none" stroke="#c9a24a" stroke-width="3" stroke-linecap="round"/><circle class="glow" style="animation-delay:${k * .2}s" cx="${180 + dx}" cy="160" r="6" fill="#ffe7a3"/>`).join('');
        return `
        <rect class="a" x="0" y="110" width="360" height="330" fill="oklch(30% .06 20)" style="--d:.1s"/>
        <g class="a" style="--d:.2s">${[40, 150, 210, 320].map((x) => `<rect x="${x - 18}" y="200" width="36" height="170" rx="18" fill="oklch(40% .08 250)" stroke="#c9a24a" stroke-width="2.4"/>`).join('')}</g>
        <rect class="a" x="0" y="400" width="360" height="76" fill="oklch(24% .03 50)" style="--d:.1s"/>
        <g class="a" style="--d:.3s"><circle cx="180" cy="168" r="66" fill="#ffe7a3" fill-opacity=".22"/><line x1="180" y1="110" x2="180" y2="150" stroke="#c9a24a" stroke-width="3"/><circle cx="180" cy="152" r="8" fill="#c9a24a"/>${arms}</g>
        ${guests}
        <g class="a" style="--d:.9s"><rect x="140" y="414" width="80" height="12" rx="3" fill="oklch(50% .08 60)"/><rect x="150" y="426" width="6" height="30" fill="oklch(50% .08 60)"/><rect x="204" y="426" width="6" height="30" fill="oklch(50% .08 60)"/></g>
        <g opacity=".74"><rect class="lightsout" style="--t:5.4s;--d:0s" x="0" y="0" width="360" height="640" fill="oklch(10% .02 280)"/></g>
        <g class="a" style="--d:3.2s">${[[60, 330], [100, 370], [150, 340], [210, 330], [250, 372], [300, 340], [90, 300], [270, 300]].map(([x, y], i) => `<circle class="glow" style="animation-delay:${i * .15}s" cx="${x}" cy="${y}" r="3" fill="oklch(92% .02 85)"/>`).join('')}</g>
        <g class="a pop box" style="--d:3.9s"><g class="fadeTo" style="animation-duration:.5s;animation-delay:4.5s"><polygon points="${Array.from({ length: 16 }, (_, k) => { const a = k * Math.PI / 8, r = k % 2 ? 24 : 58; return `${(180 + r * Math.cos(a)).toFixed(1)},${(300 + r * Math.sin(a)).toFixed(1)}`; }).join(' ')}" fill="#fff"/></g></g>
        <g class="a pop box" style="--d:2.6s">${T(180, 130, 34, 'LIGHTS OUT', { f: '#fff', w: 800, ls: 3 })}</g>`;
      })(),
    },
    // 8 — Powell reads Reich across an interrogation table (closed front panel hides their lower bodies: an open table with busts on it read as legless people standing on the table)
    {
      dur: 4.2, caps: [{ at: 0, text: 'Police chief *Lincoln Powell,* a telepath himself,' }, { at: 2.8, text: 'knows exactly who did it.' }],
      svg: `
        <line class="a" x1="180" y1="100" x2="180" y2="170" stroke="var(--ink)" stroke-width="2" style="--d:.1s"/>
        <path class="a" d="M156 170 H204 L216 180 H144Z" fill="#46505a" stroke="var(--ink)" stroke-width="1.6" style="--d:.1s"/>
        <polygon class="a" points="150,180 210,180 290,400 70,400" fill="#f6d98a" fill-opacity=".28" style="--d:.5s"/>
        <g class="a" style="--d:.3s">${person(96, 368, 1.5, VIO)}</g>
        <g class="a" style="--d:.5s">${person(264, 368, 1.5, 'var(--red)')}</g>
        <g class="a" style="--d:.2s"><rect x="50" y="388" width="260" height="14" rx="3" fill="oklch(56% .05 60)" stroke="var(--ink)" stroke-width="1.6"/><rect x="60" y="402" width="240" height="52" fill="oklch(46% .05 60)" stroke="var(--ink)" stroke-width="1.6"/><path d="M180 406 V450" stroke="var(--ink)" stroke-width="1" opacity=".35"/></g>
        ${waves(132, 346, 3, 14, 16, 1)}
        <path class="draw" pathLength="100" style="--len:100;--d:1.7s;--t:1s" d="M180 346 H232" fill="none" stroke="${VIO}" stroke-width="2.4" stroke-dasharray="5 5" stroke-linecap="round"/>
        <g class="a pop box" style="--d:0.8s">${T(96, 488, 22, 'POWELL', { f: VIO, w: 800, ls: 2 })}</g>
        <g class="a pop box" style="--d:1.1s">${T(264, 488, 22, 'REICH', { f: 'var(--red)', w: 800, ls: 2 })}</g>`,
    },
    // 9 — telepathic evidence is rejected in court
    {
      dur: 4.4, caps: [{ at: 0, text: 'But a mind-read is not proof:' }, { at: 2.2, text: 'telepathic evidence is *inadmissible* in court.' }],
      svg: `
        <g class="a" style="--d:.2s"><rect x="30" y="410" width="300" height="60" rx="6" fill="oklch(48% .05 60)" stroke="var(--ink)" stroke-width="2"/><rect x="22" y="398" width="316" height="16" rx="4" fill="oklch(40% .05 60)" stroke="var(--ink)" stroke-width="2"/></g>
        <g class="a pop box" style="--d:.5s">
          <rect x="84" y="130" width="192" height="250" rx="6" fill="#fbf8f1" stroke="var(--ink)" stroke-width="2"/>
          ${T(180, 160, 9.5, 'TELEPATHIC EVIDENCE', { f: 'var(--ink-soft)', ls: 2, w: 700 })}
          <circle cx="132" cy="214" r="8" fill="${VIO}"/><path d="M148 198 Q166 214 148 230 M160 188 Q186 214 160 240" fill="none" stroke="${VIO}" stroke-width="3.4" stroke-linecap="round"/>
          <rect x="116" y="258" width="128" height="8" rx="4" fill="oklch(78% .012 75)"/><rect x="116" y="276" width="104" height="8" rx="4" fill="oklch(86% .012 75)"/><rect x="116" y="294" width="120" height="8" rx="4" fill="oklch(78% .012 75)"/>
        </g>
        <g class="a pop box" style="--d:2.4s"><g transform="rotate(-12 180 330)"><rect x="94" y="304" width="172" height="48" rx="6" fill="none" stroke="var(--red)" stroke-width="4"/>${T(180, 337, 20, 'INADMISSIBLE', { f: 'var(--red)', w: 800, ls: 2 })}</g></g>
        <g class="shake" style="animation-delay:2.4s"><g transform="translate(298 392) rotate(-24)"><rect x="-5" y="-4" width="9" height="72" rx="3" fill="oklch(42% .06 60)" transform="translate(0 -62)"/><rect x="-24" y="-8" width="48" height="18" rx="3" fill="oklch(36% .06 60)" stroke="var(--ink)" stroke-width="1.6" transform="translate(0 -66)"/></g></g>`,
    },
    // 10 — the race
    {
      dur: 4.4, caps: [{ at: 0, text: 'Both men race across the solar system' }, { at: 2.6, text: 'to find *the only witness.*' }],
      svg: `
        <circle class="a" cx="180" cy="300" r="9" fill="#f1b83f" style="--d:.1s"/>
        ${[50, 96, 142].map((r, i) => `<circle class="draw" pathLength="100" style="--len:100;--d:${.1 + i * .12}s;--t:1s" cx="180" cy="300" r="${r}" fill="none" stroke="oklch(45% .01 75 / .5)"/>`).join('')}
        <path class="draw" pathLength="100" style="--len:100;--d:.8s;--t:2.4s" d="M40 430 Q110 170 296 220" fill="none" stroke="var(--red)" stroke-width="2.6" stroke-linecap="round"/>
        <path class="trailhead" pathLength="100" style="--d:.8s;--t:2.4s" d="M40 430 Q110 170 296 220" fill="none" stroke="var(--red)" stroke-width="11" stroke-linecap="round" stroke-dasharray="0.01 300"/>
        <path class="draw" pathLength="100" style="--len:100;--d:1.1s;--t:2.4s" d="M50 150 Q250 440 296 220" fill="none" stroke="${VIO}" stroke-width="2.6" stroke-linecap="round"/>
        <path class="trailhead" pathLength="100" style="--d:1.1s;--t:2.4s" d="M50 150 Q250 440 296 220" fill="none" stroke="${VIO}" stroke-width="11" stroke-linecap="round" stroke-dasharray="0.01 300"/>
        <g class="a pop box" style="--d:3.4s"><circle class="halo" cx="296" cy="220" r="12" fill="var(--accent)"/><circle cx="296" cy="220" r="12" fill="var(--accent)" stroke="#fff" stroke-width="2.4"/>${T(296, 226, 16, '?', { f: '#fff', w: 800 })}</g>
        ${T(26, 480, 18, 'REICH', { a: 'start', f: 'var(--red)', w: 800, ls: 2, c: 'a', st: '--d:1.2s' })}
        ${T(26, 148, 18, 'POWELL', { a: 'start', f: VIO, w: 800, ls: 2, c: 'a', st: '--d:1.4s' })}`,
    },
    // 10b — the anti-hero, as Powell reads him
    {
      dur: 6.2, caps: [{ at: 0, text: 'The story follows the killer,' }, { at: 2.2, text: 'a Byronic, Machiavellian *anti-hero.*' }, { at: 4.4, text: 'Powell’s reading: *an embryonic megalomaniac.*' }],
      svg: `
        <defs><linearGradient id="dm-ahg" x1="0" x2="1"><stop offset="0" stop-color="${VIO}"/><stop offset=".5" stop-color="#8a8a93"/><stop offset="1" stop-color="#1c1c22"/></linearGradient></defs>
        <polygon class="a" points="150,120 210,120 270,372 90,372" fill="#ffe7a3" fill-opacity=".35" style="--d:.2s"/><ellipse class="a" cx="180" cy="374" rx="84" ry="9" fill="var(--ink)" fill-opacity=".18" style="--d:.3s"/>
        <g class="a" style="--d:.5s">${person(180, 310, 2.4, 'var(--red)')}</g>
        <g class="a pop box" style="--d:1.0s">${T(30, 188, 17, 'BYRONIC', { a: 'start', f: 'var(--ink)', w: 800, ls: 2 })}</g>
        <g class="a pop box" style="--d:1.3s">${T(330, 212, 17, 'MACHIAVELLIAN', { a: 'end', f: 'var(--ink)', w: 800, ls: 2 })}</g>
        <g class="a pop box" style="--d:1.6s">${T(30, 258, 17, 'PARANOID', { a: 'start', f: 'var(--ink)', w: 800, ls: 2 })}</g>
        <g class="a pop box" style="--d:1.9s">${T(330, 290, 17, 'RUTHLESS', { a: 'end', f: 'var(--ink)', w: 800, ls: 2 })}</g>
        <g class="a pop box" style="--d:2.2s">${T(30, 328, 17, 'FRACTURED', { a: 'start', f: 'var(--ink)', w: 800, ls: 2 })}</g>
        <g class="a pop box" style="--d:4.6s"><rect x="56" y="386" width="248" height="32" rx="8" fill="var(--red)"/>${T(180, 407, 12, 'EMBRYONIC MEGALOMANIAC', { f: '#fff', w: 800, ls: 1.5 })}</g>
        <g class="a" style="--d:2.8s"><rect x="40" y="466" width="280" height="12" rx="6" fill="url(#dm-ahg)"/>${T(44, 498, 10, 'HERO', { f: 'var(--ink-soft)', ls: 2, w: 700, a: 'start' })}${T(316, 498, 10, 'VILLAIN', { f: 'var(--ink-soft)', ls: 2, w: 700, a: 'end' })}</g>`,
    },
    // 11 — wrap-up
    {
      dur: 4.2, caps: [{ at: 0, text: 'A thriller where *the crime comes first,*' }, { at: 2.4, text: 'and *the mind is the battlefield.*' }],
      svg: `
        ${T(180, 150, 13, 'A MURDER IN THE MIND', { f: 'var(--accent)', ls: 4, w: 700, c: 'a' })}
        ${T(180, 200, 28, 'THE DEMOLISHED', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        ${T(180, 252, 44, 'MAN', { f: 'var(--ink)', w: 800, ls: 6, c: 'a', st: '--d:.35s' })}
        ${T(180, 286, 12, 'ALFRED BESTER · 1953', { f: 'var(--ink-soft)', ls: 3, c: 'a', st: '--d:.5s' })}
        ${T(180, 382, 20, 'CAN YOU HIDE A SECRET', { f: VIO, w: 800, ls: 1.5, c: 'a', st: '--d:1.20s' })}
        ${T(180, 412, 20, 'FROM OTHERS, AND FROM', { f: VIO, w: 800, ls: 1.5, c: 'a', st: '--d:1.55s' })}
        ${T(180, 442, 20, 'YOUR OWN CONSCIENCE?', { f: VIO, w: 800, ls: 1.5, c: 'a', st: '--d:1.90s' })}`,
    },
  ];

  /* ================= Tiger! Tiger! / The Stars My Destination (Alfred Bester, 1956) ================= */
  const TG = '#ff8a2a', TGD = '#1a1410';
  // The Vorga: the same ship as elsewhere, with its name painted on the hull
  const vorga = (x, y, s, label = 'VORGA') => spaceship(x, y, s, { label, hull: '#e3dccb', accent: '#c25a3a', glow: '#ffb347' });
  const flame = (x, y, s, d) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="glow" style="animation-delay:${d}s" d="M0 0 C-18 -18 -12 -40 0 -64 C4 -44 20 -30 14 -12 C12 -4 6 0 0 0Z" fill="${TG}"/><path d="M0 0 C-8 -10 -5 -22 1 -34 C5 -24 10 -16 6 -8Z" fill="#ffd27a"/></g>`;
  // tapered tattoo stripe (a brush stroke): thick at (x0,y0), pointed at (x2,y2), bent through control (cx,cy)
  const tgStripe = ([x0, y0, cx, cy, x2, y2, w]) => {
    const L1 = [], R1 = [];
    for (let k = 0; k <= 10; k++) {
      const t = k / 10, u = 1 - t;
      const px = u * u * x0 + 2 * u * t * cx + t * t * x2, py = u * u * y0 + 2 * u * t * cy + t * t * y2;
      const tx = 2 * u * (cx - x0) + 2 * t * (x2 - cx), ty = 2 * u * (cy - y0) + 2 * t * (y2 - cy), n = Math.hypot(tx, ty) || 1;
      const hw = w / 2 * Math.pow(u, .7);
      L1.push(`${(px - ty / n * hw).toFixed(1)} ${(py + tx / n * hw).toFixed(1)}`); R1.push(`${(px + ty / n * hw).toFixed(1)} ${(py - tx / n * hw).toFixed(1)}`);
    }
    return `M${L1.join(' L')} L${R1.reverse().join(' L')}Z`;
  };
  // Foyle's tiger mask: vertical bars down the forehead, long sweeps across the cheeks (mirrored), nothing on the jaw
  const TG_STRIPES = (() => {
    const half = [[163, 190, 160, 208, 170, 224, 8], [146, 196, 142, 214, 157, 228, 7], [110, 238, 126, 234, 142, 246, 8],
      [108, 264, 134, 262, 162, 284, 11], [110, 288, 132, 288, 158, 306, 10], [120, 310, 136, 312, 154, 322, 8]];
    const mir = ([x0, y0, cx, cy, x2, y2, w]) => [360 - x0, y0, 360 - cx, cy, 360 - x2, y2, w];
    return [[180, 188, 186, 200, 181, 216, 9], ...half.flatMap((h) => [h, mir(h)])];
  })();
  const TIGER = [
    // 0 — hook: a question the whole reel answers
    {
      dur: 4.6, dark: true, caps: [{ at: 0, text: 'A nobody, stranded in space,' }, { at: 1.6, text: 'swears to *burn it all down.*' }],
      svg: `
        ${[[50, 150], [300, 120], [320, 330], [60, 450], [250, 470], [180, 90]].map(([x, y], i) => `<circle class="a glow" style="--d:${i * .2}s" cx="${x}" cy="${y}" r="2" fill="#fff"/>`).join('')}
        ${T(180, 176, 38, 'A NOBODY,', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        ${T(180, 214, 26, 'STRANDED IN SPACE,', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.6s' })}
        <g class="a pop box" style="--d:1.5s">${T(180, 290, 30, 'SWEARS TO BURN', { f: TG, w: 800, ls: 2 })}${T(180, 328, 30, 'IT ALL DOWN.', { f: TG, w: 800, ls: 2 })}</g>
        <g class="a pop box" style="--d:2.9s">${T(180, 430, 34, 'WHAT HAPPENS?', { f: '#fff', w: 800, ls: 2 })}</g>`,
    },
    // 1 — title card
    {
      dur: 2.2, cap: 'Alfred Bester’s *Tiger! Tiger!*',
      svg: `
        <g class="a pop box" style="--d:.2s">
          <rect x="102" y="150" width="156" height="226" rx="7" fill="#fff" stroke="var(--border)" stroke-width="1.5"/>
          <rect x="113" y="161" width="134" height="204" rx="3" fill="${TGD}"/>
          <g stroke="${TG}" stroke-width="7" stroke-linecap="round" fill="none"><path d="M128 168 L150 214"/><path d="M158 164 L176 206"/><path d="M190 164 L204 202"/><path d="M222 168 L232 204"/></g>
          ${T(180, 268, 20, 'TIGER!', { f: '#fff', w: 800, ls: 3 })}
          ${T(180, 292, 20, 'TIGER!', { f: TG, w: 800, ls: 3 })}
          ${T(180, 330, 8, 'THE STARS MY', { f: 'oklch(90% .02 75)', ls: 3 })}
          ${T(180, 344, 8, 'DESTINATION', { f: 'oklch(90% .02 75)', ls: 3 })}
          ${T(180, 358, 8, 'ALFRED BESTER', { f: 'oklch(80% .02 75)', ls: 3 })}
        </g>`,
    },
    // 1 — jaunting: hopping across rooftops by thought
    {
      dur: 6.0, caps: [{ at: 0, text: 'In this future, people can *teleport,*' }, { at: 3.6, text: 'but never across *empty space.*' }],
      svg: `
        ${T(30, 112, 26, 'JAUNTING', { a: 'start', f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.3s' })}
        <g class="a" style="--d:.2s"><line x1="20" y1="420" x2="340" y2="420" stroke="var(--ink)" stroke-width="2"/>
          ${[[30, 60, 80], [140, 60, 110], [250, 70, 70]].map(([x, w, h]) => `<rect x="${x}" y="${420 - h}" width="${w}" height="${h}" fill="oklch(86% .012 75)" stroke="var(--ink)" stroke-width="1.6"/>${[0, 1].map((r) => [0, 1].map((c) => `<rect x="${x + 10 + c * 26}" y="${420 - h + 12 + r * 24}" width="12" height="12" fill="oklch(88% .09 85)"/>`).join('')).join('')}`).join('')}</g>
        <polygon class="a" style="--d:0.9s" points="80.0,310.0 66.9,314.0 70.0,327.3 60.0,318.0 50.0,327.3 53.1,314.0 40.0,310.0 53.1,306.0 50.0,292.7 60.0,302.0 70.0,292.7 66.9,306.0" fill="${TG}" fill-opacity=".45"/>
        <polygon class="a" style="--d:1.9s" points="190.0,282.0 176.9,286.0 180.0,299.3 170.0,290.0 160.0,299.3 163.1,286.0 150.0,282.0 163.1,278.0 160.0,264.7 170.0,274.0 180.0,264.7 176.9,278.0" fill="${TG}" fill-opacity=".45"/>
        <polygon class="a" style="--d:3.4s" points="305.0,322.0 291.9,326.0 295.0,339.3 285.0,330.0 275.0,339.3 278.1,326.0 265.0,322.0 278.1,318.0 275.0,304.7 285.0,314.0 295.0,304.7 291.9,318.0" fill="${TG}" fill-opacity=".45"/>
        <g class="a" style="--d:.5s"><g class="fadeTo" style="animation-duration:.3s;animation-delay:1.5s"><g transform="translate(60 340)">${fig(1.2, TG)}</g></g></g>
        <path class="draw" pathLength="100" style="--len:100;--d:1s;--t:.9s" d="M64 292 Q116 190 166 266" fill="none" stroke="${TG}" stroke-width="3" stroke-dasharray="5 7" stroke-linecap="round"/>
        <g class="a pop box" style="--d:1.9s"><g class="fadeTo" style="animation-duration:.3s;animation-delay:3.1s"><g transform="translate(170 310)">${fig(1.2, TG)}</g></g></g>
        <path class="draw" pathLength="100" style="--len:100;--d:2.5s;--t:.9s" d="M174 262 Q232 170 284 296" fill="none" stroke="${TG}" stroke-width="3" stroke-dasharray="5 7" stroke-linecap="round"/>
        <g class="a pop box" style="--d:3.4s"><g transform="translate(285 350)">${fig(1.2, TG)}</g></g>
        <path class="draw" pathLength="100" style="--len:100;--d:4s;--t:.9s" d="M290 298 Q330 190 244 150" fill="none" stroke="var(--red)" stroke-width="3" stroke-dasharray="5 7" stroke-linecap="round"/>
        <g class="a" style="--d:4s">${[[70, 170], [130, 140], [300, 130], [190, 112]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="var(--ink-soft)"/>`).join('')}</g>
        <g class="a pop box" style="--d:4.9s"><circle cx="244" cy="150" r="16" fill="#fff" stroke="var(--red)" stroke-width="3.4"/><path d="M235 141 L253 159 M253 141 L235 159" stroke="var(--red)" stroke-width="3.4" stroke-linecap="round"/></g>
        <g class="a pop box" style="--d:5.0s">${T(330, 150, 15, 'NOT IN', { a: 'end', f: 'var(--red)', w: 800, ls: 2 })}${T(330, 168, 15, 'SPACE', { a: 'end', f: 'var(--red)', w: 800, ls: 2 })}</g>`,
    },
    // 2 — meet Gully Foyle: the nobody
    {
      dur: 4.0, caps: [{ at: 0, text: 'Meet Gully Foyle: crude, uneducated,' }, { at: 2.3, text: 'a crewman *nobody would miss.*' }],
      svg: `<g transform="translate(0 66)">
        <g class="a pop box" style="--d:.2s"><rect x="50" y="150" width="260" height="190" rx="14" fill="#fff" stroke="var(--ink)" stroke-width="2"/><path d="M50 164 a14 14 0 0 1 14 -14 H296 a14 14 0 0 1 14 14 V186 H50Z" fill="var(--ink)"/>${T(70, 174, 10, 'SPACE CREW · ID', { f: '#fff', w: 700, ls: 2, a: 'start' })}</g>
        <g class="a" style="--d:.7s"><rect x="68" y="204" width="76" height="92" rx="8" fill="oklch(90% .01 75)" stroke="var(--border)" stroke-width="1.5"/>${person(106, 244, 1.2, 'oklch(62% .02 60)')}</g>
        <g class="a" style="--d:1.1s">${T(160, 224, 15, 'GULLY FOYLE', { a: 'start', w: 800 })}</g>
        <g class="a" style="--d:1.5s">${T(160, 250, 11, 'RANK    crewman', { a: 'start', f: 'var(--ink-soft)', ls: 1 })}</g>
        <g class="a" style="--d:1.9s">${T(160, 272, 11, 'SCHOOLING    none', { a: 'start', f: 'var(--ink-soft)', ls: 1 })}</g>
        <g class="a" style="--d:2.3s">${T(160, 294, 11, 'SKILLS    none', { a: 'start', f: 'var(--ink-soft)', ls: 1 })}</g>
        <g class="a" style="--d:3.1s">${T(160, 316, 11, 'NOTES    forgettable', { a: 'start', f: 'var(--ink-soft)', ls: 1 })}</g></g>`,
    },
    // 3 — stranded on the Nomad; the Vorga flies past (dark)
    {
      dur: 6.4, dark: true, caps: [{ at: 0, text: 'Left to die on a wrecked ship, Foyle watches' }, { at: 3.2, text: 'the ship *Vorga* sail past, *ignoring him.*' }],
      svg: `
        <defs><clipPath id="tg-port"><circle cx="180" cy="250" r="92"/></clipPath></defs>
        ${[1, 2, 3, 4, 5, 6].map((m) => `<g class="a" style="--d:${(.3 + (m - 1) * .55).toFixed(2)}s">${m < 6 ? `<g class="fadeTo" style="animation-duration:.15s;animation-delay:.55s">` : '<g>'}${T(180, 124, 26, 'MONTH ' + m, { f: m === 6 ? TG : 'oklch(92% .02 75)', w: 800, ls: 3 })}</g></g>`).join('')}
        <circle class="a" cx="180" cy="250" r="92" fill="oklch(12% .02 260)" style="--d:.2s"/>
        <g clip-path="url(#tg-port)">
          ${[[120, 190], [150, 300], [220, 205], [250, 290], [190, 330], [140, 240], [230, 250]].map(([x, y], i) => `<circle class="a glow" style="--d:${.4 + i * .1}s" cx="${x}" cy="${y}" r="1.6" fill="#fff"/>`).join('')}
          <g class="squad" style="--tx:420px;--ty:0px;animation-delay:1.6s;animation-duration:3.8s;animation-timing-function:linear"><g class="a" style="--d:1.4s">${vorga(-90, 250, .78)}</g></g>
        </g>
        <circle class="a" cx="180" cy="250" r="92" fill="none" stroke="#6b7885" stroke-width="10" style="--d:.2s"/>
        <circle class="a" cx="180" cy="250" r="97" fill="none" stroke="#2c333b" stroke-width="2" style="--d:.2s"/>
        <g class="a" style="--d:.4s"><rect x="40" y="440" width="280" height="6" fill="oklch(30% .02 250)"/></g>
        <g class="a" style="--d:.7s"><g transform="translate(150 440)">${fig(1.5, TG)}</g></g>
        <g class="a pop box" style="--d:4.6s">${T(180, 506, 36, 'IGNORED.', { f: 'var(--red)', w: 800, ls: 3 })}</g>`,
    },
    // 4 — the tiger mask and the vow (dark)
    {
      dur: 4.6, dark: true, caps: [{ at: 0, text: 'Branded with a tiger mask by a cult,' }, { at: 2.6, text: 'he swears *revenge.*' }],
      svg: `
        ${[[70, 150], [290, 140], [50, 300], [320, 320], [100, 440], [270, 450], [180, 100]].map(([x, y], i) => `<circle class="a glow" style="--d:${i * .2}s" cx="${x}" cy="${y}" r="2.4" fill="${TG}"/>`).join('')}
        <g class="a" style="--d:.2s"><circle cx="180" cy="260" r="66" fill="oklch(34% .03 50)"/><path d="M84 450 Q84 340 180 322 Q276 340 276 450Z" fill="oklch(34% .03 50)"/></g>
        <circle class="halo" style="animation-delay:1.3s" cx="180" cy="260" r="70" fill="none" stroke="${TG}" stroke-width="3"/>
        <defs><clipPath id="tg-head"><circle cx="180" cy="260" r="66"/></clipPath></defs>
        <g clip-path="url(#tg-head)">${TG_STRIPES.map((st, i) => `<path class="a" style="--d:${(.7 + i * .09).toFixed(2)}s" d="${tgStripe(st)}" fill="${TG}"/>`).join('')}</g>
        ${T(180, 240, 12, 'NOMAD', { f: TG, w: 800, ls: 3, c: 'a', st: '--d:2.0s' })}
                <g class="a pop box" style="--d:2.8s">${T(180, 506, 44, 'REVENGE.', { f: TG, w: 800, ls: 3 })}</g>`,
    },
    // 5 — self-taught: from crewman to dandy
    {
      dur: 5.0, caps: [{ at: 0, text: 'He teaches himself everything,' }, { at: 2.6, text: 'then storms high society *in disguise.*' }],
      svg: `
        <g class="a" style="--d:.2s"><line x1="24" y1="402" x2="336" y2="402" stroke="var(--ink)" stroke-width="2"/></g>
        <g class="a" style="--d:.2s"><g transform="translate(66 401)" opacity=".3">${fig(1.7, 'oklch(58% .02 60)')}</g><g class="fadeTo" style="animation-duration:.6s;animation-delay:3.2s"><g transform="translate(66 401)">${fig(1.7, 'oklch(58% .02 60)')}</g></g></g>
        ${[[0, 70, 'oklch(62% .12 30)'], [1, 56, 'oklch(66% .1 250)'], [2, 64, 'oklch(70% .12 150)'], [3, 50, TG]].map(([k, w, c]) => `<g class="a pop box" style="--d:${1 + k * .5}s"><rect x="${180 - w / 2}" y="${382 - k * 20}" width="${w}" height="18" rx="3" fill="${c}" stroke="var(--ink)" stroke-width="1.6"/><line x1="${180 - w / 2 + 8}" y1="${391 - k * 20}" x2="${180 + w / 2 - 8}" y2="${391 - k * 20}" stroke="var(--ink)" stroke-width="1.4" stroke-opacity=".5"/></g>`).join('')}
        <g class="a pop box" style="--d:3.4s"><g transform="translate(294 401)">${fig(1.7, TG)}</g><rect x="280" y="348" width="28" height="5" rx="2.5" fill="var(--ink)"/><rect x="285" y="328" width="18" height="22" rx="2" fill="var(--ink)"/><rect x="285" y="343" width="18" height="3.5" fill="${TG}"/></g>
        <g class="a" style="--d:.5s">${T(180, 448, 26, 'CREWMAN', { f: 'oklch(50% .02 60)', w: 800, ls: 3 })}</g>
        <path class="draw" pathLength="100" style="--len:100;--d:3s;--t:.4s" d="M96 441 L264 441" fill="none" stroke="var(--red)" stroke-width="3.4" stroke-linecap="round"/>
        <g class="a pop box" style="--d:3.6s">${T(180, 492, 38, 'FOURMYLE', { f: TG, w: 800, ls: 3 })}</g>`,
    },
    // 6 — hunting the crew
    {
      dur: 4.6, caps: [{ at: 0, text: 'One by one, he hunts the Vorga’s crew' }, { at: 2.8, text: 'and the *Presteign dynasty* behind them.' }],
      svg: `
        <g class="a" style="--d:.2s">${vorga(180, 84, .3, '')}</g>
        ${T(180, 122, 20, 'THE VORGA CREW', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.3s' })}
        ${[0, 1, 2].map((k) => `<g class="a" style="--d:${.6 + k * .4}s"><rect x="60" y="${150 + k * 90}" width="240" height="70" rx="10" fill="#fff" stroke="var(--ink)" stroke-width="2"/>${person(100, 192 + k * 90, .8, 'oklch(60% .02 60)')}<rect x="136" y="${170 + k * 90}" width="100" height="8" rx="4" fill="oklch(78% .01 75)"/><rect x="136" y="${190 + k * 90}" width="70" height="8" rx="4" fill="oklch(86% .01 75)"/></g>
        <g class="a pop box" style="--d:${2 + k * .8}s"><path d="M254 ${170 + k * 90} L284 ${200 + k * 90} M284 ${170 + k * 90} L254 ${200 + k * 90}" stroke="var(--red)" stroke-width="5" stroke-linecap="round"/></g>`).join('')}
        <g class="a pop box" style="--d:3.5s">${T(180, 462, 32, 'PRESTEIGN', { f: TG, w: 800, ls: 3 })}</g>`,
    },
    // 7 — PyrE
    {
      dur: 4.4, dark: true, caps: [{ at: 0, text: 'The Nomad carried *PyrE,*' }, { at: 2.6, text: 'a secret that could decide the war.' }],
      svg: `
        ${[[40, 140], [300, 110], [330, 300], [50, 430], [280, 440], [180, 90]].map(([x, y], i) => `<circle class="a glow" style="--d:${i * .15}s" cx="${x}" cy="${y}" r="1.8" fill="#fff"/>`).join('')}
        <circle class="halo" style="animation-delay:.9s" cx="180" cy="290" r="60" fill="${TG}" fill-opacity=".25"/>
        <circle class="halo" style="animation-delay:1.7s" cx="180" cy="290" r="60" fill="${TG}" fill-opacity=".25"/>
        <g class="a pop box" style="--d:.5s"><circle cx="180" cy="290" r="40" fill="${TG}"/><circle cx="180" cy="290" r="26" fill="#ffd27a"/><circle cx="180" cy="290" r="12" fill="#fff"/></g>
        <g class="a" style="--d:1.6s"><circle cx="60" cy="290" r="20" fill="oklch(78% .1 55)"/><circle cx="300" cy="290" r="9" fill="oklch(66% .05 250)"/><circle cx="318" cy="268" r="6" fill="oklch(66% .05 250)"/></g>
        <path class="draw" pathLength="100" style="--len:100;--d:2s;--t:.8s" d="M84 290 L136 290" fill="none" stroke="#fff" stroke-width="2.4" stroke-dasharray="4 6" stroke-linecap="round"/>
        <path class="draw" pathLength="100" style="--len:100;--d:2.2s;--t:.8s" d="M224 290 L290 290" fill="none" stroke="#fff" stroke-width="2.4" stroke-dasharray="4 6" stroke-linecap="round"/>
        <g class="a pop box" style="--d:1s">${T(180, 392, 44, 'PyrE', { f: TG, w: 800, ls: 3 })}</g>`,
    },
    // 8 — the hunter is hunted: both sides of the war want PyrE, only Foyle knows where the Nomad is
    {
      dur: 5.0, caps: [{ at: 0, text: 'Now *everyone* hunts him,' }, { at: 2.6, text: 'because only *Foyle* knows where the *PyrE* is.' }],
      svg: `
        ${T(180, 112, 22, 'THE HUNTER,', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.1s' })}
        <g class="a pop box" style="--d:.5s">${T(180, 152, 36, 'HUNTED', { f: TG, w: 800, ls: 4 })}</g>
        <g class="a" style="--d:.8s"><circle cx="180" cy="352" r="56" fill="none" stroke="${TG}" stroke-width="1.4" stroke-dasharray="3 6"/></g>
        <g class="a" style="--d:.7s">${person(180, 380, 1.3, TG)}</g>
        ${[['PRESTEIGN', 180, 212, 'M180 222 V288'], ['INNER PLANETS', 84, 486, 'M96 470 L136 408'], ['OUTER SATELLITES', 276, 486, 'M264 470 L224 408']].map(([n, x, y, d], i) => `${T(x, y, 11, n, { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: `--d:${(1.1 + i * .3).toFixed(1)}s` })}<path class="draw" pathLength="100" style="--len:100;--d:${(1.5 + i * .3).toFixed(1)}s;--t:.9s" d="${d}" fill="none" stroke="var(--red)" stroke-width="2.6" stroke-linecap="round"/>`).join('')}
        ${pill(180, 258, 0, 0, TG, 'PyrE', { d: 3.2, pop: 1 })}`,
    },
    // 9 — open question: what will revenge cost him? (no ending)
    {
      dur: 5.4, dark: true, caps: [{ at: 0, text: 'Revenge turned a nobody into somebody.' }, { at: 2.8, text: '*But what will it cost him?*' }],
      svg: `
        ${[[50, 150], [300, 130], [40, 330], [326, 360], [90, 440], [270, 460]].map(([x, y], i) => `<circle class="a glow" style="--d:${i * .2}s" cx="${x}" cy="${y}" r="2" fill="#fff"/>`).join('')}
        ${T(180, 124, 24, 'WHAT WILL', { f: '#fff', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        <g class="a pop box" style="--d:.6s">${T(180, 178, 46, 'REVENGE', { f: TG, w: 800, ls: 4 })}</g>
        ${T(180, 222, 30, 'COST HIM?', { f: '#fff', w: 800, ls: 3, c: 'a', st: '--d:2.9s' })}
        <g transform="translate(180 372) scale(.62) translate(-180 -260)">
          <g class="a" style="--d:1.0s"><circle cx="180" cy="260" r="66" fill="oklch(34% .03 50)"/><path d="M84 450 Q84 340 180 322 Q276 340 276 450Z" fill="oklch(34% .03 50)"/></g>
          <defs><clipPath id="tg-head2"><circle cx="180" cy="260" r="66"/></clipPath></defs>
          <g class="a" style="--d:1.6s"><g class="glow"><g clip-path="url(#tg-head2)">${TG_STRIPES.map((st) => `<path d="${tgStripe(st)}" fill="${TG}"/>`).join('')}</g>${T(180, 240, 12, 'NOMAD', { f: TG, w: 800, ls: 3 })}</g></g>
        </g>`,
    },
    // 10 — wrap-up
    {
      dur: 5.2, caps: [{ at: 0, text: 'A space-age *Count of Monte Cristo,*' }, { at: 2.7, text: 'and a *proto-cyberpunk* classic.' }],
      svg: `
        ${T(180, 150, 13, 'A REVENGE ODYSSEY', { f: 'var(--accent)', ls: 4, w: 700, c: 'a' })}
        ${T(180, 206, 36, 'TIGER!', { f: 'var(--ink)', w: 800, ls: 4, c: 'a', st: '--d:.2s' })}
        ${T(180, 252, 36, 'TIGER!', { f: 'var(--accent)', w: 800, ls: 4, c: 'a', st: '--d:.35s' })}
        ${T(180, 286, 12, 'ALFRED BESTER · 1956', { f: 'var(--ink-soft)', ls: 3, c: 'a', st: '--d:.5s' })}
        ${T(180, 382, 20, 'WHERE DOES A JOURNEY', { f: 'var(--accent)', w: 800, ls: 1.5, c: 'a', st: '--d:1.20s' })}
        ${T(180, 412, 20, 'THAT STARTS AS PURE', { f: 'var(--accent)', w: 800, ls: 1.5, c: 'a', st: '--d:1.55s' })}
        ${T(180, 442, 20, 'REVENGE END?', { f: 'var(--accent)', w: 800, ls: 1.5, c: 'a', st: '--d:1.90s' })}`,
    },
  ];

  /* ================= A Wizard of Earthsea (Ursula K. Le Guin, 1968) ================= */
  const ES = '#2b8f9b', ESD = '#1f7a86', ESL = '#6fd0dc', SHADOW = '#15131a';
  const wiz = (x, y, s = 1, fill = 'var(--ink)') => `<g transform="translate(${x} ${y}) scale(${s})"><circle cy="-30" r="8" fill="${fill}"/><path d="M-16 24 Q-14 -18 0 -20 Q14 -18 16 24Z" fill="${fill}"/><line x1="23" y1="-36" x2="23" y2="26" stroke="${fill}" stroke-width="3" stroke-linecap="round"/></g>`;
  const goat = (x, y, s, d) => `<g class="a" style="--d:${d}s"><g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="16" ry="9" fill="#efe9dc" stroke="var(--ink)" stroke-width="1.6"/><circle cx="17" cy="-7" r="6" fill="#efe9dc" stroke="var(--ink)" stroke-width="1.6"/><path d="M16 -12 q-2 -7 -6 -8 M20 -12 q1 -7 5 -9" fill="none" stroke="var(--ink)" stroke-width="1.6" stroke-linecap="round"/><path d="M-11 7 v9 M-5 8 v9 M6 8 v9 M12 7 v9" stroke="var(--ink)" stroke-width="2" stroke-linecap="round"/></g></g>`;
  const starPath = (x, y, r) => `M${x} ${y - r} L${x + r * .28} ${y - r * .28} L${x + r} ${y} L${x + r * .28} ${y + r * .28} L${x} ${y + r} L${x - r * .28} ${y + r * .28} L${x - r} ${y} L${x - r * .28} ${y - r * .28}Z`;
  const waveRows = (rows, color, op) => rows.map(([y, x0, n, d], i) => `<path class="a" style="--d:${d}s" d="M${x0} ${y} ${'q10 -7 20 0 t20 0 '.repeat(n)}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" opacity="${op}"/>`).join('');
  const shade = (x, y, s, dark) => `<g transform="translate(${x} ${y}) scale(${s})"><g style="filter:drop-shadow(0 0 ${dark ? 7 : 4}px ${dark ? 'rgba(111,208,220,.8)' : 'rgba(0,0,0,.5)'})"><g class="drift" style="--d:0s"><g transform="translate(-16 0) scale(1.04 1)" opacity=".26"><circle cy="-30" r="8.5" fill="#06060a"/><path d="M-17 26 L-14 18 L-11 28 L-6 19 L-2 29 L3 19 L8 28 L12 18 L17 26 Q15 -18 0 -20 Q-15 -18 -17 26Z" fill="#06060a"/></g><g transform="translate(-7 0)" opacity=".45"><circle cy="-30" r="8.5" fill="#06060a"/><path d="M-17 26 L-14 18 L-11 28 L-6 19 L-2 29 L3 19 L8 28 L12 18 L17 26 Q15 -18 0 -20 Q-15 -18 -17 26Z" fill="#06060a"/></g><g opacity=".92"><circle cy="-30" r="8.5" fill="#06060a"/><path d="M-17 26 L-14 18 L-11 28 L-6 19 L-2 29 L3 19 L8 28 L12 18 L17 26 Q15 -18 0 -20 Q-15 -18 -17 26Z" fill="#06060a"/></g></g></g></g>`;
  // map pieces shared by the islands map (scene 2) and the voyage to Roke (scene 4)
  // organic coastline: 12 control points on a wobbly ellipse, smoothed with quadratic midpoints
  const esBlob = (rx, ry, seed, k = 1) => {
    const p = Array.from({ length: 12 }, (_, n) => { const a = n * Math.PI / 6, r = k * (1 + .17 * Math.sin(n * 1.9 + seed) + .1 * Math.cos(n * 3.1 + seed * 2)); return [rx * r * Math.cos(a), ry * r * Math.sin(a)]; });
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let d = `M${mid(p[11], p[0]).map((v) => v.toFixed(1)).join(' ')}`;
    p.forEach((pt, n) => { const m = mid(pt, p[(n + 1) % 12]); d += ` Q${pt[0].toFixed(1)} ${pt[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`; });
    return d + 'Z';
  };
  const esPeaks = (list) => list.map(([x, y, w, h]) => `<path d="M${x - w} ${y} L${x} ${y - h} L${x + w} ${y}Z" fill="oklch(62% .04 190)" stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round"/><path d="M${x - w * .32} ${y - h * .68} L${x} ${y - h} L${x + w * .32} ${y - h * .68} L${x + w * .1} ${y - h * .76} L${x - w * .08} ${y - h * .64}Z" fill="#fff" stroke="var(--ink)" stroke-width=".9" stroke-linejoin="round"/>`).join('');
  const esTrees = (list) => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="oklch(52% .09 150)" stroke="var(--ink)" stroke-width="1"/>`).join('');
  const esIsland = (x, y, rx, ry, rot, seed, det) => `<g transform="translate(${x} ${y})"><g transform="rotate(${rot})"><path d="${esBlob(rx, ry, seed, 1.16)}" fill="#efe3c0" stroke="var(--ink)" stroke-width="1.4" stroke-linejoin="round"/><path d="${esBlob(rx, ry, seed)}" fill="oklch(76% .09 150)" stroke="var(--ink)" stroke-width="1.6" stroke-linejoin="round"/></g>${det}</g>`;
  const EARTHSEA = [
    // 0 — hook
    {
      dur: 4.4, dark: true, caps: [{ at: 0, text: 'His pride frees *a nameless shadow.*' }, { at: 2.4, text: 'What if he *hunts it?*' }],
      svg: `
        ${[[50, 150], [300, 120], [320, 340], [60, 450], [250, 480], [180, 90]].map(([x, y], i) => `<circle class="a glow" style="--d:${i * .2}s" cx="${x}" cy="${y}" r="2" fill="#fff"/>`).join('')}
        ${T(180, 176, 38, 'HIS PRIDE', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        ${T(180, 216, 26, 'FREES A NAMELESS', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.6s' })}
        <g class="a pop box" style="--d:1.1s">${T(180, 268, 42, 'SHADOW.', { f: ESL, w: 800, ls: 3 })}</g>
        <g class="a pop box" style="--d:2.5s">${T(180, 372, 28, 'WHAT IF HE', { f: '#fff', w: 800, ls: 2 })}${T(180, 418, 42, 'HUNTS IT?', { f: ESL, w: 800, ls: 2 })}</g>`,
    },
    // 1 — title card
    {
      dur: 2.2, cap: 'Ursula K. Le Guin’s *A Wizard of Earthsea.*',
      svg: `
        <g class="a pop box" style="--d:.2s">
          <rect x="102" y="150" width="156" height="226" rx="7" fill="#fff" stroke="var(--border)" stroke-width="1.5"/>
          <rect x="113" y="161" width="134" height="204" rx="3" fill="${ESD}"/>
          ${waveRows([[206, 124, 3, 0], [224, 124, 3, 0], [242, 124, 3, 0]], ESL, .55)}
          <path d="${starPath(180, 186, 11)}" fill="#fff"/>
          ${T(180, 292, 9, 'A WIZARD OF', { f: 'oklch(92% .02 200)', ls: 4 })}
          ${T(180, 316, 19, 'EARTHSEA', { f: '#fff', w: 800, ls: 3 })}
          ${T(180, 346, 8, 'URSULA K. LE GUIN', { f: 'oklch(90% .02 200)', ls: 3 })}
        </g>`,
    },
    // 2 — a world of islands, magic runs on true names
    {
      dur: 4.8, caps: [{ at: 0, text: 'In Earthsea, a world of islands,' }, { at: 2.4, text: 'magic runs on *true names.*' }],
      svg: (() => {
        const blob = esBlob, peaks = esPeaks, trees = esTrees;
        const houses = (list) => list.map(([x, y]) => `<rect x="${x}" y="${y}" width="9" height="8" fill="#f1e8d6" stroke="var(--ink)" stroke-width="1"/><polygon points="${x - 1.5},${y} ${x + 4.5},${y - 6} ${x + 10.5},${y}" fill="oklch(58% .12 40)" stroke="var(--ink)" stroke-width="1" stroke-linejoin="round"/>`).join('');
        // [x, y, rx, ry, rot, seed, label, details]
        const isl = [
          [96, 250, 50, 30, -12, 1, 'GONT', peaks([[-16, 6, 14, 24], [6, 8, 18, 34], [24, 4, 11, 18]]) + trees([[-30, 12, 4], [32, 14, 4], [-8, 16, 3.5]])],
          [190, 334, 34, 21, 8, 4, 'ROKE', `<rect x="-4" y="-18" width="8" height="22" fill="#f1e8d6" stroke="var(--ink)" stroke-width="1.1"/><polygon points="-6,-18 0,-30 6,-18" fill="${ES}" stroke="var(--ink)" stroke-width="1.1" stroke-linejoin="round"/>` + trees([[-20, 6, 4.5], [18, 8, 4], [-12, 12, 3.5], [10, 13, 3]])],
          [270, 212, 44, 27, 16, 7, 'HAVNOR', houses([[-24, -2], [-10, 4], [6, -4], [20, 2], [-2, 10]]) + trees([[-30, 10, 3.5], [30, 12, 3.5]])],
          [60, 374, 16, 10, 0, 2, '', trees([[-3, 0, 4], [5, 2, 3]])],
          [304, 348, 20, 12, 0, 5, '', trees([[-6, 0, 4], [4, 2, 4.5], [10, -2, 3]])],
          [150, 168, 14, 9, 0, 9, '', trees([[0, 0, 4]])],
          [236, 426, 18, 11, 0, 3, '', trees([[-5, 0, 4], [5, 1, 3.5]])],
        ];
        return `
        ${waveRows([[160, 30, 3, .1], [200, 190, 3, .2], [290, 30, 4, .3], [300, 230, 3, .35], [392, 120, 4, .4], [450, 40, 4, .5], [470, 210, 5, .55]], ESD, .45)}
        ${isl.map(([x, y, rx, ry, rot, seed, nm, det], i) => `<g class="a pop box" style="--d:${.4 + i * .18}s"><g transform="translate(${x} ${y})"><g transform="rotate(${rot})"><path d="${blob(rx, ry, seed, 1.16)}" fill="#efe3c0" stroke="var(--ink)" stroke-width="1.4" stroke-linejoin="round"/><path d="${blob(rx, ry, seed)}" fill="oklch(76% .09 150)" stroke="var(--ink)" stroke-width="1.6" stroke-linejoin="round"/></g>${det}</g>${nm ? T(x, y + ry * 1.2 + 18, 12, nm, { f: 'var(--ink-soft)', w: 800, ls: 2.5 }) : ''}</g>`).join('')}
        <g class="a pop box" style="--d:2.5s">${T(180, 516, 36, 'TRUE NAMES', { f: ESD, w: 800, ls: 3 })}</g>`;
      })(),
    },
    // 3 — a goatherd boy with rare power, and his first teacher
    {
      dur: 4.0, caps: [{ at: 0, text: 'A goatherd boy from Gont shows *rare power,*' }, { at: 2.1, text: 'and a wizard becomes his *first teacher.*' }],
      svg: `
        ${T(180, 122, 30, 'GONT', { f: 'var(--ink)', w: 800, ls: 4, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.2s"><circle cx="296" cy="190" r="26" fill="oklch(86% .12 80 / .55)"/><circle cx="296" cy="190" r="16" fill="#f1b83f"/></g>
        <path class="a" style="--d:.3s" d="M0 470 Q90 360 200 410 Q290 450 360 380 V520 H0Z" fill="oklch(82% .07 140)" stroke="var(--ink)" stroke-width="2"/>
        ${goat(70, 428, .9, .7)}${goat(124, 442, .8, .9)}${goat(326, 430, .85, 1.1)}
        <g class="a" style="--d:.6s">${wiz(196, 410, 1.3, 'var(--ink)')}</g>
        ${[[158, 318, 8], [238, 326, 6], [200, 296, 10]].map(([x, y, r], i) => `<path class="a glow" style="--d:${1.2 + i * .3}s" d="${starPath(x, y, r)}" fill="${ES}"/>`).join('')}
        <g class="a" style="--d:1.6s">${wiz(262, 410, 1.5, 'oklch(44% .03 250)')}</g>
        <g class="a pop box" style="--d:2.4s">${T(180, 516, 32, 'RARE POWER', { f: ESD, w: 800, ls: 3 })}</g>`,
    },
    // 4 — Roke: he sails from Gont to the wizard school (same map language as scene 2)
    {
      dur: 4.4, cap: 'He sails to the wizard school on *Roke* to learn magic.',
      svg: (() => {
        const [P0, P1, P2] = [[134, 246], [184, 300], [130, 352]], route = `M${P0} Q${P1} ${P2}`;
        const dots = Array.from({ length: 7 }, (_, k) => { const t = (k + .5) / 7, [x, y] = [0, 1].map((i) => (1 - t) ** 2 * P0[i] + 2 * (1 - t) * t * P1[i] + t * t * P2[i]); return `<circle class="a" style="--d:${(1.0 + k * .22).toFixed(2)}s" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.4" fill="${ESD}"/>`; }).join('');
        const boat = `<g transform="scale(.5) translate(-61 -412)"><path d="M30 392 H92 L80 412 H42Z" fill="oklch(44% .05 60)" stroke="var(--ink)" stroke-width="2.6" stroke-linejoin="round"/><line x1="62" y1="392" x2="62" y2="334" stroke="var(--ink)" stroke-width="3"/><path d="M64 338 L92 388 H64Z" fill="#fff" stroke="var(--ink)" stroke-width="2.6" stroke-linejoin="round"/><circle cx="48" cy="382" r="6" fill="${ES}"/></g>`;
        const tower = `<rect x="-17" y="-74" width="34" height="80" fill="#f1e8d6" stroke="var(--ink)" stroke-width="1.8"/><polygon points="-23,-74 0,-112 23,-74" fill="${ES}" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/><path d="M-7 6 V-8 a7 7 0 0 1 14 0 V6Z" fill="var(--ink)"/>`;
        const wins = [[-8, -58], [3, -58], [-8, -36], [3, -36]].map(([x, y], k) => `<g class="a glow" style="--d:${(2.7 + k * .1).toFixed(1)}s"><rect x="${x}" y="${y}" width="5" height="9" rx="2.5" fill="#ffd98a" stroke="var(--ink)" stroke-width=".9"/></g>`).join('');
        return `
        ${T(180, 112, 44, 'ROKE', { f: 'var(--ink)', w: 800, ls: 6, c: 'a', st: '--d:.2s' })}
        ${T(180, 140, 12, 'SCHOOL OF WIZARDS', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.5s' })}
        ${waveRows([[196, 220, 3, .2], [322, 16, 3, .3], [330, 252, 3, .35], [494, 30, 5, .4], [516, 190, 4, .45]], ESD, .45)}
        <g class="a pop box" style="--d:.4s">${esIsland(84, 232, 44, 26, -12, 1, esPeaks([[-14, 6, 12, 21], [6, 8, 16, 30], [22, 4, 10, 16]]) + esTrees([[-26, 10, 3.5], [28, 12, 3.5]]))}${T(84, 290, 12, 'GONT', { f: 'var(--ink-soft)', w: 800, ls: 2.5 })}</g>
        <g class="a pop box" style="--d:.7s">${esIsland(192, 418, 112, 58, 4, 4, esTrees([[-76, 6, 7], [-58, 22, 5.5], [70, 10, 7], [54, 26, 5.5], [-38, 34, 4.5], [36, 36, 4.5]]))}</g>
        <g class="a pop box" style="--d:1.0s"><g transform="translate(192 418)">${tower}</g></g>
        ${wins.replace(/x="(-?\d+)"/g, (m, v) => `x="${192 + +v}"`).replace(/y="(-?\d+)"/g, (m, v) => `y="${418 + +v}"`)}
        <g class="a glow" style="--d:3.0s"><path d="${starPath(192, 272, 9)}" fill="${ES}"/></g>
        ${dots}
        <g class="sunpath" style="offset-path:path('${route}');--t:1.7s;--d:.9s;animation-timing-function:ease-out"><g class="a" style="--d:.8s">${boat}</g></g>`;
      })(),
    },
    // 5 — the rival, and the wounded pride
    {
      dur: 4.4, cap: 'A rival’s taunt wounds *his pride.*',
      svg: `
        <g class="a" style="--d:.2s"><line x1="30" y1="440" x2="330" y2="440" stroke="var(--ink)" stroke-width="2"/></g>
        <g class="a" style="--d:.3s">${wiz(112, 410, 1.6, ES)}</g>
        <g class="a" style="--d:.6s">${wiz(250, 410, 1.6, 'oklch(36% .02 280)')}</g>
        <g class="a pop box" style="--d:1s"><path d="M200 180 H330 a12 12 0 0 1 12 12 V236 a12 12 0 0 1 -12 12 H262 L248 280 L238 248 H200 a12 12 0 0 1 -12 -12 V192 a12 12 0 0 1 12 -12Z" fill="#fff" stroke="var(--ink)" stroke-width="2"/>${T(265, 226, 20, 'PROVE IT.', { f: 'var(--ink)', w: 800, ls: 2 })}</g>
        <circle class="halo" style="animation-delay:1.8s" cx="112" cy="392" r="16" fill="var(--red)"/>
        <g class="a pop box" style="--d:1.8s"><circle cx="112" cy="392" r="10" fill="var(--red)"/></g>
        <g class="a pop box" style="--d:2.2s">${T(180, 522, 48, 'PRIDE.', { f: 'var(--red)', w: 800, ls: 4 })}</g>`,
    },
    // 6 — summoning the dead (dark)
    {
      dur: 5.0, dark: true, caps: [{ at: 0, text: 'To prove himself, he *raises the dead,*' }, { at: 2.6, text: 'and tears a hole in the world.' }],
      svg: `
        ${[[50, 140], [310, 120], [330, 300], [40, 330], [120, 90], [250, 80]].map(([x, y], i) => `<circle class="a glow" style="--d:${i * .15}s" cx="${x}" cy="${y}" r="2" fill="#fff"/>`).join('')}
        <g class="a" style="--d:.3s"><ellipse cx="180" cy="452" rx="116" ry="28" fill="none" stroke="${ESL}" stroke-width="2.4"/><g class="spin" style="animation-duration:14s">${Array.from({ length: 12 }, (_, k) => { const a = k * Math.PI / 6; return `<line x1="${(180 + 100 * Math.cos(a)).toFixed(1)}" y1="${(452 + 24 * Math.sin(a)).toFixed(1)}" x2="${(180 + 116 * Math.cos(a)).toFixed(1)}" y2="${(452 + 28 * Math.sin(a)).toFixed(1)}" stroke="${ESL}" stroke-width="3" stroke-linecap="round"/>`; }).join('')}</g></g>
        <g class="a" style="--d:.5s">${wiz(88, 440, 1.3, ES)}</g>
        <g class="a pop box" style="--d:.8s"><rect x="164" y="436" width="32" height="18" rx="2" fill="#e9d9a8" stroke="${ESL}" stroke-width="1.6"/><line x1="180" y1="436" x2="180" y2="454" stroke="${ESL}"/></g>
        <g class="a" style="--d:1.2s"><g class="climb" style="--dy:-120px;animation-delay:1.2s;animation-duration:1.4s"><path d="M158 440 Q158 380 180 370 Q202 380 202 440 Q194 432 187 440 Q180 432 173 440 Q166 432 158 440Z" fill="#cfe9ee" fill-opacity=".38" stroke="#cfe9ee" stroke-opacity=".8" stroke-width="1.6"/></g></g>
        <g class="a" style="--d:2.7s"><ellipse cx="180" cy="250" rx="120" ry="170" fill="${ESL}" opacity=".12"/></g>
        <g class="a pop box" style="--d:2.9s"><polygon points="180,86 168,150 190,196 164,250 192,300 176,356 206,298 184,250 214,196 192,148" fill="#000" stroke="${ESL}" stroke-width="2.4" stroke-linejoin="round"/></g>
        ${[[158, 180, 118, 208], [200, 232, 236, 218], [172, 320, 140, 340]].map(([x1, y1, x2, y2], i) => `<path class="draw" pathLength="100" style="--len:100;--d:${3.3 + i * .15}s;--t:.3s" d="M${x1} ${y1} L${x2} ${y2}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`).join('')}`,
    },
    // 7 — the shadow steps out of the tear and starts hunting (dark)
    {
      dur: 5.0, dark: true, caps: [{ at: 0, text: 'A *shadow* climbs out of the tear,' }, { at: 2.6, text: 'and starts to *hunt him.*' }],
      svg: `
        ${T(180, 124, 30, 'THE SHADOW', { f: ESL, w: 800, ls: 4, c: 'a', st: '--d:.3s' })}
        <g class="a" style="--d:.2s"><line x1="20" y1="480" x2="340" y2="480" stroke="oklch(40% .02 220)" stroke-width="2"/></g>
        <g class="a pop box" style="--d:.5s"><g transform="translate(112 70)"><polygon points="180,86 168,150 190,196 164,250 192,300 176,356 206,298 184,250 214,196 192,148" fill="#000" stroke="${ESL}" stroke-width="2.4" stroke-linejoin="round"/></g></g>
        <g class="a" style="--d:.3s"><g class="shake">${wiz(70, 442, 1.6, ES)}</g></g>
        <g class="squad" style="--tx:-120px;--ty:0px;animation-delay:1.2s;animation-duration:1.8s"><g class="a" style="--d:1.0s">${shade(300, 480, 1.7, true)}</g></g>`,
    },
    // 8 — fleeing across the sea
    {
      dur: 4.4, caps: [{ at: 0, text: 'Ged flees across the sea,' }, { at: 2.2, text: 'but the shadow *follows everywhere.*' }],
      svg: `
        ${T(180, 150, 64, 'RUN.', { f: 'var(--ink)', w: 800, ls: 6, c: 'a', st: '--d:.2s' })}
        ${waveRows([[340, 20, 8, .2], [376, 60, 7, .3], [412, 20, 8, .4], [448, 90, 6, .5], [484, 20, 8, .6]], ESD, .5)}
        <g class="squad" style="--tx:170px;--ty:-10px;animation-delay:.5s;animation-duration:3.4s;animation-timing-function:linear"><g class="a" style="--d:.3s"><path d="M30 392 H92 L80 412 H42Z" fill="oklch(44% .05 60)" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/><line x1="62" y1="392" x2="62" y2="334" stroke="var(--ink)" stroke-width="2.4"/><path d="M64 338 L92 388 H64Z" fill="#fff" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/><circle cx="48" cy="382" r="6" fill="${ES}"/></g></g>
        <g class="squad" style="--tx:130px;--ty:0px;animation-delay:.9s;animation-duration:3.0s;animation-timing-function:ease-out"><g class="a" style="--d:.8s">${shade(-60, 446, 1.3)}</g></g>`,
    },
    // 9 — stop running: hunt the hunter
    {
      dur: 5.0, caps: [{ at: 0, text: 'His first teacher’s advice: *stop running,*' }, { at: 2.4, text: 'and *hunt the hunter.*' }],
      svg: `
        ${T(180, 200, 70, 'RUN', { f: 'oklch(55% .01 75)', w: 800, ls: 6, c: 'a', st: '--d:.2s' })}
        <path class="draw" pathLength="100" style="--len:100;--d:1.6s;--t:.5s" d="M96 176 L264 176" fill="none" stroke="var(--red)" stroke-width="5" stroke-linecap="round"/>
        <g class="a pop box" style="--d:2.4s">${T(180, 310, 78, 'HUNT', { f: ESD, w: 800, ls: 6 })}</g>
        <g class="a pop box" style="--d:3.2s">${T(180, 356, 14, 'THE HUNTED BECOMES THE HUNTER', { f: 'var(--ink-soft)', w: 700, ls: 2 })}</g>
        ${waveRows([[470, 20, 8, 2.6], [496, 60, 7, 2.7], [522, 20, 8, 2.8]], ESD, .5)}
        <g class="squad" style="--tx:-50px;--ty:0px;animation-delay:2.9s;animation-duration:1.4s;animation-timing-function:ease-out"><g class="a" style="--d:2.8s">${shade(110, 486, 1.1)}</g></g>
        <g class="squad" style="--tx:-110px;--ty:0px;animation-delay:3.3s;animation-duration:1.7s;animation-timing-function:ease-in"><g class="a" style="--d:3.2s"><g transform="translate(300 0) scale(-1 1)"><path d="M0 456 H62 L50 476 H12Z" fill="oklch(44% .05 60)" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/><line x1="32" y1="456" x2="32" y2="408" stroke="var(--ink)" stroke-width="2.4"/><path d="M34 412 L60 452 H34Z" fill="#fff" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/><circle cx="18" cy="446" r="6" fill="${ES}"/></g></g></g>`,
    },
    // 10 — voyage to the edge of the world
    {
      dur: 4.4, caps: [{ at: 0, text: 'With his friend Vetch, he sails' }, { at: 2.2, text: 'to the *edge of the world.*' }],
      svg: `
        ${[[60, 150], [300, 130], [330, 230], [40, 260], [200, 100], [120, 200]].map(([x, y], i) => `<circle class="a glow" style="--d:${.5 + i * .2}s" cx="${x}" cy="${y}" r="2" fill="var(--ink-soft)"/>`).join('')}
        <path class="a" style="--d:.3s" d="M0 300 H360 V520 H0Z" fill="oklch(78% .05 215 / .55)"/>
        <path class="a" style="--d:.5s" d="M0 300 H360 V340 H0Z" fill="oklch(40% .04 240 / .45)"/>
        ${waveRows([[372, 20, 8, .3], [410, 60, 7, .4], [450, 20, 8, .5]], ESD, .5)}
        <path class="draw" pathLength="100" style="--len:100;--d:.7s;--t:2.4s" d="M60 470 Q170 440 300 330" fill="none" stroke="var(--ink-soft)" stroke-width="2.4" stroke-dasharray="6 7" stroke-linecap="round"/>
        <g class="squad" style="--tx:210px;--ty:-125px;animation-delay:.7s;animation-duration:2.8s;animation-timing-function:ease-in-out"><g class="a" style="--d:.5s"><path d="M42 478 H100 L90 496 H52Z" fill="oklch(44% .05 60)" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/><line x1="72" y1="478" x2="72" y2="424" stroke="var(--ink)" stroke-width="2.4"/><path d="M74 428 L98 474 H74Z" fill="#fff" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/><circle cx="56" cy="470" r="6" fill="${ES}"/><circle cx="70" cy="472" r="5.5" fill="oklch(46% .02 60)"/></g></g>
        <g class="a pop box" style="--d:2.2s">${T(180, 150, 36, 'WORLD’S EDGE', { f: 'var(--ink)', w: 800, ls: 3 })}</g>`,
    },
    // 11 — facing the shadow (dark)
    {
      dur: 5.0, dark: true, caps: [{ at: 0, text: 'At the world’s end, he finally' }, { at: 2.4, text: '*turns and faces it.*' }],
      svg: `
        ${[[50, 150], [300, 120], [320, 300], [60, 330], [180, 90]].map(([x, y], i) => `<circle class="a glow" style="--d:${i * .2}s" cx="${x}" cy="${y}" r="2" fill="#fff"/>`).join('')}
        <g class="a" style="--d:.2s"><ellipse cx="180" cy="470" rx="150" ry="26" fill="oklch(20% .03 230)"/></g>
        <circle class="halo" style="animation-delay:1s" cx="110" cy="396" r="40" fill="none" stroke="${ESL}" stroke-width="2.4"/>
        <polygon class="a" style="--d:.8s" points="120,392 200,330 200,470 120,440" fill="${ESL}" fill-opacity=".14"/>
        <g class="a" style="--d:.5s">${wiz(104, 440, 1.7, ES)}<path class="glow" d="${starPath(127, 352, 12)}" fill="#fff"/></g>
        <g class="a pop box" style="--d:1.2s">${shade(262, 440, 1.7, true)}</g>
        <g class="a pop box" style="--d:2.4s">${T(180, 524, 28, 'FACE TO FACE', { f: ESL, w: 800, ls: 3 })}</g>`,
    },
    // 12 — wrap-up
    {
      dur: 4.4, cap: 'A fantasy classic about *pride and growing up.*',
      svg: `
        ${T(180, 150, 13, 'NAMES AND SHADOWS', { f: 'var(--accent)', ls: 4, w: 700, c: 'a' })}
        ${T(180, 200, 28, 'A WIZARD OF', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        ${T(180, 248, 44, 'EARTHSEA', { f: 'var(--ink)', w: 800, ls: 4, c: 'a', st: '--d:.35s' })}
        ${T(180, 282, 12, 'URSULA K. LE GUIN · 1968', { f: 'var(--ink-soft)', ls: 3, c: 'a', st: '--d:.5s' })}
        ${T(180, 372, 20, 'CAN YOU DEFEAT YOUR', { f: ESD, w: 800, ls: 1.5, c: 'a', st: '--d:1.2s' })}
        ${T(180, 402, 20, 'OWN DARKNESS', { f: ESD, w: 800, ls: 1.5, c: 'a', st: '--d:1.55s' })}
        ${T(180, 432, 20, 'WITHOUT NAMING IT?', { f: ESD, w: 800, ls: 1.5, c: 'a', st: '--d:1.9s' })}`,
    },
  ];

  // ---------------------------------------------------------------------------------------------------------------
  // Neuromancer — neon cyberpunk: cyan = cyberspace, magenta = neon signs / the unknown, navy for hardware.
  // The reel stops before the twist (who is behind Case's employer) on purpose: no spoilers.
  // ---------------------------------------------------------------------------------------------------------------
  const NEO = { cy: '#0b8794', cyl: '#5ff3ff', mg: '#d02a74', mgl: '#ff6fb1', navy: '#0e1424' };
  const nrnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  // perspective neon floor: lines converge on the horizon at y0
  const neoFloor = (y0, y1, col, op, d = 0) => `<g class="a" style="--d:${d}s" opacity="${op}">${Array.from({ length: 17 }, (_, k) => `<line x1="180" y1="${y0}" x2="${180 + (k - 8) * 70}" y2="${y1}" stroke="${col}" stroke-width="1.2"/>`).join('')}${[.14, .3, .5, .74, 1].map((f) => { const y = (y0 + (y1 - y0) * f * f).toFixed(1); return `<line x1="0" y1="${y}" x2="360" y2="${y}" stroke="${col}" stroke-width="1.2"/>`; }).join('')}</g>`;
  const NEUROMANCER = [
    // 0 — hook
    {
      dur: 5.2, dark: true, caps: [{ at: 0, text: 'A hacker *locked out of cyberspace*' }, { at: 2.6, text: 'is offered *a way back* by *an unknown boss.*' }],
      svg: `
        ${[[50, 120], [300, 100], [320, 300], [60, 300], [250, 90]].map(([x, y], i) => `<circle class="a glow" style="--d:${i * .2}s" cx="${x}" cy="${y}" r="2" fill="#fff"/>`).join('')}
        ${neoFloor(480, 640, NEO.cyl, .35, .4)}
        ${T(180, 156, 32, 'A HACKER', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        ${T(180, 196, 26, 'LOCKED OUT OF', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.6s' })}
        <g class="a pop box" style="--d:1.1s">${T(180, 248, 40, 'CYBERSPACE', { f: NEO.cyl, w: 800, ls: 2 })}</g>
        ${T(180, 346, 22, 'WHAT IF AN UNKNOWN', { f: '#fff', w: 800, ls: 1.5, c: 'a', st: '--d:2.7s' })}
        ${T(180, 378, 22, 'BOSS OFFERS A WAY', { f: '#fff', w: 800, ls: 1.5, c: 'a', st: '--d:3.0s' })}
        <g class="a pop box" style="--d:3.5s">${T(180, 430, 42, 'BACK IN?', { f: NEO.mgl, w: 800, ls: 3 })}</g>`,
    },
    // 1 — title card
    {
      dur: 2.2, cap: 'William Gibson’s *Neuromancer.*',
      svg: `
        <g class="a pop box" style="--d:.2s">
          <rect x="102" y="150" width="156" height="226" rx="7" fill="#fff" stroke="var(--border)" stroke-width="1.5"/>
          <rect x="113" y="161" width="134" height="204" rx="3" fill="${NEO.navy}"/>
          <path d="M160 250 A20 20 0 0 1 200 250Z" fill="${NEO.mgl}"/>
          ${Array.from({ length: 9 }, (_, k) => `<line x1="180" y1="250" x2="${180 + (k - 4) * 18}" y2="365" stroke="${NEO.cyl}" stroke-width="1" opacity=".75"/>`).join('')}
          ${[.2, .45, .75, 1].map((f) => `<line x1="113" y1="${(250 + 115 * f * f).toFixed(1)}" x2="247" y2="${(250 + 115 * f * f).toFixed(1)}" stroke="${NEO.cyl}" stroke-width="1" opacity=".75"/>`).join('')}
          <line x1="113" y1="250" x2="247" y2="250" stroke="${NEO.cyl}" stroke-width="1.6"/>
          ${T(180, 192, 14, 'NEUROMANCER', { f: '#fff', w: 800, ls: 1.5 })}
          ${T(180, 212, 8, 'WILLIAM GIBSON', { f: NEO.cyl, ls: 3 })}
        </g>`,
    },
    // 2 — written in 1984, before the web
    {
      dur: 4.2, caps: [{ at: 0, text: 'Written in *1984,* five years before' }, { at: 2.0, text: '*the web* even existed.' }],
      svg: `
        ${T(180, 140, 13, 'WRITTEN IN', { f: 'var(--ink-soft)', ls: 4, w: 700, c: 'a', st: '--d:.1s' })}
        <g class="a pop box" style="--d:.3s">${T(180, 214, 64, '1984', { f: 'var(--ink)', w: 800, ls: 4 })}</g>
        <g class="a" style="--d:.9s">
          <rect x="102" y="258" width="156" height="124" rx="14" fill="#e7e0d0" stroke="var(--ink)" stroke-width="2.4"/>
          <rect x="116" y="272" width="128" height="96" rx="8" fill="${NEO.navy}"/>
          ${Array.from({ length: 9 }, (_, k) => `<line x1="180" y1="300" x2="${180 + (k - 4) * 15}" y2="368" stroke="${NEO.cyl}" stroke-width="1" opacity=".7"/>`).join('')}
          ${[.25, .55, 1].map((f) => `<line x1="116" y1="${(300 + 68 * f * f).toFixed(1)}" x2="244" y2="${(300 + 68 * f * f).toFixed(1)}" stroke="${NEO.cyl}" stroke-width="1" opacity=".7"/>`).join('')}
          <line x1="116" y1="300" x2="244" y2="300" stroke="${NEO.cyl}" stroke-width="1.4"/>
          <rect class="spark" x="126" y="280" width="8" height="12" fill="${NEO.mgl}"/>
          <rect x="150" y="382" width="60" height="12" rx="3" fill="#cfc8b6" stroke="var(--ink)" stroke-width="2"/>
          <rect x="128" y="394" width="104" height="8" rx="3" fill="#e7e0d0" stroke="var(--ink)" stroke-width="2"/>
        </g>
        <g class="a pop box" style="--d:2.4s">${T(180, 470, 24, 'THE WEB: 1989', { f: NEO.cy, w: 800, ls: 3 })}</g>`,
    },
    // 3 — Chiba City: a low, dark skyline under a wide, fine-grained "dead channel" sky
    {
      dur: 4.6, dark: true, caps: [{ at: 0, text: 'In *Chiba City,* the sky is the color of' }, { at: 2.2, text: 'a *TV tuned to a dead channel.*' }],
      svg: (() => {
        const greys = ['#6f7279', '#8a8d94', '#a4a7ad', '#5e6168', '#babdc2'];
        // two fine-noise tiles; the top one flickers on and off, so the static "moves" like a dead TV channel
        const tile = (id, seed, cols, rows) => `<pattern id="${id}" width="${cols * 3}" height="${rows * 3}" patternUnits="userSpaceOnUse">${Array.from({ length: cols * rows }, (_, n) => `<rect x="${(n % cols) * 3}" y="${Math.floor(n / cols) * 3}" width="3" height="3" fill="${greys[Math.floor(nrnd(n + seed) * 5)]}"/>`).join('')}</pattern>`;
        const BASE = 420;
        const tower = (x, w, h, fill, seed, p) => {
          let wins = '';
          for (let r = 0; r < Math.floor((h - 16) / 12); r++) for (let c = 0; c < Math.floor((w - 8) / 9); c++) {
            const n = seed * 97 + r * 13 + c;
            if (nrnd(n) < p) wins += `<rect x="${x + 6 + c * 9}" y="${BASE - h + 10 + r * 12}" width="4" height="5" fill="#ffd27a" opacity=".55"/>`;
          }
          return `<rect x="${x}" y="${BASE - h}" width="${w}" height="${h + 2}" fill="${fill}"/>${wins}`;
        };
        const far = [[0, 40, 110], [36, 30, 136], [64, 44, 100], [104, 34, 146], [136, 40, 118], [172, 30, 150], [200, 44, 108], [240, 32, 138], [268, 40, 100], [304, 56, 126]];
        const near = [[-4, 62, 170], [70, 40, 128], [118, 54, 190], [196, 46, 146], [250, 44, 176], [300, 64, 150]];
        return `
        <defs>${tile('nm-sn-a', 0, 23, 19)}${tile('nm-sn-b', 900, 17, 29)}<linearGradient id="nm-haze" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#ff2f92" stop-opacity="0"/><stop offset="1" stop-color="#ff2f92" stop-opacity=".42"/></linearGradient></defs>
        <g class="a" style="--d:.1s">
          <rect width="360" height="${BASE}" fill="url(#nm-sn-a)"/>
          <g class="spark" style="--d:.2s"><rect width="360" height="${BASE}" fill="url(#nm-sn-b)" opacity=".6"/></g>
          ${[72, 168, 262].map((y, i) => `<g class="spark" style="--d:${(.1 + i * .17).toFixed(2)}s"><rect y="${y}" width="360" height="2" fill="#fff" opacity=".14"/></g>`).join('')}
          <rect width="360" height="${BASE}" fill="url(#nm-haze)"/>
        </g>
        <g class="bld" style="--d:.3s">${far.map(([x, w, h], i) => tower(x, w, h, '#2b2a52', i, .06)).join('')}</g>
        <g class="bld" style="--d:.55s">${near.map(([x, w, h], i) => tower(x, w, h, '#0a0d1a', 20 + i, .14)).join('')}</g>
        <g class="a" style="--d:1.1s"><g class="glow"><rect x="160" y="${BASE - 172}" width="6" height="60" rx="3" fill="${NEO.mgl}"/><rect x="256" y="${BASE - 160}" width="6" height="44" rx="3" fill="${NEO.mgl}"/></g></g>
        <rect x="0" y="${BASE}" width="360" height="90" fill="#0a0d1a"/><line x1="0" y1="${BASE + 1}" x2="360" y2="${BASE + 1}" stroke="${NEO.mgl}" stroke-width="2" opacity=".8"/>
        <g class="a pop box" style="--d:1.0s">${T(180, 478, 34, 'CHIBA CITY', { f: NEO.cyl, w: 800, ls: 3 })}</g>`;
      })(),
    },
    // 4 — cyberspace: diving through a tunnel of glowing frames and data panels
    {
      dur: 4.4, dark: true, caps: [{ at: 0, text: 'Case is a *hacker* who lives in *cyberspace,*' }, { at: 2.2, text: 'a glowing dreamworld of *data and light.*' }],
      svg: (() => {
        const frames = Array.from({ length: 6 }, (_, k) => {
          const w = 34 * Math.pow(1.55, k), h = w * .78, c = k % 2 ? NEO.mgl : NEO.cyl;
          return `<rect class="land" style="--d:${(.1 + k * .16).toFixed(2)}s" x="${(180 - w / 2).toFixed(1)}" y="${(300 - h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${2 + k}" fill="none" stroke="${c}" stroke-width="${(1.2 + k * .3).toFixed(1)}" stroke-opacity="${(.95 - k * .08).toFixed(2)}"/>`;
        }).join('');
        const card = (x, y, w, h, c, d, dr) => `<g class="a" style="--d:${d}s"><g class="drift" style="--d:${dr}s"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}" fill-opacity=".14" stroke="${c}" stroke-width="1.4"/><rect x="${x + 8}" y="${y + 9}" width="${w * .55}" height="4" rx="2" fill="${c}"/><rect x="${x + 8}" y="${y + 19}" width="${w * .75}" height="3" rx="1.5" fill="${c}" opacity=".6"/><rect x="${x + 8}" y="${y + 27}" width="${w * .4}" height="3" rx="1.5" fill="${c}" opacity=".6"/></g></g>`;
        return `
        ${[[40, 200], [320, 170], [330, 420], [30, 440]].map(([x, y], i) => `<circle class="a glow" style="--d:${i * .2}s" cx="${x}" cy="${y}" r="1.8" fill="#fff"/>`).join('')}
        ${[[-40, 40], [400, 40], [-40, 560], [400, 560]].map(([x, y]) => `<line class="a" style="--d:.2s" x1="180" y1="300" x2="${x}" y2="${y}" stroke="${NEO.cyl}" stroke-width="1" stroke-opacity=".28"/>`).join('')}
        ${frames}
        ${card(52, 190, 68, 42, NEO.cyl, 1.0, -1)}${card(244, 168, 64, 42, NEO.mgl, 1.2, -3)}${card(236, 380, 72, 44, NEO.cyl, 1.4, -5)}${card(40, 384, 60, 40, NEO.mgl, 1.6, -2)}
        ${T(180, 128, 34, 'CYBERSPACE', { f: NEO.cyl, w: 800, ls: 3, c: 'a', st: '--d:.3s' })}
        <path class="draw" pathLength="100" style="--len:100;--d:1.0s;--t:1.2s" d="M180 440 L180 306" fill="none" stroke="${NEO.cyl}" stroke-width="1.6" stroke-dasharray="none" opacity=".9"/>
        <g class="a" style="--d:.6s">${person(180, 474, 1.3, '#d9f7fb')}<path d="M168.5 459 a11.5 11.5 0 0 1 23 0" fill="none" stroke="${NEO.cyl}" stroke-width="3" stroke-linecap="round"/><rect class="glow" x="168" y="457" width="24" height="7" rx="3" fill="${NEO.cyl}"/></g>`;
      })(),
    },
    // 5 — burned-out nerves (dark): Case, still jacked in, as in scene 4; his nerves burn, cyberspace goes dark, he is left alone
    {
      dur: 4.6, dark: true, caps: [{ at: 0, text: 'Then a boss *burns out his nerves,*' }, { at: 2.3, text: 'and he’s *locked out* for good.' }],
      svg: (() => {
        const BURN = '#ffb03c';
        const frames = Array.from({ length: 5 }, (_, k) => {
          const w = 34 * Math.pow(1.5, k), h = w * .78, c = k % 2 ? NEO.mgl : NEO.cyl;
          return `<rect x="${(180 - w / 2).toFixed(1)}" y="${(226 - h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${2 + k}" fill="none" stroke="${c}" stroke-width="${(1.2 + k * .3).toFixed(1)}" stroke-opacity="${(.95 - k * .08).toFixed(2)}"/>`;
        }).join('');
        const rays = [[-40, -40], [400, -40], [-40, 500], [400, 500]].map(([x, y]) => `<line x1="180" y1="226" x2="${x}" y2="${y}" stroke="${NEO.cyl}" stroke-width="1" stroke-opacity=".28"/>`).join('');
        // electric zigzags (a short-circuit, not veins) in person() local coordinates (head r9 at y -14, shoulders 0..24)
        const nerves = ['M-3 -22 L1 -17 L-2 -13 L2 -9 L-1 -4 L2 1', 'M-1 2 L-6 5 L-3 9 L-9 13 L-6 17 L-11 22', 'M2 2 L7 6 L4 10 L10 14 L7 18 L12 22']
          .map((d, i) => `<path class="draw" pathLength="100" style="--len:100;--d:${(.6 + i * .2).toFixed(1)}s;--t:.5s" d="${d}" fill="none" stroke="${BURN}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
        return `
        <g class="fadeTo" style="animation-delay:2.2s;animation-duration:1s">${rays}${frames}<line x1="180" y1="384" x2="180" y2="290" stroke="${NEO.cyl}" stroke-width="1.6" opacity=".9"/></g>
        <g transform="translate(180 440) scale(2.2)">
          <circle cy="-14" r="9" fill="#d9f7fb"/><path d="M-15 24 Q-15 0 0 0 Q15 0 15 24Z" fill="#d9f7fb"/>
          <g class="fadeTo" style="animation-delay:2.2s;animation-duration:1s"><path d="M-8.7 -17 a8.7 8.7 0 0 1 17.4 0" fill="none" stroke="${NEO.cyl}" stroke-width="2.2" stroke-linecap="round"/></g>
          <g class="fadeTo" style="animation-delay:2.7s;animation-duration:.8s"><g class="spark" style="--d:1.4s">${nerves}</g></g>
          <g class="a" style="--d:2.6s"><circle cy="-14" r="9" fill="#3a4256"/><path d="M-15 24 Q-15 0 0 0 Q15 0 15 24Z" fill="#3a4256"/></g>
        </g>
        <g class="a pop box" style="--d:2.9s">${T(180, 240, 40, 'LOCKED OUT.', { f: 'var(--red)', w: 800, ls: 3 })}</g>`;
      })(),
    },
    // 6 — a stranger offers to rewire his nerves (the whole network lives inside the body)
    {
      dur: 4.4, caps: [{ at: 0, text: 'A stranger offers to *rewire his nerves*' }, { at: 2.2, text: 'for *one impossible job.*' }],
      svg: (() => {
        const shapes = (extra) => `<circle cx="180" cy="176" r="28" ${extra}/><rect x="146" y="212" width="68" height="128" rx="26" ${extra}/><rect x="118" y="218" width="24" height="120" rx="12" transform="rotate(8 130 218)" ${extra}/><rect x="218" y="218" width="24" height="120" rx="12" transform="rotate(-8 230 218)" ${extra}/><rect x="150" y="326" width="28" height="130" rx="13" ${extra}/><rect x="182" y="326" width="28" height="130" rx="13" ${extra}/>`;
        const nerves = [
          ['M180 150 L180 340', .6], ['M180 176 Q164 172 156 160', 1.0], ['M180 176 Q196 172 204 160', 1.0], ['M180 176 Q164 188 158 196', 1.1], ['M180 176 Q196 188 202 196', 1.1],
          ['M180 224 Q150 224 130 228 L113 332', 1.2], ['M180 224 Q210 224 230 228 L247 332', 1.2],
          ['M180 250 Q160 256 152 272', 1.3], ['M180 250 Q200 256 208 272', 1.3], ['M180 284 Q162 292 154 306', 1.4], ['M180 284 Q198 292 206 306', 1.4],
          ['M180 340 Q168 362 164 400 L164 452', 1.6], ['M180 340 Q192 362 196 400 L196 452', 1.6],
        ];
        const nodes = [[180, 176], [156, 160], [204, 160], [158, 196], [202, 196], [130, 228], [230, 228], [113, 332], [247, 332], [152, 272], [208, 272], [154, 306], [206, 306], [180, 340], [164, 452], [196, 452]];
        return `
        <g class="a" style="--d:.2s">${shapes('fill="#f6f4ef" stroke="var(--ink)" stroke-width="2"')}</g>
        <defs><clipPath id="nm-body">${shapes('')}</clipPath></defs>
        <g clip-path="url(#nm-body)">
          ${nerves.map(([d, t]) => `<path class="draw" pathLength="100" style="--len:100;--d:${t}s;--t:.8s" d="${d}" fill="none" stroke="${NEO.cy}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}
          ${nodes.map(([x, y], i) => `<g class="a" style="--d:${(1.5 + i * .05).toFixed(2)}s"><circle class="glow" cx="${x}" cy="${y}" r="4.6" fill="${NEO.cyl}" stroke="${NEO.cy}" stroke-width="1.4"/></g>`).join('')}
        </g>
        <g class="a pop box" style="--d:2.0s">${T(180, 118, 20, 'NERVES REPAIRED', { f: NEO.cy, w: 800, ls: 3 })}</g>
        <g class="a pop box" style="--d:2.6s">${T(180, 512, 36, 'ONE JOB.', { f: 'var(--ink)', w: 800, ls: 3 })}</g>`;
      })(),
    },
    // 7 — the catch: a poison timer in his blood
    {
      dur: 4.4, caps: [{ at: 0, text: 'But the cure has *a catch:*' }, { at: 2.1, text: '*poison sacs* hidden in his blood.' }],
      svg: `
        <g class="a pop box" style="--d:.2s"><circle cx="180" cy="260" r="82" fill="#fff" stroke="var(--ink)" stroke-width="3"/>
          ${Array.from({ length: 12 }, (_, k) => { const a = k * Math.PI / 6; return `<line x1="${(180 + 70 * Math.sin(a)).toFixed(1)}" y1="${(260 - 70 * Math.cos(a)).toFixed(1)}" x2="${(180 + 77 * Math.sin(a)).toFixed(1)}" y2="${(260 - 77 * Math.cos(a)).toFixed(1)}" stroke="var(--ink)" stroke-width="${k % 3 ? 2 : 3.5}" stroke-linecap="round"/>`; }).join('')}
        </g>
        <g class="orb2" style="--s:4s;transform-box:fill-box;transform-origin:center"><circle cx="180" cy="260" r="62" fill="none" stroke="none"/><line x1="180" y1="260" x2="180" y2="208" stroke="var(--red)" stroke-width="5" stroke-linecap="round"/></g>
        <circle cx="180" cy="260" r="7" fill="var(--ink)"/>
        ${['var(--red)', 'oklch(86% .06 20)'].map((c, i) => `<path class="draw" pathLength="100" style="--len:100;--d:1.0s;--t:1.0s" d="M0 444 Q70 392 150 430 T270 430 T360 424" fill="none" stroke="${c}" stroke-width="${i ? 24 : 32}" stroke-linecap="butt"/>`).join('')}
        ${[[96, 414, -22], [180, 438, 12], [262, 426, -14]].map(([x, y, r], i) => `<g class="a pop box" style="--d:${(1.8 + i * .25).toFixed(2)}s"><g transform="translate(${x} ${y}) rotate(${r})"><rect x="-19" y="-8" width="38" height="16" rx="8" fill="#fff" stroke="var(--ink)" stroke-width="2"/><path d="M-19 0 A8 8 0 0 1 -11 -8 H0 V8 H-11 A8 8 0 0 1 -19 0Z" fill="var(--ink)"/></g></g>`).join('')}
        <g class="a pop box" style="--d:2.6s">${T(180, 516, 34, 'TICK. TICK.', { f: 'var(--red)', w: 800, ls: 3 })}</g>`,
    },
    // 8 — the trail (after the repair: the job then takes him from Chiba to the Sprawl and Istanbul): Chiba City, the Sprawl, Istanbul (classic adventure-movie route map)
    {
      dur: 5.2, caps: [{ at: 0, text: 'The job drags him from *Chiba City*' }, { at: 2.6, text: 'to *the Sprawl,* then *Istanbul.*' }],
      svg: (() => {
        // equirectangular crop (lon -135..155, lat 72..-35), stretched a little vertically to fill the portrait stage
        const pr = (lon, lat) => [10 + (Math.max(-135, Math.min(155, lon)) + 135) * 1.17, 262 + (72 - Math.max(-35, Math.min(72, lat))) * 1.6];
        const poly = (pts) => `<polygon points="${pts.map(([lo, la]) => pr(lo, la).map((v) => v.toFixed(1)).join(',')).join(' ')}"/>`;
        const land = [
          // North America + Central America
          [[-135, 60], [-125, 50], [-123, 40], [-117, 32], [-110, 23], [-97, 17], [-88, 14], [-83, 9], [-78, 8], [-82, 16], [-87, 21], [-90, 29], [-82, 26], [-80, 32], [-76, 37], [-70, 42], [-66, 45], [-60, 47], [-56, 52], [-62, 58], [-70, 60], [-78, 63], [-85, 68], [-100, 72], [-135, 72]],
          // Greenland
          [[-55, 62], [-43, 60], [-28, 68], [-22, 72], [-55, 72]],
          // South America
          [[-78, 8], [-72, 12], [-62, 10], [-50, 0], [-35, -6], [-39, -16], [-48, -26], [-58, -35], [-70, -35], [-72, -18], [-80, -5]],
          // Eurasia
          [[-9, 43], [-2, 43.5], [-1, 46], [-4, 48], [2, 51], [8, 54], [9, 57], [11, 59], [5, 62], [14, 68], [22, 70], [30, 71], [40, 68], [44, 66], [55, 69], [70, 72], [100, 72], [140, 72], [155, 67], [156, 58], [142, 52], [140, 46], [131, 42], [129, 36], [126, 35], [125, 39], [121, 40], [119, 37], [122, 31], [120, 26], [114, 22], [108, 21], [106, 17], [109, 11], [105, 9], [100, 13], [98, 15], [94, 17], [92, 22], [88, 22], [85, 20], [80, 15], [78, 9], [75, 13], [73, 19], [72, 22], [67, 24.5], [62, 25], [57, 26], [53, 26], [50, 29], [48, 30], [50, 26], [52, 24], [56, 24], [59, 22.5], [55, 17], [44, 12.5], [43, 16], [39, 21], [35, 28], [34.5, 31], [36, 36], [30, 36.5], [27, 37], [26, 40], [29, 41], [26, 41], [23.5, 39], [24, 37.5], [22, 36.5], [21, 39], [19, 41], [16, 41], [18, 40], [16.5, 38.5], [15.5, 40], [12, 42], [10, 44], [8, 44], [3, 43], [0, 38.5], [-5, 36], [-9, 37]],
          // Africa
          [[-17, 21], [-16, 14], [-12, 8], [-8, 4.5], [-2, 5], [5, 6], [9, 4], [10, -3], [13, -12], [12, -18], [15, -27], [18, -34.5], [30, -35], [33, -26], [35, -20], [40, -15], [40, -10], [39, -5], [42, 0], [51, 11], [43, 12], [39, 16], [37, 21], [34, 28], [33, 31], [30, 31.5], [20, 32], [11, 33], [10, 37], [0, 36], [-5, 36], [-9, 32], [-13, 28]],
          // Japan, Britain
          [[130, 33], [132, 34], [135, 34], [140, 36], [141, 41], [140, 41], [139, 38], [136, 36], [133, 35.5], [130, 34]],
          [[141, 42], [145, 43], [142, 45.5]],
          [[-5, 50], [1, 51], [2, 53], [-2, 56], [-3, 58.5], [-6, 58], [-5, 54], [-3, 53], [-5, 52]],
        ];
        const grat = [...[-90, -60, -30, 0, 30, 60, 90, 120].map((lo) => { const [x] = pr(lo, 0); return `<line x1="${x.toFixed(1)}" y1="258" x2="${x.toFixed(1)}" y2="438" />`; }), ...[60, 30, 0, -30].map((la) => { const [, y] = pr(0, la); return `<line x1="14" y1="${y.toFixed(1)}" x2="346" y2="${y.toFixed(1)}" />`; })].join('');
        const [cx, cy] = pr(140, 35.6), [sx, sy] = pr(-74, 40.5), [ix, iy] = pr(29, 41);
        const route = `M${cx.toFixed(1)} ${cy.toFixed(1)} Q206 170 ${sx.toFixed(1)} ${sy.toFixed(1)} Q142 262 ${ix.toFixed(1)} ${iy.toFixed(1)}`;
        const pin = (x, y, d) => `<g class="a pop box" style="--d:${d}s"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8" fill="var(--red)" stroke="#fff" stroke-width="2.5"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="#fff"/></g>`;
        const lab = (x, y, name, sub, d) => `<g class="a" style="--d:${d}s"><text x="${x.toFixed(1)}" y="${y + 24}" font-size="12" font-weight="800" text-anchor="middle" fill="var(--ink)" letter-spacing="1.4" style="paint-order:stroke;stroke:#f0e6cc;stroke-width:3.5px">${name}</text><text x="${x.toFixed(1)}" y="${y + 37}" font-size="10" font-weight="700" text-anchor="middle" fill="var(--ink-soft)" letter-spacing="2" style="paint-order:stroke;stroke:#f0e6cc;stroke-width:3px">${sub}</text></g>`;
        return `
        ${T(180, 150, 14, 'THE TRAIL', { f: 'var(--ink-soft)', ls: 4, w: 700, c: 'a', st: '--d:.1s' })}
        ${T(180, 200, 32, 'THREE CITIES', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.3s">
          <rect x="8" y="258" width="344" height="180" rx="8" fill="#f0e6cc" stroke="var(--ink)" stroke-width="2.4"/>
          <g stroke="#c9b98f" stroke-width=".8" stroke-dasharray="2 4">${grat}</g>
          <g fill="#d8c490" stroke="#8a7a52" stroke-width="1" stroke-linejoin="round">${land.map(poly).join('')}</g>
        </g>
        <defs><mask id="nm-trail" maskUnits="userSpaceOnUse" x="0" y="0" width="360" height="640"><path class="draw" pathLength="100" style="--len:100;--d:.8s;--t:3.4s;animation-timing-function:linear" d="${route}" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/></mask></defs>
        <path d="${route}" fill="none" stroke="var(--red)" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 7" mask="url(#nm-trail)"/>
        ${pin(cx, cy, .5)}${lab(cx - 32, cy, 'CHIBA CITY', 'JAPAN', .6)}
        ${pin(sx, sy, 2.7)}${lab(sx + 8, sy, 'THE SPRAWL', 'USA', 2.8)}
        ${pin(ix, iy, 4.1)}${lab(ix + 6, iy, 'ISTANBUL', 'TURKEY', 4.2)}
        <g class="sunpath" style="offset-path:path('${route}');offset-rotate:auto;--t:3.4s;--d:.8s;animation-timing-function:linear"><g class="a" style="--d:.7s"><path d="M11 0 L1 -2.5 L-6 -10 L-9 -10 L-5 -2 L-8 -2 L-10 -5 L-12 -5 L-10 0 L-12 5 L-10 5 L-8 2 L-5 2 L-9 10 L-6 10 L1 2.5Z" fill="#fff" stroke="var(--ink)" stroke-width="1.6" stroke-linejoin="round"/></g></g>`;
      })(),
    },
    // 9 — ICE, the deadly defenses
    {
      dur: 4.6, dark: true, caps: [{ at: 0, text: 'Corporate data hides behind *ICE,*' }, { at: 2.2, text: 'defenses that can *fry a hacker’s brain.*' }],
      svg: `
        ${[[50, 130], [300, 110], [320, 300], [60, 330], [250, 90]].map(([x, y], i) => `<circle class="a glow" style="--d:${i * .2}s" cx="${x}" cy="${y}" r="2" fill="#fff"/>`).join('')}
        ${T(180, 150, 48, 'ICE', { f: NEO.cyl, w: 800, ls: 6, c: 'a', st: '--d:.2s' })}
        ${T(180, 176, 12, 'INTRUSION COUNTERMEASURES', { f: '#9aa7b3', w: 700, ls: 2, c: 'a', st: '--d:.5s' })}
        <g class="a pop box" style="--d:.7s">
          <polygon points="180,222 250,262 180,302 110,262" fill="#bff6ff" fill-opacity=".9" stroke="${NEO.cyl}" stroke-width="2" stroke-linejoin="round"/>
          <polygon points="110,262 180,302 180,392 110,352" fill="#5fd8ee" fill-opacity=".6" stroke="${NEO.cyl}" stroke-width="2" stroke-linejoin="round"/>
          <polygon points="250,262 180,302 180,392 250,352" fill="#2aa7c4" fill-opacity=".6" stroke="${NEO.cyl}" stroke-width="2" stroke-linejoin="round"/>
          <path d="M150 240 L170 258 M196 246 L214 258 M132 290 L132 322 M228 292 L228 326" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>
        </g>
        <path class="draw" pathLength="100" style="--len:100;--d:1.2s;--t:.9s" d="M180 560 L180 450" fill="none" stroke="${NEO.cyl}" stroke-width="3" stroke-linecap="round"/>
        <g class="a" style="--d:1.3s"><circle class="glow" cx="180" cy="440" r="8" fill="${NEO.cyl}"/></g>
        <g class="a" style="--d:2.4s"><path class="spark" d="M180 394 L168 408 L190 416 L172 428" fill="none" stroke="${NEO.mgl}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></g>
        <g class="a" style="--d:2.4s"><circle class="halo" cx="180" cy="440" r="12" fill="none" stroke="${NEO.mgl}" stroke-width="2.4"/></g>`,
    },
    // 10 — Dixie Flatline: a dead hacker's mind saved on a chip
    {
      dur: 4.4, caps: [{ at: 0, text: 'The job needs *a dead hacker’s mind,*' }, { at: 2.2, text: 'saved on a chip that *still talks.*' }],
      svg: `
        <g class="a pop box" style="--d:.2s">
          <rect x="100" y="240" width="160" height="170" rx="14" fill="#2a2f3a" stroke="var(--ink)" stroke-width="2"/>
          ${Array.from({ length: 6 }, (_, k) => `<rect x="88" y="${256 + k * 24}" width="12" height="10" fill="#b9bec6"/><rect x="260" y="${256 + k * 24}" width="12" height="10" fill="#b9bec6"/>`).join('')}
          <rect x="120" y="262" width="120" height="120" rx="8" fill="#0e1a22"/>
          ${Array.from({ length: 14 }, (_, k) => `<line x1="120" y1="${270 + k * 8}" x2="240" y2="${270 + k * 8}" stroke="#fff" stroke-width="1" opacity=".06"/>`).join('')}
          ${person(180, 322, 1.7, NEO.cyl)}
        </g>
        <path class="draw" pathLength="100" style="--len:100;--d:1.0s;--t:.8s" d="M126 374 H234" fill="none" stroke="${NEO.cyl}" stroke-width="2.2" stroke-linecap="round"/>
        ${T(180, 450, 24, 'DIXIE FLATLINE', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:1.2s' })}
        ${T(180, 478, 13, 'A DEAD HACKER, SAVED ON A CHIP', { f: 'var(--ink-soft)', w: 700, ls: 2, c: 'a', st: '--d:1.5s' })}`,
    },
    // 11 — who is really behind the employer? (no answer on purpose)
    {
      dur: 4.6, dark: true, caps: [{ at: 0, text: 'But who is *really behind*' }, { at: 2.2, text: 'his *mysterious employer?*' }],
      svg: `
        ${[[50, 120], [300, 100], [320, 300], [60, 330], [250, 90]].map(([x, y], i) => `<circle class="a glow" style="--d:${i * .2}s" cx="${x}" cy="${y}" r="2" fill="#fff"/>`).join('')}
        ${T(180, 130, 32, 'WHO PULLS', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        ${T(180, 172, 34, 'THE STRINGS?', { f: NEO.cyl, w: 800, ls: 2, c: 'a', st: '--d:.5s' })}
        <g class="a pop box" style="--d:.9s"><circle cx="180" cy="250" r="38" fill="${NEO.navy}" stroke="${NEO.cyl}" stroke-width="2.4" stroke-dasharray="5 5"/>${T(180, 270, 54, '?', { f: NEO.cyl, w: 800 })}</g>
        <circle class="halo" style="animation-delay:1.3s" cx="180" cy="250" r="38" fill="none" stroke="${NEO.cyl}" stroke-width="2"/>
        <path class="draw" pathLength="100" style="--len:100;--d:1.4s;--t:.5s" d="M180 288 L180 332" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
        <path class="draw" pathLength="100" style="--len:100;--d:1.7s;--t:.5s" d="M150 332 H210" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
        ${['M150 332 L163 474', 'M180 332 L180 420', 'M210 332 L197 474'].map((d, i) => `<path class="draw" pathLength="100" style="--len:100;--d:${(2.0 + i * .2).toFixed(1)}s;--t:.7s" d="${d}" fill="none" stroke="${NEO.cyl}" stroke-width="1.8" stroke-linecap="round"/>`).join('')}
        <g class="a" style="--d:1.0s"><g transform="translate(180 502)">${fig(2.8, '#d9f7fb')}</g></g>
        ${T(180, 530, 13, 'ARMITAGE', { f: '#9aa7b3', w: 800, ls: 3, c: 'a', st: '--d:1.1s' })}`,
    },
    // 12 — wrap-up
    {
      dur: 4.6, cap: 'A cyberpunk classic about *minds, machines, and control.*',
      svg: `
        ${T(180, 150, 13, 'MIND MEETS MACHINE', { f: 'var(--accent)', ls: 4, w: 700, c: 'a' })}
        ${T(180, 204, 34, 'NEUROMANCER', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        ${T(180, 238, 12, 'WILLIAM GIBSON · 1984', { f: 'var(--ink-soft)', ls: 3, c: 'a', st: '--d:.4s' })}
        ${T(180, 346, 20, 'WHEN THE LINE BETWEEN', { f: NEO.cy, w: 800, ls: 1.5, c: 'a', st: '--d:1.1s' })}
        ${T(180, 376, 20, 'MIND AND MACHINE', { f: NEO.cy, w: 800, ls: 1.5, c: 'a', st: '--d:1.45s' })}
        ${T(180, 406, 20, 'DISAPPEARS,', { f: NEO.cy, w: 800, ls: 1.5, c: 'a', st: '--d:1.8s' })}
        ${T(180, 450, 28, 'WHO IS LEFT?', { f: NEO.mg, w: 800, ls: 2, c: 'a', st: '--d:2.3s' })}`,
    },
  ];

  // ---------------------------------------------------------------------------------------------------------------
  // Rendezvous with Rama — amber (Rama itself) on deep space. Calm hard-SF mood; the reel stops before the ending.
  // ---------------------------------------------------------------------------------------------------------------
  const RA = '#f2b552', RAL = '#ffd88a', RAD = '#b8741a';
  // Rama seen from the side: a long ribbed cylinder with an end cap (axis horizontal)
  const ramaSide = (x, y, s, o = {}) => `<g transform="translate(${x} ${y}) scale(${s})"><defs><linearGradient id="rm-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b8581"/><stop offset=".28" stop-color="#3e4f4d"/><stop offset=".7" stop-color="#26322f"/><stop offset="1" stop-color="#151d1c"/></linearGradient><linearGradient id="rm-glint" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".25" stop-color="#fff" stop-opacity=".4"/><stop offset=".8" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><path d="M-100 -26 H100 V26 H-100 A9 26 0 0 1 -100 -26Z" fill="${o.fill || 'url(#rm-body)'}" stroke="${o.stroke || '#10171a'}" stroke-width="1.8" stroke-linejoin="round"/><rect x="-96" y="-21" width="190" height="6" rx="3" fill="url(#rm-glint)"/><ellipse cx="100" cy="0" rx="9" ry="26" fill="${o.cap || '#0f1717'}" stroke="${o.stroke || '#10171a'}" stroke-width="1.8"/><ellipse cx="100" cy="0" rx="4.5" ry="14" fill="none" stroke="#6b8581" stroke-width="1" opacity=".7"/><circle cx="100" cy="0" r="1.8" fill="#9fb9b4"/></g>`;
  // a flat, diagram-style ship (nose to the right), sized ~84 px wide at s=1
  const rship = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="glow" d="M-30 -3 L-42 0 L-30 3Z" fill="${RAL}"/><g fill="#2b2f33"><rect x="-21" y="-27" width="18" height="19" rx="1.5"/><rect x="-21" y="8" width="18" height="19" rx="1.5"/></g><path d="M-12 -21 V-8 M-12 8 V21 M-21 -17.5 H-3 M-21 17.5 H-3" stroke="#6b8581" stroke-width="1"/><rect x="-14" y="-8" width="4" height="16" fill="#2b2f33"/><path d="M-30 -6 H18 Q28 -6 28 0 Q28 6 18 6 H-30Z" fill="#ece8e0" stroke="#2b2f33" stroke-width="1.6" stroke-linejoin="round"/><rect x="2" y="-6" width="6" height="12" fill="${RAD}"/></g>`;
  const RAMA = [
    // 0 — hook
    {
      dur: 4.4, dark: true, caps: [{ at: 0, text: 'A giant, silent *cylinder* enters our solar system.' }, { at: 2.4, text: 'Where do we *even begin?*' }],
      svg: `
        ${[[50, 120], [300, 100], [320, 330], [60, 340], [250, 80], [150, 300]].map(([x, y], i) => `<circle class="a glow" style="--d:${i * .2}s" cx="${x}" cy="${y}" r="2" fill="#fff"/>`).join('')}
        <g class="squad" style="--tx:270px;--ty:0px;animation-delay:.3s;animation-duration:3.6s;animation-timing-function:ease-out"><g class="a" style="--d:.2s">${ramaSide(-90, 480, .9)}</g></g>
        ${T(180, 130, 28, 'A GIANT, SILENT', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <g class="a pop box" style="--d:.6s">${T(180, 176, 42, 'CYLINDER', { f: RA, w: 800, ls: 3 })}</g>
        ${T(180, 216, 22, 'ENTERS OUR', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:1.0s' })}
        ${T(180, 248, 26, 'SOLAR SYSTEM.', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:1.2s' })}
        ${T(180, 336, 26, 'WHERE DO WE', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:2.5s' })}
        <g class="a pop box" style="--d:3.0s">${T(180, 382, 36, 'EVEN BEGIN?', { f: RAL, w: 800, ls: 2 })}</g>`,
    },
    // 1 — title card
    {
      dur: 2.2, cap: 'Arthur C. Clarke’s *Rendezvous with Rama.*',
      svg: `
        <g class="a pop box" style="--d:.2s">
          <rect x="102" y="150" width="156" height="226" rx="7" fill="#fff" stroke="var(--border)" stroke-width="1.5"/>
          <rect x="113" y="161" width="134" height="204" rx="3" fill="#17141f"/>
          ${[[126, 176], [236, 175], [128, 304], [238, 300], [190, 318], [172, 176]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="#fff"/>`).join('')}
          ${ramaSide(180, 262, .55)}
          ${T(180, 200, 9, 'RENDEZVOUS WITH', { f: RAL, ls: 3 })}
          ${T(180, 232, 24, 'RAMA', { f: '#fff', w: 800, ls: 4 })}
          ${T(180, 340, 8, 'ARTHUR C. CLARKE', { f: RAL, ls: 3 })}
        </g>`,
    },
    // 2 — Spaceguard: after a deadly meteor strike, a tracking net watches the sky
    {
      dur: 4.4, caps: [{ at: 0, text: 'After a deadly *meteor strike,* Earth builds' }, { at: 2.2, text: '*Spaceguard,* to track every object in the sky.' }],
      svg: (() => {
        const CX = 180, CY = 360, R = 124;
        const at = (deg, r) => [CX + r * Math.cos(deg * Math.PI / 180), CY + r * Math.sin(deg * Math.PI / 180)];
        // corner-bracket tracking box
        const box = (x, y, k, c, w) => `<path d="M${x - k} ${y - k + 4} V${y - k} H${x - k + 4} M${x + k - 4} ${y - k} H${x + k} V${y - k + 4} M${x + k} ${y + k - 4} V${y + k} H${x + k - 4} M${x - k + 4} ${y + k} H${x - k} V${y + k - 4}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
        const known = [[20, 92], [75, 54], [130, 100], [200, 70], [250, 40], [310, 104]];
        const ticks = Array.from({ length: 24 }, (_, k) => { const [x1, y1] = at(k * 15, R), [x2, y2] = at(k * 15, R - (k % 2 ? 5 : 10)); return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`; }).join('');
        const [e0x, e0y] = at(-34, R), [nx, ny] = at(-136, 104);
        return `
        ${T(180, 130, 12, 'AFTER THE 2077 IMPACT', { f: 'var(--ink-soft)', w: 700, ls: 3, c: 'a', st: '--d:.1s' })}
        ${T(180, 176, 36, 'SPACEGUARD', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.3s' })}
        <g class="a" style="--d:.4s">
          <circle cx="${CX}" cy="${CY}" r="${R}" fill="#fff" fill-opacity=".3" stroke="var(--ink)" stroke-width="2"/>
          <g fill="none" stroke="var(--ink-soft)" stroke-width="1" stroke-dasharray="2 4">${[93, 62, 31].map((r) => `<circle cx="${CX}" cy="${CY}" r="${r}"/>`).join('')}</g>
          <g stroke="var(--ink-soft)" stroke-width=".8" opacity=".7"><line x1="${CX - R}" y1="${CY}" x2="${CX + R}" y2="${CY}"/><line x1="${CX}" y1="${CY - R}" x2="${CX}" y2="${CY + R}"/></g>
          <g stroke="var(--ink)" stroke-width="1.4" stroke-linecap="round">${ticks}</g>
        </g>
        <g class="a" style="--d:.7s"><g class="orb2" style="--s:2.4s;transform-box:view-box;transform-origin:${CX}px ${CY}px">
          <circle cx="${CX}" cy="${CY}" r="${R}" fill="none"/>
          <path d="M${CX} ${CY} L${CX + R} ${CY} A${R} ${R} 0 0 0 ${e0x.toFixed(1)} ${e0y.toFixed(1)}Z" fill="var(--ink)" opacity=".1"/>
          <line x1="${CX}" y1="${CY}" x2="${CX + R}" y2="${CY}" stroke="var(--ink)" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>
        </g></g>
        <g class="a" style="--d:.5s"><circle cx="${CX}" cy="${CY}" r="10" fill="#3f7f8c"/><circle cx="${CX - 3}" cy="${CY - 3}" r="3.5" fill="#fff" opacity=".35"/></g>
        <g class="a" style="--d:.5s"><text x="${CX}" y="${CY + 27}" font-size="9" font-weight="800" text-anchor="middle" letter-spacing="2" fill="var(--ink)" style="paint-order:stroke;stroke:#e9e6e1;stroke-width:4px;stroke-linejoin:round">EARTH</text></g>
        ${known.map(([deg, r], i) => { const [x, y] = at(deg, r), d = (1.0 + i * .22).toFixed(2); return `<g class="a pop box" style="--d:${d}s"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="var(--ink)"/>${box(x, y, 9, 'var(--ink-soft)', 1.4)}</g>`; }).join('')}
        <g class="a pop box" style="--d:3.0s"><circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="4.5" fill="${RAD}"/>${box(nx, ny, 12, RAD, 2.2)}</g>
        <g class="a" style="--d:3.0s"><circle class="halo" style="animation-delay:3.1s" cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="8" fill="none" stroke="${RAD}" stroke-width="2"/></g>
        ${pill(nx, ny - 32, 0, 0, RAD, 'NEW OBJECT', { d: 3.2, pop: 1 })}`;
      })(),
    },
    // 3 — discovery: 2130, a 50 km spinning cylinder
    {
      dur: 4.6, caps: [{ at: 0, text: 'In 2130, it appears: a cylinder' }, { at: 2.2, text: '*50 km long,* spinning in silence.' }],
      svg: `
        ${T(180, 150, 13, 'IN THE YEAR', { f: 'var(--ink-soft)', ls: 4, w: 700, c: 'a', st: '--d:.1s' })}
        <g class="a pop box" style="--d:.3s">${T(180, 214, 58, '2130', { f: 'var(--ink)', w: 800, ls: 4 })}</g>
        <g class="a" style="--d:.8s">${ramaSide(180, 316, 1.4)}</g>
        
        <path class="draw" pathLength="100" style="--len:100;--d:1.4s;--t:.9s" d="M40 384 H320 M40 374 V394 M320 374 V394" fill="none" stroke="var(--ink)" stroke-width="2.2" stroke-linecap="round"/>
        ${pill(180, 384, 0, 0, RAD, '50 KM', { d: 2.0, pop: 1 })}
        <path class="draw" pathLength="100" style="--len:100;--d:1.6s;--t:.7s" d="M338 280 V352 M330 280 H346 M330 352 H346" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linecap="round"/>
        ${T(336, 268, 11, '20 KM', { f: 'var(--ink-soft)', w: 800, ls: 1, c: 'a', st: '--d:2.2s' })}
        <g class="a pop box" style="--d:2.8s">${T(180, 470, 24, 'A SPINNING WORLD', { f: RAD, w: 800, ls: 3 })}</g>`,
    },
    // 4 — the name: Greek and Roman names ran out
    {
      dur: 4.2, cap: 'Out of Greek and Roman names, astronomers call it *Rama.*',
      svg: `
        ${[['JUPITER', 180], ['APOLLO', 226], ['HERMES', 272]].map(([n, y], i) => `${T(180, y, 32, n, { f: 'var(--ink-soft)', w: 800, ls: 5, c: 'a', st: `--d:${(.2 + i * .2).toFixed(1)}s` })}<line class="strike" style="animation-delay:${(.9 + i * .35).toFixed(2)}s" x1="76" y1="${y - 11}" x2="284" y2="${y - 11}" stroke="var(--red)" stroke-width="4" stroke-linecap="round"/>`).join('')}
        <g class="a pop box" style="--d:2.3s">${T(180, 408, 72, 'RAMA', { f: RAD, w: 800, ls: 4 })}</g>
        ${T(180, 444, 12, 'A NAME FROM HINDU EPICS', { f: 'var(--ink-soft)', w: 700, ls: 3, c: 'a', st: '--d:2.9s' })}`,
    },
    // 5 — Endeavour flies out from Earth's orbit to cross Rama's path toward the Sun
    {
      dur: 4.6, caps: [{ at: 0, text: 'Only one ship is close enough:' }, { at: 2.0, text: '*Endeavour* flies out to cross Rama’s path.' }],
      svg: (() => {
        const SX = 170, SY = 400;
        const ramaIn = 'M350 120 C310 170 281.5 215 263.3 257.5';
        const ramaOut = 'M263.3 257.5 C245 300 237 340 238 380 C240 450 280 520 340 580';
        const ship = 'M85 340 C108 262 186 230 247 251';
        const ticks = Array.from({ length: 36 }, (_, k) => { const a = k * 10 * Math.PI / 180, r1 = 150, r2 = k % 3 ? 146 : 141; return `<line x1="${(SX + r1 * Math.cos(a)).toFixed(1)}" y1="${(SY + r1 * Math.sin(a)).toFixed(1)}" x2="${(SX + r2 * Math.cos(a)).toFixed(1)}" y2="${(SY + r2 * Math.sin(a)).toFixed(1)}"/>`; }).join('');
        return `
        ${T(180, 130, 36, 'ENDEAVOUR', { f: RAD, w: 800, ls: 3, c: 'a', st: '--d:.1s' })}
        ${T(180, 158, 12, 'THE ONLY SHIP CLOSE ENOUGH', { f: 'var(--ink-soft)', w: 700, ls: 3, c: 'a', st: '--d:.3s' })}
        <g class="a" style="--d:.2s">
          <circle cx="${SX}" cy="${SY}" r="150" fill="none" stroke="var(--ink-soft)" stroke-width="1" stroke-dasharray="2 4"/>
          <g stroke="var(--ink)" stroke-width="1.2" stroke-linecap="round" opacity=".6">${ticks}</g>
          <circle cx="${SX}" cy="${SY}" r="62" fill="none" stroke="var(--ink-soft)" stroke-width="1" stroke-dasharray="2 4"/>
          <circle cx="${SX}" cy="${SY}" r="104" fill="none" stroke="var(--ink)" stroke-width="1.4"/>
          <circle cx="${SX}" cy="${SY}" r="16" fill="#ffb347" opacity=".25"/><circle cx="${SX}" cy="${SY}" r="9" fill="#ffb347"/>
          <circle cx="85" cy="340" r="7" fill="#3f7f8c"/>
        </g>
        ${T(SX, SY + 30, 9, 'SUN', { f: 'var(--ink-soft)', w: 800, ls: 2, c: 'a', st: '--d:.3s' })}
        ${T(85, 362, 9, 'EARTH', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.3s' })}
        <g class="a" style="--d:.3s"><path d="${ramaIn}" fill="none" stroke="var(--ink)" stroke-width="1.4" stroke-dasharray="4 5" opacity=".55"/><path d="${ramaOut}" fill="none" stroke="var(--ink)" stroke-width="1.4" stroke-dasharray="4 5" opacity=".3"/></g>
        ${T(254, 340, 9, 'RAMA’S PATH', { f: 'var(--ink-soft)', w: 800, ls: 2, a: 'start', c: 'a', st: '--d:.4s' })}
        <path class="draw" pathLength="100" style="--len:100;--d:.8s;--t:2.3s;animation-timing-function:ease-in-out" d="${ship}" fill="none" stroke="${RAD}" stroke-width="2" stroke-linecap="round"/>
        <g class="sunpath" style="offset-path:path('${ramaIn}');offset-rotate:auto;--t:2.9s;--d:.2s;animation-timing-function:linear">${ramaSide(0, 0, .2)}</g>
        <g class="sunpath" style="offset-path:path('${ship}');offset-rotate:auto;--t:2.3s;--d:.8s;animation-timing-function:ease-in-out"><g class="a" style="--d:.7s">${rship(0, 0, .5)}</g></g>
        <g class="a" style="--d:3.1s"><circle class="halo" cx="256" cy="254" r="22" fill="none" stroke="${RAD}" stroke-width="2"/></g>
        ${pill(250, 212, 0, 0, RAD, 'RENDEZVOUS', { d: 3.2, pop: 1 })}`;
      })(),
    },
    // 6 — inside: looking down the length of the cylinder; the lights come on
    {
      dur: 4.8, dark: true, caps: [{ at: 0, text: 'Inside, a hollow world wakes up:' }, { at: 1.9, text: '*the lights come on,* and the ground *curves up* all around.' }],
      svg: (() => {
        const CX = 180, CY = 362, R = 150, RF = 14;
        const pt = (deg, r) => [CX + r * Math.cos(deg * Math.PI / 180), CY + r * Math.sin(deg * Math.PI / 180)];
        const f = ([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`;
        const band = (d0, d1, r1, r2) => `M${f(pt(d0, r2))} A${r2} ${r2} 0 0 1 ${f(pt(d1, r2))} L${f(pt(d1, r1))} A${r1} ${r1} 0 0 0 ${f(pt(d0, r1))}Z`;
        const lights = [30, 150, 270], lands = [90, 210, 330];
        const rings = [1.15, 1.4, 1.75, 2.2, 2.9, 3.9, 5.4, 7.6].map((z, i) => `<circle class="a" style="--d:${(.9 - i * .08).toFixed(2)}s" cx="${CX}" cy="${CY}" r="${(R / z).toFixed(1)}" fill="none" stroke="#0c0f10" stroke-width="${(1.6 / Math.sqrt(z)).toFixed(2)}" opacity=".45"/>`).join('');
        const blds = lands.map((m, li) => [1.3, 1.9, 2.8, 4.2].map((z, zi) => [-30, -14, 12, 28].map((o, oi) => {
          const n = li * 37 + zi * 7 + oi; if (nrnd(n + 300) < .35 || (m === 90 && z < 1.5 && Math.abs(o) < 20)) return '';
          const [x, y] = pt(m + o, R / z - 2), w = 15 / z, h = (12 + nrnd(n + 500) * 22) / z;
          return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${m + o - 90})"><rect x="${(-w / 2).toFixed(1)}" y="${(-h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="#8aa29e"/></g>`;
        }).join('')).join('')).join('');
        return `
        ${T(180, 112, 24, 'A WORLD INSIDE', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.1s' })}
        ${T(180, 148, 30, 'A CYLINDER', { f: RA, w: 800, ls: 3, c: 'a', st: '--d:.3s' })}
        <defs>
          <clipPath id="rm-tube"><circle cx="${CX}" cy="${CY}" r="${R}"/></clipPath>
          <radialGradient id="rm-depth" cx="${CX}" cy="${CY}" r="${R}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#050707" stop-opacity=".95"/><stop offset=".35" stop-color="#050707" stop-opacity=".55"/><stop offset="1" stop-color="#050707" stop-opacity="0"/></radialGradient>
        </defs>
        <g clip-path="url(#rm-tube)">
          <g class="a" style="--d:.3s"><circle cx="${CX}" cy="${CY}" r="${R}" fill="#4f6663"/>${lights.map((m) => `<path d="${band(m - 11, m + 11, RF, R)}" fill="#2c2b24"/>`).join('')}${blds}</g>
          <g class="a" style="--d:1.5s">${lights.map((m) => `<path d="${band(m - 11, m + 11, RF, R)}" fill="${RAL}"/>`).join('')}</g>
          <circle cx="${CX}" cy="${CY}" r="${R}" fill="url(#rm-depth)"/>
          ${rings}
          <circle class="a" style="--d:.3s" cx="${CX}" cy="${CY}" r="${RF}" fill="#0c0f10"/>
        </g>
        <circle class="a" style="--d:.3s" cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="#26322f" stroke-width="10"/>
        <g class="a pop box" style="--d:1.0s"><g transform="translate(180 ${CY + R - 20})">${fig(1.5)}</g></g>
        <g class="a pop box" style="--d:2.6s"><g transform="translate(${f(pt(330, R / 1.9 - 2)).replace(' ', ' ')}) rotate(240)">${fig(.55)}</g></g>
        <g class="a pop box" style="--d:3.0s"><g transform="translate(${f(pt(210, R / 1.6 - 2))}) rotate(120)">${fig(.7)}</g></g>`;
      })(),
    },
    // 7 — a giant stairway down the curved end wall, from the hub to the plain
    {
      dur: 4.4, caps: [{ at: 0, text: 'From the hub, *giant stairways* lead down' }, { at: 2.2, text: 'to the plain, *kilometres* below.' }],
      svg: (() => {
        const P = [[86, 184], [92, 384], [196, 500], [330, 512]];
        const bz = (t) => [0, 1].map((k) => (1 - t) ** 3 * P[0][k] + 3 * (1 - t) ** 2 * t * P[1][k] + 3 * (1 - t) * t * t * P[2][k] + t ** 3 * P[3][k]);
        // even spacing along the curve
        const fine = Array.from({ length: 401 }, (_, i) => bz(i / 400)); const L = [0];
        for (let i = 1; i < fine.length; i++) L.push(L[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]));
        const N = 22, pts = Array.from({ length: N + 1 }, (_, k) => fine[L.findIndex((l) => l >= L[L.length - 1] * k / N)] || fine[400]);
        const stair = pts.slice(1).map(([x, y]) => `H${x.toFixed(1)} V${y.toFixed(1)}`).join(' ');
        const nrm = (i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy); return [dy / m, -dx / m]; };
        const rail = pts.map(([x, y], i) => { const [nx, ny] = nrm(i); return [x + nx * 20, y + ny * 20]; });
        const back = pts.slice().reverse().map(([x, y], j) => { const [nx, ny] = nrm(N - j); return `L${(x - nx * 10).toFixed(1)} ${(y - ny * 10).toFixed(1)}`; }).join(' ');
        const walk = `M${pts.map(([x, y], i) => { const [nx, ny] = nrm(i); return `${(x + nx * 3).toFixed(1)} ${(y + ny * 3).toFixed(1)}`; }).join(' L')}`;
        return `
        ${T(180, 116, 26, 'A GIANT STAIRWAY', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.1s' })}
        <g class="a" style="--d:.2s"><path d="M24 184 H${P[0][0]} C${P[1][0]} ${P[1][1]} ${P[2][0]} ${P[2][1]} ${P[3][0]} ${P[3][1]} H336 V566 H24Z" fill="#c9cecb"/><path d="M24 184 H${P[0][0]} C${P[1][0]} ${P[1][1]} ${P[2][0]} ${P[2][1]} ${P[3][0]} ${P[3][1]} H336" fill="none" stroke="var(--ink-soft)" stroke-width="1.4"/></g>
        <g class="a" style="--d:.5s"><path d="M${P[0][0]} ${P[0][1]} ${stair} ${back}Z" fill="#3e4f4d" stroke="#1b2423" stroke-width="1.4" stroke-linejoin="round"/></g>
        <path class="draw" pathLength="100" style="--len:100;--d:.8s;--t:1.2s" d="M${rail.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')}" fill="none" stroke="var(--ink-soft)" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
        ${T(54, 172, 11, 'HUB', { f: 'var(--ink-soft)', w: 800, ls: 3, c: 'a', st: '--d:.4s' })}
        ${T(292, 548, 11, 'PLAIN', { f: 'var(--ink-soft)', w: 800, ls: 3, c: 'a', st: '--d:1.6s' })}
        <g class="sunpath" style="offset-path:path('${walk}');--t:2.6s;--d:1.4s;animation-timing-function:ease-in-out"><g class="a" style="--d:.9s">${fig(.55, RAD)}</g></g>`;
      })(),
    },
    // 8 — the Cylindrical Sea: the standard ramaSide cylinder with a cutaway window onto the frozen ring around its middle
    {
      dur: 4.4, caps: [{ at: 0, text: 'Around its middle runs *a frozen sea,*' }, { at: 2.2, text: 'a ring of ice that *circles the whole world.*' }],
      svg: `
        ${T(180, 146, 30, 'A SEA INSIDE', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.1s' })}
        ${T(180, 172, 12, 'THE CYLINDRICAL SEA', { f: 'var(--ink-soft)', w: 700, ls: 3, c: 'a', st: '--d:.3s' })}
        <g class="a" style="--d:.3s">${ramaSide(172, 330, 1.45)}</g>
        <g transform="translate(172 330) scale(1.45)">
          <g class="a" style="--d:.8s"><rect x="-66" y="-21" width="132" height="42" rx="3" fill="#4f6663" stroke="#10171a" stroke-width="1.4"/>${[-14, -1.5, 11].map((y) => `<rect x="-64" y="${y}" width="128" height="3" fill="${RAL}" opacity=".5"/>`).join('')}</g>
          <g class="a pop box" style="--d:1.3s"><path d="M-12 -21 A7 21 0 0 1 -12 21 H12 A7 21 0 0 0 12 -21Z" fill="#b9e2ea" stroke="#3f7f8c" stroke-width="1.2"/><path d="M-4 -14 L2 -6 L-1 3 M6 6 L2 13" fill="none" stroke="#3f7f8c" stroke-width=".9" stroke-linecap="round"/></g>
        </g>
        <path class="draw" pathLength="100" style="--len:100;--d:2.2s;--t:.5s" d="M172 438 V376" fill="none" stroke="var(--ink-soft)" stroke-width="1.6" stroke-linecap="round"/>
        <g class="a pop box" style="--d:2.4s">${T(172, 462, 16, 'FROZEN SEA', { f: '#3f7f8c', w: 800, ls: 3 })}</g>`,
    },
    // 9 — Rama dives at the Sun
    {
      dur: 4.6, dark: true, caps: [{ at: 0, text: 'Rama swings toward the *Sun,*' }, { at: 2.2, text: 'perhaps to *refuel,* then slingshot onward.' }],
      svg: (() => {
        const route = 'M350 110 C250 200 170 250 172 330 C174 420 250 500 350 560';
        return `
        ${[[50, 140], [300, 90], [40, 530], [320, 400], [230, 60]].map(([x, y], i) => `<circle class="a glow" style="--d:${i * .2}s" cx="${x}" cy="${y}" r="2" fill="#fff"/>`).join('')}
        ${T(180, 128, 24, 'A DIVE TOWARD', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        ${T(180, 168, 36, 'THE SUN', { f: RA, w: 800, ls: 3, c: 'a', st: '--d:.5s' })}
        <g class="a pop box" style="--d:.3s"><circle class="glow" cx="100" cy="340" r="98" fill="#ffb347" opacity=".14"/><circle cx="100" cy="340" r="74" fill="#ffb347" opacity=".22"/><circle cx="100" cy="340" r="52" fill="#ffd27a"/><circle cx="86" cy="326" r="20" fill="#fff" opacity=".25"/></g>
        <path class="draw" pathLength="100" style="--len:100;--d:.8s;--t:3.2s;animation-timing-function:linear" d="${route}" fill="none" stroke="${RA}" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>
        <g class="sunpath" style="offset-path:path('${route}');offset-rotate:auto;--t:3.2s;--d:.8s;animation-timing-function:linear">${ramaSide(0, 0, .2)}</g>`;
      })(),
    },
    // 10 — only weeks before Rama reaches the Sun
    {
      dur: 4.2, caps: [{ at: 0, text: 'They have only *weeks* before Rama' }, { at: 2.1, text: 'reaches *the Sun.*' }],
      svg: `
        <g class="a pop box" style="--d:.2s">${T(180, 214, 64, 'WEEKS', { f: 'var(--ink)', w: 800, ls: 4 })}</g>
        ${T(180, 246, 14, 'NOT YEARS', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.6s' })}
        <rect class="a" style="--d:.5s" x="40" y="352" width="280" height="20" rx="10" fill="#e4dccb" stroke="var(--ink)" stroke-width="2"/>
        <rect class="grow" style="--t:2.6s;--d:.9s" x="42" y="354" width="276" height="16" rx="8" fill="${RA}"/>
        <rect class="a" style="--d:.7s" x="262" y="352" width="58" height="20" rx="10" fill="var(--red)" opacity=".85"/>
        <g class="squad" style="--tx:190px;--ty:0px;animation-delay:.9s;animation-duration:2.6s;animation-timing-function:linear"><g class="a" style="--d:.6s">${rship(66, 326, .7)}</g></g>
        ${T(48, 402, 12, 'ARRIVAL', { f: 'var(--ink-soft)', w: 800, ls: 2, a: 'start', c: 'a', st: '--d:.8s' })}
        ${T(312, 402, 12, 'THE SUN', { f: 'var(--red)', w: 800, ls: 2, a: 'end', c: 'a', st: '--d:.8s' })}`,
    },
    // 11 — who built it, and why? (no answer on purpose)
    {
      dur: 4.2, dark: true, caps: [{ at: 0, text: 'Who built it?' }, { at: 1.8, text: 'And *what does it want?*' }],
      svg: `
        ${[[50, 130], [300, 110], [320, 460], [40, 440], [200, 90]].map(([x, y], i) => `<circle class="a glow" style="--d:${i * .2}s" cx="${x}" cy="${y}" r="2" fill="#fff"/>`).join('')}
        ${T(180, 160, 36, 'WHO BUILT IT?', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <g class="a pop box" style="--d:.7s">${ramaSide(180, 310, 1.3)}</g>
        <g class="a pop box" style="--d:1.9s">${T(180, 470, 34, 'AND WHY?', { f: RAL, w: 800, ls: 3 })}</g>`,
    },
    // 12 — wrap-up
    {
      dur: 4.6, cap: 'A hard-SF classic about *first contact* and *our place in space.*',
      svg: `
        ${T(180, 150, 13, 'FIRST CONTACT', { f: 'var(--accent)', ls: 4, w: 700, c: 'a' })}
        ${T(180, 200, 34, 'RENDEZVOUS', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        ${T(180, 240, 34, 'WITH RAMA', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.35s' })}
        ${T(180, 272, 12, 'ARTHUR C. CLARKE · 1973', { f: 'var(--ink-soft)', ls: 3, c: 'a', st: '--d:.5s' })}
        ${T(180, 350, 19, 'FACING AN UNKNOWN', { f: RAD, w: 800, ls: 1.2, c: 'a', st: '--d:1.2s' })}
        ${T(180, 378, 19, 'THAT NEVER ANSWERS,', { f: RAD, w: 800, ls: 1.2, c: 'a', st: '--d:1.6s' })}
        ${T(180, 424, 27, 'DO WE ONLY MEET', { f: 'var(--red)', w: 800, ls: 1.5, c: 'a', st: '--d:2.2s' })}
        ${T(180, 458, 27, 'OUR OWN FEARS?', { f: 'var(--red)', w: 800, ls: 1.5, c: 'a', st: '--d:2.5s' })}`,
    },
  ];

  /* ================= The Stainless Steel Rat (Harry Harrison, 1961) ================= */
  // Steel greys + one signal red. Hero: a geometric steel rat emblem. Covers the first third only (no Angelina, no ending).
  const SR = '#d8463a', SRL = '#ff8a72', SRD = '#9e2f25';
  const ST = { hi: '#dfe5e8', lt: '#a9b4bb', md: '#6c7880', dk: '#46525a', ol: '#20282d' };
  // flat, faceted steel rat emblem, nose to +x, feet at y ≈ 12.5; ≈150 px long (curled tail included) at s = 1.
  // Flat fills only (no gradient), pointed snout, round ear with a steel inner ear (a pointed ear read as a little house; a red inner ear read as an eye), a riveted steel band, feet, a curled tail:
  // the old rounded, shaded body with a straight tail read as a computer mouse.
  const srRat = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" stroke-linejoin="round" stroke-linecap="round">`
    + `<path d="M-36 4 C-56 8 -64 -8 -78 -8 C-90 -8 -92 4 -84 8" fill="none" stroke="${ST.md}" stroke-width="3.4"/>`
    + `<path d="M-26 8 L-28 12.5 H-16 L-15 8 M20 8 L19 12.5 H30 L30 8" fill="${ST.md}" stroke="${ST.md}" stroke-width="1.6"/>`
    + `<path d="M-38 8 L-37 -5 L-27 -18 L-10 -24 L8 -22 L26 -13 L45 -3 L57 4 L46 8 Z" fill="${ST.lt}" stroke="${ST.ol}" stroke-width="1.8"/>`
    + `<path d="M-37 2 H32 L46 8 H-38 Z" fill="${ST.md}"/>`
    + `<path d="M-37 -5 L-27 -18 L-10 -24 L8 -22" fill="none" stroke="${ST.hi}" stroke-width="2"/>`
    + `<path d="M-4 -23 V2" stroke="${ST.ol}" stroke-width="1" opacity=".55"/>`
    + [-28, -14, 2, 18].map((rx) => `<circle cx="${rx}" cy="5" r="1.4" fill="${ST.hi}"/>`).join('')
    + `<ellipse cx="19" cy="-26" rx="8.5" ry="10" transform="rotate(-18 19 -26)" fill="${ST.hi}" stroke="${ST.ol}" stroke-width="1.6"/><ellipse cx="20.5" cy="-24.5" rx="4.2" ry="6" transform="rotate(-18 20.5 -24.5)" fill="${ST.md}"/>`
    + `<circle cx="37" cy="-6" r="2.3" fill="${ST.ol}"/><circle cx="56.5" cy="4" r="2.6" fill="${ST.ol}"/>`
    + `<path d="M50 2 L64 -3 M50 4.5 L64 8" stroke="${ST.lt}" stroke-width="1"/></g>`;
  // side-view spaceship, nose to +x, ≈ 290 px wide at s = 1. mode: 'plan' (blueprint lines), 'solid' (silhouette)
  const srShip = (x, y, s, o = {}) => {
    const solid = o.mode === 'solid', fill = solid ? ST.lt : '#f6f1e4', sk = o.stroke || (solid ? ST.ol : 'var(--ink)');
    const hull = 'M-128 -20 H70 Q118 -20 130 0 Q118 20 70 20 H-128 Q-138 20 -138 0 Q-138 -20 -128 -20Z';
    const cabins = `<rect x="-96" y="-36" width="150" height="16" rx="3" fill="${fill}" stroke="${sk}" stroke-width="1.6"/>${solid ? '' : Array.from({ length: 12 }, (_, k) => `<rect x="${-90 + k * 12}" y="-31" width="5" height="5" rx="1" fill="var(--ink-soft)"/>`).join('')}`;
    const pods = `<rect x="-92" y="20" width="56" height="10" rx="2" fill="${fill}" stroke="${sk}" stroke-width="1.4"/><rect x="-24" y="20" width="56" height="10" rx="2" fill="${fill}" stroke="${sk}" stroke-width="1.4"/>`;
    return `<g transform="translate(${x} ${y}) scale(${s})">${o.cabins === false ? '' : o.cabinsWrap ? o.cabinsWrap(cabins + pods) : cabins + pods}<rect x="-150" y="-14" width="13" height="9" rx="2" fill="${solid ? ST.md : fill}" stroke="${sk}" stroke-width="1.4"/><rect x="-150" y="5" width="13" height="9" rx="2" fill="${solid ? ST.md : fill}" stroke="${sk}" stroke-width="1.4"/><path d="${hull}" fill="${fill}" stroke="${sk}" stroke-width="${solid ? 1.6 : 2}" stroke-linejoin="round"/>${solid ? '' : '<path d="M-110 0 H96" stroke="var(--ink-soft)" stroke-width="1" stroke-dasharray="3 6"/>'}${o.extra || ''}</g>`;
  };
  const SR_HULL = 'M-128 -20 H70 Q118 -20 130 0 Q118 20 70 20 H-128 Q-138 20 -138 0 Q-138 -20 -128 -20Z';
  const srStars = (pts) => pts.map(([x, y], i) => `<circle class="a glow" style="--d:${(i * .2).toFixed(1)}s" cx="${x}" cy="${y}" r="1.8" fill="#fff"/>`).join('');
  const STEEL_RAT = [
    // 0 — hook
    {
      dur: 4.4, dark: true, caps: [{ at: 0, text: 'A perfect society has one problem left:' }, { at: 2.3, text: '*its last thief.*' }],
      svg: `
        ${srStars([[46, 96], [306, 84], [322, 300], [40, 330], [250, 410]])}
        ${T(180, 150, 22, 'WHAT DOES A', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        ${T(180, 190, 26, 'PERFECT SOCIETY', { f: ST.hi, w: 800, ls: 2, c: 'a', st: '--d:.5s' })}
        ${T(180, 228, 22, 'DO WITH ITS', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.9s' })}
        <g class="a pop box" style="--d:2.4s">${T(180, 286, 36, 'LAST THIEF?', { f: SRL, w: 800, ls: 2 })}</g>
        <path class="a" style="--d:.4s" d="M24 470 H336" stroke="${ST.dk}" stroke-width="1.4"/>
        <g class="squad" style="--tx:260px;--ty:0px;animation-delay:.6s;animation-duration:3s;animation-timing-function:ease-out">${srRat(-80, 460, .8)}</g>`,
    },
    // 1 — title card
    {
      dur: 2.2, cap: 'Harry Harrison’s *The Stainless Steel Rat.*',
      svg: `
        <g class="a pop box" style="--d:.2s">
          <rect x="92" y="150" width="176" height="226" rx="7" fill="#fff" stroke="var(--border)" stroke-width="1.5"/>
          <rect x="103" y="161" width="154" height="204" rx="3" fill="#1d2428"/>
          ${T(180, 200, 9, 'THE STAINLESS', { f: SRL, ls: 3, w: 700 })}
          ${T(180, 228, 20, 'STEEL RAT', { f: '#fff', w: 800, ls: 2 })}
          ${srRat(186, 290, .9)}
          ${T(180, 344, 8, 'HARRY HARRISON', { f: SRL, ls: 3 })}
        </g>`,
    },
    // 2 — the world: crime is 99 % gone
    {
      dur: 4.6, caps: [{ at: 0, text: 'The far future: crime is all but *extinct.*' }, { at: 2.2, text: 'Only *one percent* is left.' }],
      svg: (() => {
        const RR = 6, RC = 6;
        const dots = Array.from({ length: 100 }, (_, i) => { const r = Math.floor(i / 10), c = i % 10; return `<circle class="a" style="--d:${(.5 + r * .07).toFixed(2)}s" cx="${90 + c * 20}" cy="${236 + r * 20}" r="5" fill="${ST.lt}"/>`; }).join('');
        const rx = 90 + RC * 20, ry = 236 + RR * 20;
        return `
        ${T(180, 112, 12, 'IN THE FAR FUTURE', { f: 'var(--ink-soft)', w: 700, ls: 3, c: 'a', st: '--d:.1s' })}
        <g class="a pop box" style="--d:.3s">${T(180, 170, 56, '99%', { f: 'var(--ink)', w: 800, ls: 3 })}</g>
        ${T(180, 198, 12, 'OF ALL CRIME IS GONE', { f: 'var(--ink-soft)', w: 700, ls: 3, c: 'a', st: '--d:.5s' })}
        ${dots}
        <g class="a pop box" style="--d:2.3s"><circle cx="${rx}" cy="${ry}" r="6" fill="${SR}"/></g>
        <g class="a" style="--d:2.4s"><circle class="halo" style="animation-delay:2.5s" cx="${rx}" cy="${ry}" r="9" fill="none" stroke="${SR}" stroke-width="2"/></g>
        ${pill(180, 462, 0, 0, SR, 'ONE PERCENT LEFT', { d: 2.7, pop: 1 })}`;
      })(),
    },
    // 3 — a society of steel with almost no gaps; the rat slips into the only one
    {
      dur: 4.6, dark: true, caps: [{ at: 0, text: 'A society of *ferroconcrete and stainless steel,*' }, { at: 2.2, text: 'where only *a steel rat* finds the gaps.' }],
      svg: (() => {
        const X0 = 40, PW = 70, Y0 = 200, PH = 45, YF = 470, GX = 168, GW = 24, GH = 15;
        const plates = Array.from({ length: 24 }, (_, i) => { const c = i % 4, r = Math.floor(i / 4), x = X0 + c * PW, y = Y0 + r * PH; return `<rect x="${x}" y="${y}" width="${PW}" height="${PH}" fill="#4f5a61" stroke="${ST.ol}" stroke-width="1.4"/><path d="M${x + 3} ${y + PH - 3} V${y + 3} H${x + PW - 3}" fill="none" stroke="${ST.lt}" stroke-width="1" opacity=".35"/>${[[6, 6], [PW - 6, 6], [6, PH - 6], [PW - 6, PH - 6]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r="1.5" fill="${ST.lt}" opacity=".55"/>`).join('')}`; }).join('');
        return `
        ${T(180, 118, 13, 'A SOCIETY OF', { f: ST.lt, w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 160, 26, 'STAINLESS STEEL', { f: ST.hi, w: 800, ls: 2, c: 'a', st: '--d:.3s' })}
        <g class="a" style="--d:.4s">${plates}<rect x="${GX}" y="${YF - GH}" width="${GW}" height="${GH}" fill="#0b0e10"/><path d="M24 ${YF} H336" stroke="${ST.lt}" stroke-width="1.6"/></g>
        <g class="squad" style="--tx:220px;--ty:0px;animation-delay:.9s;animation-duration:2.2s;animation-timing-function:ease-out"><g class="fadeTo" style="animation-delay:3.1s;animation-duration:.4s">${srRat(-62, YF - 12.5 * .42, .42)}</g></g>
        <g class="a" style="--d:1.8s"><path d="M${GX + GW / 2} ${YF + 4} V${YF + 18}" stroke="${SRL}" stroke-width="1.4" stroke-linecap="round"/></g>
        ${T(GX + GW / 2, 502, 10, 'THE ONLY GAP', { f: SRL, w: 800, ls: 2, c: 'a', st: '--d:1.9s' })}`;
      })(),
    },
    // 4 — Slippery Jim, master of disguise
    {
      dur: 4.6, caps: [{ at: 0, text: '*Slippery Jim* diGriz: thief, con man,' }, { at: 2.2, text: 'and a *master of disguise.*' }],
      svg: (() => {
        const card = (rot, dx, dy, d, name, bg, extra) => `<g transform="translate(${180 + dx} ${300 + dy}) rotate(${rot})"><g class="a pop box" style="--d:${d}s">
          <rect x="-75" y="-48" width="150" height="96" rx="6" fill="#efe9dc" stroke="var(--ink)" stroke-width="1.6"/>
          <rect x="-64" y="-36" width="44" height="72" rx="2" fill="${bg}"/>
          <g transform="translate(-42 34)">${fig(2, ST.md)}${extra}</g>
          ${T(-12, -26, name.length > 10 ? 9 : 10, name, { f: 'var(--ink)', w: 800, ls: .5, a: 'start' })}
          <rect x="-12" y="-14" width="70" height="3" rx="1.5" fill="var(--ink-soft)" opacity=".5"/><rect x="-12" y="0" width="50" height="3" rx="1.5" fill="var(--ink-soft)" opacity=".5"/><rect x="-12" y="14" width="60" height="3" rx="1.5" fill="var(--ink-soft)" opacity=".5"/>
        </g></g>`;
        const glasses = `<g fill="none" stroke="${ST.ol}" stroke-width="1.3"><circle cx="-3.4" cy="-51" r="3"/><circle cx="3.4" cy="-51" r="3"/><path d="M-.4 -51 H.4"/></g>`;
        const cap = `<path d="M-9 -58 H9 V-62 Q0 -67 -9 -62Z" fill="${ST.ol}"/><rect x="-9" y="-59.5" width="18" height="2.2" fill="${SR}"/><path d="M7 -58 H13" stroke="${ST.ol}" stroke-width="2" stroke-linecap="round"/>`;
        return `
        ${T(180, 112, 12, 'JAMES BOLIVAR DIGRIZ', { f: 'var(--ink-soft)', w: 700, ls: 3, c: 'a', st: '--d:.1s' })}
        ${T(180, 152, 30, 'SLIPPERY JIM', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.3s' })}
        ${card(-5, -12, -44, .6, 'J. DIGRIZ', '#d9d2c2', '')}
        ${card(0, 0, 0, 1.0, 'GRAND DUKE', '#cfd8dc', glasses)}
        ${card(5, 12, 44, 1.4, 'ADMIRAL THAR', '#e3d3c8', cap)}
        ${pill(180, 466, 0, 0, SR, 'MASTER OF DISGUISE', { d: 2.3, pop: 1 })}`;
      })(),
    },
    // 5 — job one: tunnel into a government warehouse, relabel the goods, sell them legally
    {
      dur: 5.0, caps: [{ at: 0, text: 'Job one: a tunnel into a *government warehouse,*' }, { at: 2.4, text: '*new labels* on the goods, then sell them *legally.*' }],
      svg: (() => {
        const can = (lab) => `<rect x="-5" y="-6.5" width="10" height="13" rx="1.5" fill="${ST.hi}" stroke="var(--ink)" stroke-width="1"/><rect x="-5" y="-2" width="10" height="5" fill="${lab}"/>`;
        const route = 'M240 323 V398 H120 V323';
        const bld = (x, l1, l2) => `<rect x="${x}" y="250" width="100" height="80" fill="#fff" fill-opacity=".55" stroke="var(--ink)" stroke-width="1.8"/><rect x="${x - 4}" y="246" width="108" height="5" fill="var(--ink)"/>${T(x + 50, 278, 9, l1, { f: 'var(--ink)', w: 800, ls: 1.5 })}${T(x + 50, 291, 9, l2, { f: 'var(--ink-soft)', w: 800, ls: 1.5 })}`;
        return `
        ${T(180, 112, 12, 'JOB ONE', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 34, 'THE HEIST', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.3s' })}
        <g class="a" style="--d:.3s">
          <rect x="24" y="190" width="312" height="272" rx="6" fill="#efe9dc" stroke="var(--ink-soft)" stroke-width="1.2"/>
          <path d="M24 330 H336" stroke="var(--ink)" stroke-width="1.6"/>
          <g stroke="var(--ink-soft)" stroke-width="1" opacity=".45">${Array.from({ length: 14 }, (_, k) => `<path d="M${36 + k * 22} 346 l-8 8 M${46 + k * 22} 380 l-8 8 M${32 + k * 22} 428 l-8 8"/>`).join('')}</g>
        </g>
        <g class="a" style="--d:.5s">${bld(44, 'HIS', 'WAREHOUSE')}${bld(216, 'GOVERNMENT', 'WAREHOUSE')}</g>
        <path class="draw" pathLength="100" style="--len:100;--d:.8s;--t:1.1s" d="M120 330 V398 H240 V330" fill="none" stroke="${SR}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        ${T(180, 418, 9, 'TUNNEL', { f: SRD, w: 800, ls: 2, c: 'a', st: '--d:1.6s' })}
        ${[0, 1, 2].map((k) => { const d = 2.0 + k * .3; return `<g class="sunpath" style="offset-path:path('${route}');--t:1.3s;--d:${d.toFixed(1)}s;animation-timing-function:ease-in-out"><g class="a" style="--d:${(d - .2).toFixed(1)}s"><g class="fadeTo" style="animation-delay:${(d + 1.3).toFixed(1)}s;animation-duration:.3s">${can(ST.md)}</g></g></g>`; }).join('')}
        ${[0, 1, 2].map((k) => `<g class="a pop box" style="--d:${(3.4 + k * .15).toFixed(2)}s"><g transform="translate(${66 + k * 15} 323)">${can(SR)}</g></g>`).join('')}
        ${pill(94, 206, 0, 0, SR, 'SOLD LEGALLY', { d: 3.8, pop: 1 })}`;
      })(),
    },
    // 6 — job two: an armoured money truck, and every exit is covered
    {
      dur: 4.6, dark: true, caps: [{ at: 0, text: 'Job two: an armoured *money truck…*' }, { at: 2.2, text: '…and every exit is *already covered.*' }],
      svg: (() => {
        const car = `<rect x="-12" y="-7" width="24" height="14" rx="3" fill="${ST.hi}" stroke="${ST.ol}" stroke-width="1.2"/><rect x="-3" y="-7" width="5" height="14" fill="${SR}"/>`;
        const truck = `<rect x="-18" y="-9" width="26" height="18" rx="2" fill="${ST.lt}" stroke="${ST.ol}" stroke-width="1.4"/><rect x="9" y="-8" width="9" height="16" rx="2.5" fill="${ST.md}" stroke="${ST.ol}" stroke-width="1.2"/>`;
        return `
        ${T(180, 118, 12, 'JOB TWO', { f: ST.lt, w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 156, 30, 'ONE MORE JOB', { f: '#fff', w: 800, ls: 3, c: 'a', st: '--d:.3s' })}
        <g class="a" style="--d:.3s">
          <rect x="285" y="186" width="30" height="300" fill="#2b3338"/><rect x="250" y="305" width="110" height="30" fill="#2b3338"/>
          <path d="M285 186 V486 M315 186 V305 M315 335 V486" stroke="${ST.dk}" stroke-width="1" stroke-dasharray="4 6"/>
          <path d="M250 305 V230 H60 V410 H250 V335" fill="#20282d" stroke="${ST.lt}" stroke-width="2" stroke-linejoin="round"/>
          ${T(155, 254, 9, 'MORAIO’S STORE', { f: ST.lt, w: 800, ls: 2 })}
          ${T(232, 296, 8, 'GATE', { f: ST.lt, w: 800, ls: 2, a: 'end' })}
        </g>
        <g class="squad" style="--tx:118px;--ty:0px;animation-delay:.7s;animation-duration:1.5s;animation-timing-function:ease-in-out"><g class="a" style="--d:.4s"><g transform="translate(118 320)">${truck}</g></g></g>
        <g class="squad" style="--tx:-70px;--ty:0px;animation-delay:2.0s;animation-duration:.9s;animation-timing-function:ease-out"><g transform="translate(400 320)">${car}</g></g>
        <g class="squad" style="--tx:0px;--ty:110px;animation-delay:2.2s;animation-duration:.9s;animation-timing-function:ease-out"><g transform="translate(300 160) rotate(90)">${car}</g></g>
        <g class="squad" style="--tx:0px;--ty:-280px;animation-delay:2.4s;animation-duration:1.0s;animation-timing-function:ease-out"><g transform="translate(300 660) rotate(90)">${car}</g></g>
        ${pill(155, 470, 0, 0, SR, 'TRAPPED', { d: 3.3, pop: 1 })}`;
      })(),
    },
    // 7 — caught by the Special Corps (Inskipp offers him a cigar)
    {
      dur: 4.4, caps: [{ at: 0, text: 'Caught, but not by the police:' }, { at: 2.2, text: 'by the secret *Special Corps.*' }],
      svg: `
        ${T(180, 150, 44, 'CAUGHT', { f: 'var(--ink)', w: 800, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 180, 12, 'BUT NOT BY THE POLICE', { f: 'var(--ink-soft)', w: 700, ls: 3, c: 'a', st: '--d:.4s' })}
        <path class="a" style="--d:.3s" d="M30 470 H330" stroke="var(--ink-soft)" stroke-width="1.4"/>
        <g class="a" style="--d:.5s"><g transform="translate(262 436)">${fig(2.8, ST.dk)}</g><rect x="168" y="390" width="156" height="9" rx="2" fill="${ST.dk}"/><rect x="178" y="399" width="136" height="71" fill="${ST.md}"/><rect x="178" y="399" width="136" height="4" fill="${ST.ol}" opacity=".3"/></g>
        <g class="a" style="--d:.8s"><g transform="translate(96 470)">${fig(2.8, 'var(--ink)')}</g></g>
        <g class="a" style="--d:1.4s"><rect x="186" y="383" width="20" height="5.5" rx="2.7" fill="#8a5a3a"/><circle class="glow" cx="206" cy="385.7" r="1.8" fill="${SR}"/></g>
        <path class="draw" pathLength="100" style="--len:100;--d:1.6s;--t:1.4s" d="M207 380 q-5 -8 0 -15 t0 -15" fill="none" stroke="var(--ink-soft)" stroke-width="1.2" stroke-linecap="round" opacity=".6"/>
        ${pill(180, 260, 0, 0, SR, 'SPECIAL CORPS', { d: 2.3, pop: 1 })}`,
    },
    // 8 — Inskipp the Uncatchable: from wanted man to head of the Corps
    {
      dur: 4.6, caps: [{ at: 0, text: 'Its chief: *Inskipp the Uncatchable,*' }, { at: 2.2, text: 'once the *greatest crook* in the galaxy.' }],
      svg: `
        ${T(180, 112, 12, 'THE CORPS CHIEF', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 156, 40, 'INSKIPP', { f: 'var(--ink)', w: 800, ls: 4, c: 'a', st: '--d:.3s' })}
        <g class="a" style="--d:.5s">
          <rect x="96" y="206" width="168" height="226" rx="3" fill="#efe9dc" stroke="var(--ink)" stroke-width="1.6"/>
          ${T(180, 252, 30, 'WANTED', { f: 'var(--ink)', w: 800, ls: 3 })}
          <rect x="140" y="266" width="80" height="88" rx="2" fill="#d9d2c2"/>
          <g transform="translate(180 352)">${fig(2.5, ST.dk)}</g>
          ${T(180, 382, 12, 'THE UNCATCHABLE', { f: 'var(--ink)', w: 800, ls: 1.5 })}
          <rect x="128" y="396" width="104" height="3" rx="1.5" fill="var(--ink-soft)" opacity=".5"/><rect x="146" y="406" width="68" height="3" rx="1.5" fill="var(--ink-soft)" opacity=".5"/>
        </g>
        <line class="strike" style="animation-delay:1.4s" x1="108" y1="241" x2="252" y2="241" stroke="var(--red)" stroke-width="4" stroke-linecap="round"/>
        ${pill(180, 470, 0, 0, SR, 'NOW HEAD OF THE CORPS', { d: 2.3, pop: 1 })}`,
    },
    // 9 — the offer: who catches a thief? another thief.
    {
      dur: 4.4, dark: true, caps: [{ at: 0, text: 'His offer: who better to catch a thief' }, { at: 2.0, text: 'than *another thief?*' }],
      svg: `
        ${T(180, 196, 28, 'WHO CATCHES', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        ${T(180, 240, 36, 'A THIEF?', { f: ST.hi, w: 800, ls: 3, c: 'a', st: '--d:.5s' })}
        ${T(180, 330, 26, 'ANOTHER', { f: '#fff', w: 800, ls: 3, c: 'a', st: '--d:2.0s' })}
        <g class="a pop box" style="--d:2.3s">${T(180, 392, 58, 'THIEF.', { f: SRL, w: 800, ls: 4 })}</g>
        <g class="a" style="--d:2.8s">${srRat(180, 470, .5)}</g>`,
    },
    // 10 — in the Corps records: a cargo liner's plans share the hull of a battleship
    {
      dur: 5.0, caps: [{ at: 0, text: 'In the Corps records: plans for a *cargo liner…*' }, { at: 2.4, text: '…built on the hull of a *battleship.*' }],
      svg: (() => {
        const S = .78, CX = 190, YA = 300, YB = 412, BOW = CX + 130 * S, STERN = CX - 138 * S;
        const guns = [-84, -22, 40].map((x, i) => `<g class="a pop box" style="--d:${(2.7 + i * .15).toFixed(2)}s"><rect x="${x - 10}" y="-33" width="20" height="13" rx="3" fill="${SR}" stroke="${SRD}" stroke-width="1.4"/><path d="M${x + 10} -29 H${x + 32} M${x + 10} -24 H${x + 32}" stroke="${SRD}" stroke-width="2.6" stroke-linecap="round"/></g>`).join('');
        return `
        ${T(180, 112, 12, 'IN THE CORPS RECORDS', { f: 'var(--ink-soft)', w: 700, ls: 3, c: 'a', st: '--d:.1s' })}
        ${T(180, 160, 32, 'CARGO LINER', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.3s' })}
        <line class="strike" style="animation-delay:2.9s" x1="54" y1="149" x2="306" y2="149" stroke="var(--red)" stroke-width="4" stroke-linecap="round"/>
        <g class="a pop box" style="--d:3.2s">${T(180, 206, 34, 'BATTLESHIP', { f: SR, w: 800, ls: 2 })}</g>
        <g class="a" style="--d:.3s">
          <rect x="22" y="236" width="316" height="226" rx="6" fill="#e3e9ec" stroke="var(--ink-soft)" stroke-width="1.2"/>
          <g stroke="#9aa6ae" stroke-width=".8" opacity=".5">${Array.from({ length: 15 }, (_, k) => `<path d="M${38 + k * 20} 240 V458"/>`).join('')}${Array.from({ length: 11 }, (_, k) => `<path d="M26 ${250 + k * 20} H334"/>`).join('')}</g>
        </g>
        <g class="a" style="--d:.6s">${srShip(CX, YA, S)}</g>
        <g transform="translate(${CX} ${YA}) scale(${S})"><path class="draw" pathLength="100" style="--len:100;--d:1.2s;--t:.9s" d="${SR_HULL}" fill="none" stroke="${SR}" stroke-width="3" stroke-linejoin="round"/></g>
        <path class="draw" pathLength="100" style="--len:100;--d:1.9s;--t:.5s" d="M${STERN.toFixed(1)} ${YA + 20 * S} V${YB - 20 * S}" fill="none" stroke="${SR}" stroke-width="1.4" stroke-dasharray="3 4"/>
        <path class="draw" pathLength="100" style="--len:100;--d:1.9s;--t:.5s" d="M${BOW.toFixed(1)} ${YA} V${YB}" fill="none" stroke="${SR}" stroke-width="1.4" stroke-dasharray="3 4"/>
        <g class="a" style="--d:2.4s">${srShip(CX, YB, S, { cabins: false, stroke: SRD })}</g>
        <g transform="translate(${CX} ${YB}) scale(${S})">${guns}</g>
        ${pill(CX, (YA + YB) / 2 + 4, 0, 0, SR, 'SAME HULL', { d: 2.5, pop: 1 })}`;
      })(),
    },
    // 11 — someone is building a warship on peaceful Cittanuvo. Who? (no answer)
    {
      dur: 4.4, dark: true, caps: [{ at: 0, text: 'On peaceful *Cittanuvo,* someone is building a warship.' }, { at: 2.2, text: '*Who?* That’s Jim’s first job.' }],
      svg: (() => {
        const orbit = 'M196 254 A200 200 0 0 1 258 458';
        return `
        ${srStars([[300, 90], [40, 150], [326, 250], [230, 520], [120, 210]])}
        ${T(180, 124, 26, 'WHO IS', { f: '#fff', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        <g class="a pop box" style="--d:2.2s">${T(180, 170, 34, 'BUILDING IT?', { f: SRL, w: 800, ls: 2 })}</g>
        <g class="a" style="--d:.3s"><circle cx="60" cy="420" r="200" fill="none" stroke="${ST.dk}" stroke-width="1" stroke-dasharray="2 4"/><circle cx="60" cy="420" r="112" fill="#5d7464"/><circle cx="30" cy="388" r="44" fill="#fff" opacity=".08"/><path d="M-52 430 Q20 410 172 436" stroke="#4b5f52" stroke-width="10" fill="none" opacity=".7"/></g>
        ${T(60, 420, 10, 'CITTANUVO', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.5s' })}
        <g class="sunpath" style="offset-path:path('${orbit}');offset-rotate:auto;--t:3.4s;--d:.5s;animation-timing-function:linear"><g class="a" style="--d:.4s">${srShip(0, 0, .24, { mode: 'solid' })}</g></g>`;
      })(),
    },
    // 12 — wrap-up
    {
      dur: 4.6, cap: 'A witty sci-fi caper about *freedom* and *order.*',
      svg: `
        ${T(180, 150, 13, 'A SCI-FI CAPER', { f: 'var(--accent)', ls: 4, w: 700, c: 'a' })}
        ${T(180, 196, 30, 'THE STAINLESS', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        ${T(180, 236, 34, 'STEEL RAT', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.35s' })}
        ${T(180, 268, 12, 'HARRY HARRISON · 1961', { f: 'var(--ink-soft)', ls: 3, c: 'a', st: '--d:.5s' })}
        ${T(180, 346, 18, 'IF A PERFECT SOCIETY', { f: SRD, w: 800, ls: 1.2, c: 'a', st: '--d:1.2s' })}
        ${T(180, 374, 18, 'HAS NO ROOM FOR A RAT,', { f: SRD, w: 800, ls: 1.2, c: 'a', st: '--d:1.6s' })}
        ${T(180, 422, 27, 'IS IT PERFECT?', { f: 'var(--red)', w: 800, ls: 1.5, c: 'a', st: '--d:2.3s' })}`,
    },
  ];

  /* ================= Mistborn: The Final Empire (Brandon Sanderson, 2006) ================= */
  // Ash, mist, hope. Ash-grey days under a red-brown sun, white mist at night. Two accents: molten amber for "burning"
  // metals and Vin, cold blue for the steel lines. Hero figure: a caped figure in a tasselled mistcloak (mbFig).
  // Covers the first half only: no Kelsier's fate, no Lord Ruler's identity or end, no Eleventh Metal, no Inquisitors.
  const MB = '#d9772e', MBL = '#ffb067', MBD = '#9a4a17';
  const SB = '#6fb7ff', SBL = '#b5dcff';
  const MB_CLOAK = '#3a424b', MB_SUN = '#b5482a', MB_ASH = '#8b8680';
  // the eight basic metals: [name, what burning it does, swatch colour] (scene 5 table, scene 6 rows)
  const MB_METALS = [['IRON', 'PULLS METAL', '#6b6f75'], ['STEEL', 'PUSHES METAL', '#a9b4bd'], ['TIN', 'SHARP SENSES', '#c9cbc6'], ['PEWTER', 'STRENGTH', '#8d9196'],
    ['ZINC', 'STIRS EMOTIONS', '#b9c2c9'], ['BRASS', 'CALMS EMOTIONS', '#c9a24a'], ['COPPER', 'HIDES ALLOMANCY', '#b8693a'], ['BRONZE', 'SENSES ALLOMANCY', '#a7793f']];
  // hooded figure in a tasselled mistcloak; feet at (0,0), same frame as fig(). Back of the cloak and side panels over the arms
  // in the cloak colour, tassels on the panels, a hood over the head; the front stays open so the legs read.
  const mbFig = (s, c = MBL, k = MB_CLOAK) => `<g transform="scale(${s})"><path d="M-5 -23.5 Q0 -27 5 -23.5 L11.5 -4.5 H-11.5 Z" fill="${k}"/>${fig(1, c)}`
    + `<path d="M-4.6 -21.6 L-11.8 -4.5 H-7.6 L-3.4 -15.5 Z M4.6 -21.6 L11.8 -4.5 H7.6 L3.4 -15.5 Z" fill="${k}"/>`
    + `<path d="M-11 -5 V-.6 M-8.6 -5 V-1.4 M5.8 -5 V-1.4 M8.6 -5 V-.6 M11 -5 V-1.4 M-5.8 -5 V-1.4" stroke="${k}" stroke-width="1.7" stroke-linecap="butt"/>`
    + `<path d="M-5 -22.6 Q-6 -31.4 0 -31.6 Q6 -31.4 5 -22.6 Q3.8 -28.6 0 -28.8 Q-3.8 -28.6 -5 -22.6 Z" fill="${k}"/></g>`;
  const mbCoin = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#c9cdd2" stroke="#2b3036" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="${(r * .55).toFixed(1)}" fill="none" stroke="#7f878f" stroke-width=".9"/>`;
  // falling ash: flakes drift down once over the scene (climb with a positive --dy, linear)
  const mbAsh = (n, seed, col, dur, y0 = 60, y1 = 420) => Array.from({ length: n }, (_, k) => {
    const x = 10 + nrnd(seed + k) * 340, y = y0 + nrnd(seed + k + 50) * (y1 - y0), dy = 120 + nrnd(seed + k + 90) * 140, r = .9 + nrnd(seed + k + 130) * 1.3;
    return `<g class="climb" style="--dy:${dy.toFixed(0)}px;animation-delay:0s;animation-duration:${dur}s;animation-timing-function:linear"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${col}" opacity=".75"/></g>`;
  }).join('');
  // a soft band of mist (needs a per-scene gradient id)
  const mbMistDef = (id) => `<defs><radialGradient id="${id}"><stop offset="0" stop-color="#e6ecf1" stop-opacity=".55"/><stop offset="1" stop-color="#e6ecf1" stop-opacity="0"/></radialGradient></defs>`;
  const mbMist = (id, cx, cy, rx, ry, d = 0) => `<g class="drift" style="--d:${d}s"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id})"/></g>`;
  // night rooftops (flat silhouettes, no outline)
  const mbRoofs = (y, col = '#262b31') => `<path d="M0 ${y + 18} H52 L70 ${y} L88 ${y + 18} H132 V${y + 6} H196 V${y + 22} H236 L254 ${y + 4} L272 ${y + 22} H360 V640 H0 Z" fill="${col}"/>`;
  // the reign bar: one unbroken 1,000-year reign on a timeline (scenes 2 and 11)
  const MB_X0 = 40, MB_X1 = 320;

  const MISTBORN = [
    // 0 — hook (Serkan's question): ash, an immortal tyrant, a crew of thieves. Where does the plan begin? (Vin, scene 4)
    {
      dur: 5.2, dark: true, caps: [{ at: 0, text: 'A thousand years of ash, an *immortal tyrant,*' }, { at: 2.6, text: 'and a crew of thieves. *Where does the plan begin?*' }],
      svg: `
        ${mbMistDef('mb-m0')}
        ${mbAsh(26, 11, '#6f6a64', 5.2, 40, 460)}
        ${T(180, 140, 16, 'A THOUSAND YEARS OF ASH.', { f: '#fff', w: 800, ls: 1.5, c: 'a', st: '--d:.2s' })}
        ${T(180, 172, 16, 'ONE IMMORTAL TYRANT.', { f: MBL, w: 800, ls: 1.5, c: 'a', st: '--d:1.0s' })}
        ${T(180, 204, 16, 'A CREW OF THIEVES.', { f: '#fff', w: 800, ls: 1.5, c: 'a', st: '--d:2.6s' })}
        ${T(180, 284, 26, 'WHERE DOES', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:3.2s' })}
        <g class="a pop box" style="--d:3.5s">${T(180, 322, 26, 'THE PLAN BEGIN?', { f: MBL, w: 800, ls: 2 })}</g>
        ${mbRoofs(470)}
        ${mbMist('mb-m0', 180, 470, 230, 40, 0)}
        ${[[146, 2], [180, 2.3], [214, 2]].map(([x, s], i) => `<g class="a" style="--d:${(2.7 + i * .15).toFixed(2)}s"><g transform="translate(${x} 478)">${mbFig(s, '#cfd6dd', '#6f7a86')}</g></g>`).join('')}`,
    },
    // 1 — cover
    {
      dur: 2.2, cap: 'Brandon Sanderson’s *Mistborn: The Final Empire.*',
      svg: `
        ${mbMistDef('mb-m1')}
        <g class="a pop box" style="--d:.2s">
          <rect x="92" y="150" width="176" height="226" rx="7" fill="#fff" stroke="var(--border)" stroke-width="1.5"/>
          <rect x="103" y="161" width="154" height="204" rx="3" fill="#1d2226"/>
          <circle cx="222" cy="232" r="13" fill="${MB_SUN}" opacity=".85"/>
          ${T(180, 196, 22, 'MISTBORN', { f: '#fff', w: 800, ls: 2 })}
          ${T(180, 214, 8, 'THE FINAL EMPIRE', { f: MBL, ls: 3, w: 700 })}
          <ellipse cx="180" cy="322" rx="78" ry="16" fill="url(#mb-m1)"/>
          <g transform="translate(180 330)">${mbFig(2.3, MBL, '#6f7a86')}</g>
          ${T(180, 352, 8, 'BRANDON SANDERSON', { f: MBL, ls: 3 })}
        </g>`,
    },
    // 2 — one reign of a thousand years against many short lifetimes
    {
      dur: 4.6, caps: [{ at: 0, text: 'The *Lord Ruler* has ruled since the sky turned to ash:' }, { at: 2.4, text: 'an *emperor who never dies.*' }],
      svg: (() => {
        const W = MB_X1 - MB_X0, life = W * 60 / 1000;
        const lives = Array.from({ length: 30 }, (_, k) => {
          const row = k % 3, x = MB_X0 + (k * 9.4 + row * 6) % (W - life), y = 352 + row * 14;
          return `<rect class="grow" style="--d:${(1.5 + k * .03).toFixed(2)}s;--t:.4s" x="${x.toFixed(1)}" y="${y}" width="${life.toFixed(1)}" height="6" rx="3" fill="var(--ink-soft)" opacity=".7"/>`;
        }).join('');
        return `
        ${T(180, 112, 12, 'THE FINAL EMPIRE', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        <g class="a pop box" style="--d:.3s">${T(180, 186, 64, '1,000', { f: 'var(--ink)', w: 800, ls: 3 })}</g>
        ${T(180, 216, 13, 'YEARS · ONE RULER', { f: MBD, w: 800, ls: 3, c: 'a', st: '--d:.5s' })}
        <g class="a" style="--d:.4s"><path d="M${MB_X0} 340 H${MB_X1}" stroke="var(--ink)" stroke-width="1.4"/>${[0, 250, 500, 750, 1000].map((yr) => { const x = MB_X0 + W * yr / 1000; return `<path d="M${x} 336 V344" stroke="var(--ink)" stroke-width="1.4"/>`; }).join('')}
          ${T(MB_X0, 418, 10, 'YEAR 0', { f: 'var(--ink-soft)', w: 800, ls: 2, a: 'start' })}${T(MB_X1, 418, 10, '1,000', { f: 'var(--ink-soft)', w: 800, ls: 2, a: 'end' })}</g>
        <rect class="grow" style="--d:.7s;--t:1.6s" x="${MB_X0}" y="302" width="${W}" height="22" rx="4" fill="${MBD}"/>
        ${T(MB_X0 + 10, 317.5, 10, 'THE LORD RULER', { f: '#fff', w: 800, ls: 2, a: 'start', c: 'a', st: '--d:1.6s' })}
        ${lives}
        ${T(180, 418, 10, 'ORDINARY LIFETIMES', { f: 'var(--ink-soft)', w: 800, ls: 2, c: 'a', st: '--d:2.3s' })}
        ${pill(180, 470, 0, 0, MBD, 'ONE REIGN', { d: 2.6, pop: 1 })}`;
      })(),
    },
    // 3 — ash falls on the skaa fields; nobles in their keep on the hill
    {
      dur: 4.6, caps: [{ at: 0, text: 'Under falling ash, the *skaa* live as slaves,' }, { at: 2.3, text: 'while *nobles* rule from their keeps.' }],
      svg: `
        ${T(180, 112, 12, 'THE FINAL EMPIRE', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 28, 'UNDER THE ASH', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.3s">
          <circle cx="190" cy="228" r="34" fill="${MB_SUN}" opacity=".18"/><circle cx="190" cy="228" r="20" fill="${MB_SUN}"/>
          <path d="M20 330 L62 262 H80 L122 330 Z" fill="#6d6660"/><path d="M96 330 L124 290 H136 L164 330 Z" fill="#7d766f"/>
          <path d="M0 330 H360 V470 H0 Z" fill="oklch(74% .02 70)"/>
          <g stroke="oklch(62% .025 65)" stroke-width="1.2">${Array.from({ length: 7 }, (_, k) => `<path d="M0 ${350 + k * 18} H360"/>`).join('')}</g>
        </g>
        <g class="climb" style="--dy:-12px;animation-delay:0s;animation-duration:4.6s;animation-timing-function:linear"><g class="a" style="--d:.4s">
          ${[[71, 254, 6, .6], [66, 241, 8, .52], [76, 227, 10, .44], [68, 211, 12, .36], [79, 196, 13.5, .28]].map(([x, y, r, o]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#8f8881" opacity="${o}"/>`).join('')}
          ${[[130, 283, 4, .5], [127, 273, 5.5, .4], [133, 262, 7, .3]].map(([x, y, r, o]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#8f8881" opacity="${o}"/>`).join('')}</g></g>
        <path class="a" style="--d:.3s" d="M196 330 Q270 270 344 330 Z" fill="oklch(66% .02 70)"/>
        <g class="bld" style="--d:.6s">
          <rect x="249" y="214" width="46" height="96" fill="var(--ink)"/><rect x="237" y="250" width="70" height="60" fill="var(--ink)"/>
          <path d="M249 214 L272 176 L295 214 Z M237 250 L249 230 L261 250 Z M283 250 L295 230 L307 250 Z" fill="var(--ink)"/>
          ${[255, 267, 279].map((x) => `<rect x="${x + 2}" y="226" width="5" height="16" rx="2.5" fill="${MBL}" opacity=".8"/>`).join('')}</g>
        ${[34, 64, 94, 124, 154, 184].map((x, i) => `<g class="a" style="--d:${(.9 + i * .12).toFixed(2)}s"><g transform="translate(${x} ${i % 2 ? 446 : 430})">${fig(1.25, '#4a4744')}</g></g>`).join('')}
        <g class="a" style="--d:1.7s">${T(110, 492, 11, 'SKAA', { f: 'var(--ink)', w: 800, ls: 3 })}</g>
        <g class="a" style="--d:2.5s">${T(272, 324, 11, 'NOBLES', { f: 'var(--ink)', w: 800, ls: 3 })}</g>
        ${mbAsh(34, 31, MB_ASH, 4.6, 70, 440)}`,
    },
    // 4 — Vin, a street thief, thinks her power is luck → it's Allomancy (bridge to scene 5)
    {
      dur: 4.4, dark: true, caps: [{ at: 0, text: '*Vin,* a young street thief,' }, { at: 2.0, text: 'thinks she just has *luck.*' }],
      svg: `
        ${mbMistDef('mb-m4')}
        <g class="a" style="--d:.1s">
          <path d="M0 300 H96 V500 H0 Z M264 270 H360 V500 H264 Z" fill="#262b31"/>
          ${[[30, 330], [58, 380], [296, 310], [324, 360], [296, 420]].map(([x, y]) => `<rect x="${x}" y="${y}" width="12" height="18" rx="1.5" fill="${MB}" opacity=".35"/>`).join('')}
          <path d="M0 500 H360" stroke="#3a4148" stroke-width="2"/>
        </g>
        ${mbMist('mb-m4', 180, 492, 220, 34, 0)}
        <g class="a" style="--d:.4s"><g transform="translate(180 500)">${fig(2.3, MBL)}</g></g>
        <g class="a" style="--d:1.0s"><circle class="halo" style="animation-delay:1.2s" cx="180" cy="468" r="20" fill="none" stroke="${MBL}" stroke-width="2"/></g>
        <g class="a pop box" style="--d:2.0s">${T(180, 214, 56, 'LUCK', { f: '#fff', w: 800, ls: 6 })}</g>
        <line class="strike" style="animation-delay:2.8s" x1="104" y1="196" x2="256" y2="196" stroke="var(--red)" stroke-width="5" stroke-linecap="round"/>
        <g class="a pop box" style="--d:3.2s">${T(180, 276, 34, 'ALLOMANCY', { f: MBL, w: 800, ls: 3 })}</g>`,
    },
    // 5 — Allomancy: the eight basic metals and what each one does when burned
    {
      dur: 5.0, caps: [{ at: 0, text: 'It’s *Allomancy:* she swallows metals' }, { at: 2.3, text: 'and *burns* them for powers.' }],
      svg: (() => {
        const tiles = MB_METALS.map(([n, e, c], k) => {
          const col = k % 2, row = Math.floor(k / 2), x = 44 + col * 140, y = 190 + row * 66;
          return `<g class="a pop box" style="--d:${(.5 + k * .1).toFixed(2)}s"><rect x="${x}" y="${y}" width="132" height="58" rx="5" fill="#fff" stroke="var(--ink-soft)" stroke-width="1.2"/>
            <circle cx="${x + 20}" cy="${y + 29}" r="10" fill="${c}" stroke="var(--ink)" stroke-width="1.2"/>
            ${T(x + 38, y + 27, 13, n, { f: 'var(--ink)', w: 800, ls: 1.5, a: 'start' })}${T(x + 37, y + 43, 7.6, e, { f: 'var(--ink-soft)', w: 800, ls: .3, a: 'start' })}</g>
            <g class="a" style="--d:${(2.4 + k * .1).toFixed(2)}s"><circle class="glow" style="animation-delay:${(k * .15).toFixed(2)}s" cx="${x + 20}" cy="${y + 29}" r="13.5" fill="none" stroke="${MB}" stroke-width="2.6"/></g>`;
        }).join('');
        return `
        ${T(180, 108, 12, 'THE EIGHT BASIC METALS', { f: 'var(--ink-soft)', w: 700, ls: 3, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 34, 'ALLOMANCY', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.3s"><rect x="32" y="178" width="296" height="286" rx="7" fill="#efe9dc" stroke="var(--ink-soft)" stroke-width="1.2"/></g>
        ${tiles}
        ${pill(180, 492, 0, 0, MB, 'BURNED FOR POWER', { d: 3.3, pop: 1 })}`;
      })(),
    },
    // 6 — Mistings burn one metal; a Mistborn burns all eight
    {
      dur: 4.4, caps: [{ at: 0, text: 'Most Allomancers can burn only *one* metal.' }, { at: 2.2, text: 'A rare *Mistborn* burns them all.' }],
      svg: (() => {
        const disc = (x, y, r, k, d) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${MB_METALS[k][2]}" stroke="var(--ink)" stroke-width="1.1"/><g class="a" style="--d:${d.toFixed(2)}s"><circle class="glow" style="animation-delay:${(k * .12).toFixed(2)}s" cx="${x}" cy="${y}" r="${r + 3.2}" fill="none" stroke="${MB}" stroke-width="2"/></g>`;
        return `
        ${T(180, 108, 12, 'MISTINGS: ONE METAL EACH', { f: 'var(--ink-soft)', w: 700, ls: 3, c: 'a', st: '--d:.1s' })}
        ${Array.from({ length: 8 }, (_, k) => { const x = 47 + k * 38; return `<g class="a" style="--d:${(.3 + k * .08).toFixed(2)}s"><g transform="translate(${x} 214)">${fig(1.35, 'var(--ink-soft)')}</g>${disc(x, 234, 5.5, k, 1.2 + k * .08)}</g>`; }).join('')}
        <g class="a pop box" style="--d:2.2s">${T(180, 300, 36, 'MISTBORN', { f: 'var(--ink)', w: 800, ls: 4 })}</g>
        ${T(180, 324, 12, 'ALL EIGHT', { f: MBD, w: 800, ls: 4, c: 'a', st: '--d:2.4s' })}
        <g class="a" style="--d:2.3s"><g transform="translate(180 452)">${mbFig(3, MBL)}</g>${MB_METALS.map((_, k) => disc(180 - 3.5 * 22 + k * 22, 484, 7, k, 2.6 + k * .07)).join('')}</g>`;
      })(),
    },
    // 7 — Kelsier, a Mistborn thief, drops onto the roof and takes her into his crew
    {
      dur: 4.4, dark: true, caps: [{ at: 0, text: '*Kelsier,* a legendary thief and a Mistborn too,' }, { at: 2.4, text: 'takes her into his *crew.*' }],
      svg: `
        ${mbMistDef('mb-m7')}
        ${T(180, 112, 12, 'A MISTBORN THIEF', { f: '#9aa4ad', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 154, 38, 'KELSIER', { f: '#fff', w: 800, ls: 4, c: 'a', st: '--d:.3s' })}
        ${mbMist('mb-m7', 180, 392, 320, 16, 0)}
        ${mbRoofs(420)}
        ${mbMist('mb-m7', 240, 470, 220, 36, -3)}
        <g class="a" style="--d:.4s"><g transform="translate(150 438)">${mbFig(2.2, MBL, '#6f7a86')}</g></g>
        <g class="squad" style="--tx:0px;--ty:250px;animation-delay:.6s;animation-duration:1.1s;animation-timing-function:cubic-bezier(.3,0,.4,1)"><g transform="translate(214 188)">${mbFig(2.5, '#cfd6dd', '#6f7a86')}</g></g>
        ${[[64, 1.5], [88, 1.5], [112, 1.5]].map(([x, s], i) => `<g class="a" style="--d:${(2.5 + i * .15).toFixed(2)}s"><g transform="translate(${x} 438)">${mbFig(s, '#8e98a2', '#4f5964')}</g></g>`).join('')}
        ${pill(180, 500, 0, 0, MBD, 'THE CREW', { d: 2.9, pop: 1 })}`,
    },
    // 8 — signature: burn steel and push on a coin; the coin can't move, so she flies straight up through the mist
    {
      dur: 5.0, dark: true, caps: [{ at: 0, text: 'He teaches her to *push on metal.*' }, { at: 2.3, text: 'Drop a coin, push, and *fly through the mist.*' }],
      svg: (() => {
        const X = 180, G = 496, S = 2.6, CH = G - S * 15, RISE = 210, coinY = G - 5;
        const move = `--tx:0px;--ty:-${RISE}px;animation-delay:2.5s;animation-duration:1.2s;animation-timing-function:cubic-bezier(.3,.6,.35,1)`;
        return `
        ${mbMistDef('mb-m8')}
        <defs><clipPath id="mb-c8"><rect x="0" y="0" width="360" height="${coinY}"/></clipPath></defs>
        ${T(180, 104, 13, 'BURN STEEL,', { f: SBL, w: 800, ls: 3, c: 'a', st: '--d:.1s' })}
        <g class="a pop box" style="--d:2.2s">${T(180, 146, 40, 'PUSH.', { f: '#fff', w: 800, ls: 4 })}</g>
        <g class="a" style="--d:.1s">
          <path d="M0 290 H70 V${G} H0 Z M290 260 H360 V${G} H290 Z" fill="#262b31"/>
          ${[[22, 320], [44, 380], [306, 300], [330, 360], [306, 420]].map(([x, y]) => `<rect x="${x}" y="${y}" width="12" height="18" rx="1.5" fill="${MB}" opacity=".3"/>`).join('')}
          <path d="M0 ${G} H360" stroke="#3a4148" stroke-width="2"/>
        </g>
        <g clip-path="url(#mb-c8)"><g class="squad" style="${move}"><g class="a" style="--d:1.4s"><rect x="${X - 1.3}" y="${CH}" width="2.6" height="${RISE + coinY - CH}" fill="${SB}"/></g></g></g>
        <g class="squad" style="${move}"><g class="a" style="--d:.3s"><g transform="translate(${X} ${G})">${mbFig(S, MBL, '#6f7a86')}</g></g></g>
        <g class="squad" style="--tx:0px;--ty:${coinY - 444}px;animation-delay:.9s;animation-duration:.45s;animation-timing-function:cubic-bezier(.5,0,1,1)"><g class="a" style="--d:.7s">${mbCoin(X, 444, 5)}</g></g>
        <g class="a" style="--d:1.4s"><circle class="halo" style="animation-delay:1.5s" cx="${X}" cy="${coinY}" r="7" fill="none" stroke="${SB}" stroke-width="2"/></g>
        ${mbMist('mb-m8', 180, 352, 330, 16, -2)}
        ${mbMist('mb-m8', 180, 488, 230, 22, 0)}
        ${T(X + 14, G - 8, 10, 'COIN STAYS', { f: '#9aa4ad', w: 800, ls: 2, a: 'start', c: 'a', st: '--d:3.3s' })}
        ${T(X + 42, G - RISE - 40, 10, 'SHE FLIES', { f: SBL, w: 800, ls: 2, a: 'start', c: 'a', st: '--d:3.5s' })}`;
      })(),
    },
    // 9 — the job: overthrow the Lord Ruler (plan of Luthadel, routes converging on the palace)
    {
      dur: 4.6, caps: [{ at: 0, text: 'Their job is *impossible:*' }, { at: 2.2, text: '*overthrow the Lord Ruler.*' }],
      svg: (() => {
        const CX = 180, CY = 332;
        // three uneven routes through the streets, ending at different sides of the palace (a symmetric X read as a crosshair)
        const routes = ['M50 262 C96 250 104 330 150 326', 'M232 452 C226 404 170 410 178 356', 'M318 300 C276 262 236 300 206 312'];
        return `
        ${T(180, 108, 12, 'THE CREW’S JOB', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        <g class="a pop box" style="--d:2.2s">${T(180, 150, 34, 'OVERTHROW', { f: 'var(--ink)', w: 800, ls: 3 })}</g>
        ${T(180, 176, 14, 'THE LORD RULER', { f: MBD, w: 800, ls: 3, c: 'a', st: '--d:2.4s' })}
        <g class="a" style="--d:.2s">
          <rect x="34" y="196" width="292" height="272" rx="6" fill="#efe9dc" stroke="var(--ink-soft)" stroke-width="1.2"/>
          <circle cx="${CX}" cy="${CY}" r="110" fill="none" stroke="var(--ink)" stroke-width="2.2"/>
          <circle cx="${CX}" cy="${CY}" r="104" fill="none" stroke="var(--ink-soft)" stroke-width="1" stroke-dasharray="2 4"/>
          ${T(CX, 236, 9, 'LUTHADEL', { f: 'var(--ink)', w: 800, ls: 3 })}
        </g>
        <g class="a" style="--d:.5s"><path d="M${CX - 22} ${CY + 18} H${CX + 22} V${CY + 4} H${CX - 22} Z" fill="var(--ink)"/>${[-18, -9, 0, 9, 18].map((dx, i) => { const h = [26, 34, 44, 34, 26][i]; return `<path d="M${CX + dx - 3} ${CY + 4} V${CY + 4 - h + 8} L${CX + dx} ${CY + 4 - h} L${CX + dx + 3} ${CY + 4 - h + 8} V${CY + 4} Z" fill="var(--ink)"/>`; }).join('')}</g>
        ${T(CX, CY + 34, 8, 'PALACE', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.7s' })}
        ${routes.map((d, i) => `<path class="draw" pathLength="100" style="--len:100;--d:${(1.0 + i * .2).toFixed(1)}s;--t:.9s" d="${d}" fill="none" stroke="${MB}" stroke-width="2.6" stroke-dasharray="4 5" stroke-linecap="round"/>`).join('')}
        ${[[50, 262], [232, 452], [318, 300]].map(([x, y], i) => `<g class="a pop box" style="--d:${(.8 + i * .2).toFixed(1)}s"><circle cx="${x}" cy="${y}" r="6" fill="${MB}" stroke="var(--ink)" stroke-width="1.4"/></g>`).join('')}`;
      })(),
    },
    // 10 — Vin goes undercover at the nobles' balls (stained-glass ballroom)
    {
      dur: 4.6, caps: [{ at: 0, text: 'Vin goes *undercover*' }, { at: 2.0, text: 'among the *nobles.*' }],
      svg: (() => {
        const GL = ['#7b9cc4', '#c48a7b', '#9cb88a', '#c4b07b', '#a08ac4'];
        const win = (x, k) => `<g class="a" style="--d:${(.3 + k * .15).toFixed(2)}s"><path d="M${x} 400 V250 A24 24 0 0 1 ${x + 48} 250 V400 Z" fill="#efe9dc" stroke="var(--ink)" stroke-width="1.8"/>
          ${Array.from({ length: 6 }, (_, j) => `<rect x="${x + 5 + (j % 2) * 20}" y="${262 + Math.floor(j / 2) * 44}" width="18" height="40" fill="${GL[(j + k) % 5]}" opacity=".75"/>`).join('')}
          <circle cx="${x + 24}" cy="246" r="12" fill="${GL[(k + 2) % 5]}" opacity=".75"/></g>`;
        const pair = (x, d, c1, c2) => `<g class="a" style="--d:${d}s"><g transform="translate(${x - 12} 470)">${fig(1.7, c1)}</g><g transform="translate(${x + 12} 470)">${fig(1.7, c2)}</g></g>`;
        return `
        ${T(180, 112, 12, 'UNDERCOVER', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 152, 24, 'THE NOBLES’ BALL', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        ${[44, 156, 268].map((x, k) => win(x, k)).join('')}
        <path class="a" style="--d:.2s" d="M24 470 H336" stroke="var(--ink)" stroke-width="1.8"/>
        ${pair(70, .9, 'var(--ink)', '#6b6f8a')}${pair(290, 1.1, 'var(--ink)', '#8a6b6b')}
        <g class="a" style="--d:1.3s"><g transform="translate(180 470)">${fig(2.2, MBL)}</g></g>
        <g class="a" style="--d:2.1s"><circle class="halo" style="animation-delay:2.2s" cx="180" cy="436" r="24" fill="none" stroke="${MB}" stroke-width="2"/></g>
        ${T(180, 500, 11, 'VIN', { f: MBD, w: 800, ls: 4, c: 'a', st: '--d:2.3s' })}`;
      })(),
    },
    // 11 — open question: how do you overthrow a god who cannot die? (the reign bar runs on past the edge)
    {
      dur: 4.4, dark: true, caps: [{ at: 0, text: 'But how do you overthrow' }, { at: 2.0, text: 'a god who *cannot die?*' }],
      svg: `
        ${T(180, 146, 20, 'HOW DO YOU OVERTHROW', { f: '#fff', w: 800, ls: 1.5, c: 'a', st: '--d:.2s' })}
        ${T(180, 190, 26, 'A GOD WHO', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.6s' })}
        <g class="a pop box" style="--d:2.0s">${T(180, 236, 32, 'CANNOT DIE?', { f: MBL, w: 800, ls: 2 })}</g>
        <g class="a" style="--d:.4s"><path d="M${MB_X0} 368 H${MB_X1}" stroke="#59636e" stroke-width="1.4"/>${[0, 250, 500, 750, 1000].map((yr) => { const x = MB_X0 + (MB_X1 - MB_X0) * yr / 1000; return `<path d="M${x} 364 V372" stroke="#59636e" stroke-width="1.4"/>`; }).join('')}
          ${T(MB_X0, 396, 10, 'YEAR 0', { f: '#9aa4ad', w: 800, ls: 2, a: 'start' })}${T(MB_X1, 396, 10, '1,000', { f: '#9aa4ad', w: 800, ls: 2, a: 'end' })}</g>
        <rect class="grow" style="--d:.6s;--t:1.4s" x="${MB_X0}" y="330" width="${MB_X1 - MB_X0}" height="22" rx="4" fill="${MBD}"/>
        ${[0, 1, 2, 3].map((i) => `<rect class="a" style="--d:${(2.0 + i * 0.22).toFixed(2)}s" x="${MB_X1 + 4 + i * 11}" y="330" width="7" height="22" rx="2" fill="${MB}" opacity="${1 - i * 0.22}"/>`).join('')}
        ${T(MB_X0 + 10, 345.5, 10, 'THE LORD RULER', { f: '#fff', w: 800, ls: 2, a: 'start', c: 'a', st: '--d:1.4s' })}
        ${T(MB_X1, 312, 10, 'AND COUNTING', { f: MBL, w: 800, ls: 2, a: 'end', c: 'a', st: '--d:2.6s' })}
        ${mbAsh(18, 71, '#5f5a55', 4.4, 60, 470)}`,
    },
    // 12 — wrap-up and closing question (Serkan's: what moves people when even hope has been crushed?)
    {
      dur: 4.6, cap: 'A fantasy heist about *hope* in a world where *evil won.*',
      svg: `
        ${T(180, 144, 13, 'A FANTASY HEIST', { f: 'var(--accent)', ls: 4, w: 700, c: 'a' })}
        ${T(180, 196, 40, 'MISTBORN', { f: 'var(--ink)', w: 800, ls: 4, c: 'a', st: '--d:.2s' })}
        ${T(180, 222, 13, 'THE FINAL EMPIRE', { f: 'var(--ink)', w: 800, ls: 4, c: 'a', st: '--d:.35s' })}
        ${T(180, 248, 12, 'BRANDON SANDERSON · 2006', { f: 'var(--ink-soft)', ls: 3, c: 'a', st: '--d:.5s' })}
        ${T(180, 330, 19, 'WHEN EVEN HOPE', { f: MBD, w: 800, ls: 1.5, c: 'a', st: '--d:1.2s' })}
        ${T(180, 358, 19, 'HAS BEEN CRUSHED,', { f: MBD, w: 800, ls: 1.5, c: 'a', st: '--d:1.6s' })}
        ${T(180, 404, 23, 'WHAT MOVES PEOPLE', { f: 'var(--red)', w: 800, ls: 1.5, c: 'a', st: '--d:2.2s' })}
        ${T(180, 434, 23, 'TO ACT?', { f: 'var(--red)', w: 800, ls: 1.5, c: 'a', st: '--d:2.5s' })}`,
    },
  ];

  /* ---------- Ubik (Philip K. Dick, 1969) ---------- */
  // palette: retro-ad magenta (UB/UBL/UBD) for the present and for Ubik; sepia (SEP/SEPL) for things slipping back in time
  const UB = '#d6457a', UBL = '#f29bb8', UBD = '#8f2550', SEP = '#a8875a', SEPL = '#dcc8a4', UB_INK = '#2b2f33';
  // the Ubik aerosol can: feet at (0,0), ~132 tall at s = 1. o.body / o.band / o.text recolour it (the sepia "expired" can)
  const ubCan = (s, o = {}) => {
    const body = o.body || UB, band = o.band || '#fff', txt = o.text || UBD, cap = o.cap || '#c9cdd2';
    return `<g transform="scale(${s})">
      <rect x="-7" y="-132" width="14" height="10" rx="2" fill="${cap}" stroke="${UB_INK}" stroke-width="1.6"/><rect x="5" y="-130" width="6" height="4" rx="1" fill="${UB_INK}"/>
      <path d="M-22 -100 Q-22 -122 -9 -122 H9 Q22 -122 22 -100 Z" fill="${cap}" stroke="${UB_INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <rect x="-24" y="-102" width="48" height="98" rx="4" fill="${body}" stroke="${UB_INK}" stroke-width="1.8"/>
      <rect x="-24" y="-76" width="48" height="34" fill="${band}" stroke="${UB_INK}" stroke-width="1.4"/>
      <path d="M-24 -84 H24 M-24 -34 H24" stroke="${txt}" stroke-width="2.2"/>
      ${T(0, -53, 15, 'UBIK', { f: txt, w: 800, ls: 1.5 })}
      <rect x="-18" y="-98" width="5" height="90" rx="2.5" fill="#fff" opacity=".22"/>
      <path d="M-24 -6 Q0 2 24 -6 V-2 Q0 6 -24 -2 Z" fill="${UB_INK}" opacity=".55"/></g>`;
  };
  const UB_OLD = { body: SEP, band: SEPL, text: '#6b5434', cap: '#b9ad97' };
  // signal arcs ")))" around a head at (x,y), opening to the right (dir 1) or left (dir -1)
  const ubArcs = (x, y, dir, n, d0, col = UB) => Array.from({ length: n }, (_, k) => {
    const r = 16 + k * 15, dx = r * .77 * dir, dy = r * .64;
    return `<g class="a" style="--d:${(d0 + k * .18).toFixed(2)}s"><path d="M${(x + dx).toFixed(1)} ${(y - dy).toFixed(1)} A${r} ${r} 0 0 ${dir > 0 ? 1 : 0} ${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}" fill="none" stroke="${col}" stroke-width="2.6" stroke-linecap="round" opacity="${(1 - k * .18).toFixed(2)}"/></g>`;
  }).join('');
  // year label that pops in at t0 and (unless last) fades at t1
  const ubYear = (txt, col, t0, t1) => `<g class="a pop box" style="--d:${t0}s">${t1 ? `<g class="fadeTo" style="animation-delay:${t1}s;animation-duration:.25s">` : '<g>'}${T(180, 214, 72, txt, { f: col, w: 800, ls: 4 })}</g></g>`;

  // dotted line that draws on: a dotted path revealed by a drawing stroke in a mask (draw would override the dashes)
  const ubDots = (id, d, t0, t, col, w = 2.4) => `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="360" height="640"><path class="draw" pathLength="100" style="--len:100;--d:${t0}s;--t:${t}s" d="${d}" fill="none" stroke="#fff" stroke-width="${w + 8}"/></mask><path d="${d}" mask="url(#${id})" fill="none" stroke="${col}" stroke-width="${w}" stroke-dasharray="1 6" stroke-linecap="round"/>`;

  const UBIK = [
    // 0 — hook (C): what if reality had a sell-by date? The can quietly fades from magenta to sepia
    {
      dur: 5.0, dark: true, caps: [{ at: 0, text: 'What if *reality* itself' }, { at: 2.4, text: 'had a *sell-by date?*' }],
      svg: `
        ${T(180, 160, 24, 'WHAT IF REALITY', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        ${T(180, 200, 24, 'HAD A', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.8s' })}
        <g class="a pop box" style="--d:2.4s">${T(180, 252, 34, 'SELL-BY DATE?', { f: UBL, w: 800, ls: 2 })}</g>
        <g class="a" style="--d:.5s"><g transform="translate(180 492)">${ubCan(1.2, UB_OLD)}</g>
          <g class="fadeTo" style="animation-delay:2.8s;animation-duration:1.4s"><g transform="translate(180 492)">${ubCan(1.2)}</g></g></g>
        <g class="a" style="--d:3.4s">${T(262, 420, 10, 'EXPIRED', { f: SEPL, w: 800, ls: 3, a: 'start' })}<path d="M214 416 H256" stroke="${SEPL}" stroke-width="1.4"/></g>`,
    },
    // 1 — cover
    {
      dur: 2.2, cap: 'Philip K. Dick’s *Ubik.*',
      svg: `
        <g class="a pop box" style="--d:.2s">
          <rect x="92" y="150" width="176" height="226" rx="7" fill="#fff" stroke="var(--border)" stroke-width="1.5"/>
          <rect x="103" y="161" width="154" height="204" rx="3" fill="#221c1f"/>
          ${T(180, 206, 34, 'UBIK', { f: '#fff', w: 800, ls: 4 })}
          <g transform="translate(180 336)">${ubCan(.82)}</g>
          ${T(180, 354, 8, 'PHILIP K. DICK', { f: UBL, ls: 3, w: 700 })}
        </g>`,
    },
    // 2 — 1992: companies hire telepaths to read their rivals' minds
    {
      dur: 4.6, caps: [{ at: 0, text: 'In *1992,* companies hire *telepaths*' }, { at: 2.3, text: 'to read their rivals’ minds.' }],
      svg: `
        ${T(180, 112, 12, 'THE YEAR 1992', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 156, 36, 'TELEPATHS', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        ${T(180, 182, 13, 'FOR HIRE', { f: UBD, w: 800, ls: 4, c: 'a', st: '--d:.4s' })}
        <path class="a" style="--d:.3s" d="M30 440 H330" stroke="var(--ink)" stroke-width="1.8"/>
        <g class="a" style="--d:.5s"><g transform="translate(92 440)">${fig(2.4, UB)}</g></g>
        <g class="a" style="--d:.7s"><g transform="translate(268 440)">${fig(2.4, 'var(--ink-soft)')}</g></g>
        ${ubArcs(92, 379, 1, 3, 1.0)}
        ${ubDots('ub-m2', 'M146 379 H242', 2.3, .7, UB, 3)}
        <g class="a" style="--d:2.9s"><circle class="halo" style="animation-delay:3.0s" cx="268" cy="379" r="14" fill="none" stroke="${UB}" stroke-width="2"/></g>
        ${T(92, 470, 10, 'TELEPATH', { f: UBD, w: 800, ls: 2, c: 'a', st: '--d:.9s' })}
        ${T(268, 470, 10, 'RIVAL', { f: 'var(--ink-soft)', w: 800, ls: 2, c: 'a', st: '--d:1.0s' })}`,
    },
    // 3 — the cure: inertials, whose anti-psi field blocks the telepath
    {
      dur: 4.6, caps: [{ at: 0, text: 'Runciter Associates sells the cure:' }, { at: 2.2, text: '*inertials,* who cancel psychic powers.' }],
      svg: `
        ${T(180, 112, 12, 'RUNCITER ASSOCIATES', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 156, 36, 'INERTIALS', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        <path class="a" style="--d:.3s" d="M30 440 H330" stroke="var(--ink)" stroke-width="1.8"/>
        <g class="a" style="--d:.5s"><g transform="translate(66 440)">${fig(2.2, UB)}</g></g>
        ${ubArcs(66, 384, 1, 3, .8)}
        <g class="a" style="--d:2.2s"><path d="M150 440 A82 82 0 0 1 314 440 Z" fill="${UB}" fill-opacity=".08"/></g>
        <path class="draw" pathLength="100" style="--len:100;--d:2.2s;--t:.8s" d="M150 440 A82 82 0 0 1 314 440" fill="none" stroke="var(--ink)" stroke-width="2.2"/>
        <g class="a" style="--d:.6s"><g transform="translate(232 440)">${fig(2.4, 'var(--ink)')}</g></g>
        ${T(232, 470, 10, 'INERTIAL', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:1.0s' })}
        ${T(66, 470, 10, 'TELEPATH', { f: UBD, w: 800, ls: 2, c: 'a', st: '--d:.9s' })}
        ${pill(232, 328, 0, 0, 'var(--ink)', 'ANTI-PSI FIELD', { d: 2.9, pop: 1 })}`,
    },
    // 4 — Joe Chip is so broke his own door won't let him out
    {
      dur: 4.4, caps: [{ at: 0, text: 'Their technician, *Joe Chip,* is so broke' }, { at: 2.2, text: 'his own front door *won’t let him out.*' }],
      svg: `
        ${T(180, 112, 12, 'JOE CHIP’S FRONT DOOR', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        <path class="a" style="--d:.2s" d="M30 450 H330" stroke="var(--ink)" stroke-width="1.8"/>
        <g class="a" style="--d:.3s">
          <rect x="192" y="298" width="90" height="152" rx="3" fill="#efe9dc" stroke="var(--ink)" stroke-width="2"/>
          <rect x="204" y="400" width="66" height="38" rx="2" fill="none" stroke="var(--ink-soft)" stroke-width="1.2"/>
          <circle cx="206" cy="384" r="4.5" fill="var(--ink)"/>
          <rect x="207" y="312" width="60" height="46" rx="4" fill="${UB_INK}"/>
          <rect x="248" y="347" width="13" height="3" rx="1.5" fill="#8a9098"/>
        </g>
        <g class="a" style="--d:1.2s">${T(237, 335, 15, '5¢', { f: UBL, w: 800, ls: 1 })}</g>
        <g class="a" style="--d:2.2s"><g class="glow">${T(228, 352, 7, 'PLEASE', { f: '#fff', w: 800, ls: 1.5 })}</g></g>
        <g class="a" style="--d:.6s"><g transform="translate(110 450)">${fig(3.9, 'var(--ink-soft)')}</g>
          <rect x="83" y="402" width="8" height="13" rx="2" fill="#fff" stroke="var(--ink)" stroke-width="1.4"/><rect x="129" y="402" width="8" height="13" rx="2" fill="#fff" stroke="var(--ink)" stroke-width="1.4"/></g>
        ${T(110, 480, 10, 'JOE: 0¢', { f: 'var(--ink-soft)', w: 800, ls: 2, c: 'a', st: '--d:1.6s' })}
        <g class="a pop box" style="--d:2.4s">${T(180, 172, 34, 'FIVE CENTS,', { f: UBD, w: 800, ls: 2 })}${T(180, 206, 20, 'PLEASE.', { f: UBD, w: 800, ls: 3 })}</g>`,
    },
    // 5 — half-life: the dead kept in cold-pac can still be talked to, until the signal fades
    {
      dur: 4.8, caps: [{ at: 0, text: 'The dead aren’t quite gone: in *half-life*' }, { at: 2.4, text: 'you can still talk to them, *until it fades.*' }],
      svg: (() => {
        const segs = Array.from({ length: 8 }, (_, k) => {
          const x = 70 + k * 22, fade = k >= 3 ? `<g class="fadeTo" style="animation-delay:${(4.0 - (k - 3) * .3).toFixed(2)}s;animation-duration:.3s">` : '<g>';
          return `<g class="a" style="--d:${(1.0 + k * .06).toFixed(2)}s">${fade}<rect x="${x}" y="428" width="16" height="16" rx="2" fill="${UB}"/></g></g>`;
        }).join('');
        return `
        ${T(180, 112, 12, 'A SWISS MORATORIUM', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 156, 36, 'HALF-LIFE', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.3s">
          <rect x="30" y="292" width="168" height="76" rx="38" fill="#e6eef2" stroke="var(--ink)" stroke-width="2"/>
          <rect x="42" y="302" width="144" height="56" rx="28" fill="#fff" opacity=".55"/>
          <g transform="translate(54 330) rotate(90)">${fig(3.7, 'var(--ink-soft)')}</g>
          ${T(114, 390, 10, 'COLD-PAC', { f: 'var(--ink-soft)', w: 800, ls: 2 })}
        </g>
        <g class="a" style="--d:.6s"><g transform="translate(292 412)">${fig(3.7, UB)}</g></g>
        ${ubDots('ub-m5', 'M200 334 H262', .9, .6, UB, 3)}
        ${T(70, 420, 10, 'SIGNAL', { f: 'var(--ink-soft)', w: 800, ls: 2, a: 'start', c: 'a', st: '--d:.9s' })}
        <rect class="a" style="--d:.9s" x="66" y="424" width="182" height="24" rx="4" fill="none" stroke="var(--ink-soft)" stroke-width="1.2"/>
        ${segs}`;
      })(),
    },
    // 6 — a rich client calls the team to the Moon (diagram: Earth, Moon, transfer arc, a small ship)
    {
      dur: 4.4, dark: true, caps: [{ at: 0, text: 'A wealthy client hires the whole team' }, { at: 2.2, text: 'for a job *on the Moon.*' }],
      svg: (() => {
        const arc = 'M110 404 C150 300 206 262 248 268';
        return `
        ${T(180, 112, 12, 'A NEW CLIENT', { f: '#9aa4ad', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 156, 36, 'LUNA', { f: '#fff', w: 800, ls: 6, c: 'a', st: '--d:.2s' })}
        ${[[40, 230], [320, 380], [70, 300], [210, 450], [300, 170], [140, 220], [330, 300]].map(([x, y], i) => `<circle class="a" style="--d:${(i * .08).toFixed(2)}s" cx="${x}" cy="${y}" r="1.6" fill="#fff" opacity=".6"/>`).join('')}
        <g class="a" style="--d:.3s"><circle cx="90" cy="420" r="30" fill="#3f7f8c"/><circle cx="82" cy="410" r="12" fill="#fff" opacity=".18"/>${T(90, 470, 10, 'EARTH', { f: '#9aa4ad', w: 800, ls: 2 })}</g>
        <g class="a" style="--d:.5s"><circle cx="282" cy="258" r="17" fill="#b9bec4"/><circle cx="277" cy="252" r="4" fill="#8f959c"/><circle cx="288" cy="264" r="3" fill="#8f959c"/>${T(282, 296, 10, 'THE MOON', { f: '#9aa4ad', w: 800, ls: 2 })}</g>
        ${ubDots('ub-m6', arc, .9, 1.6, UBL, 2.6)}
        <g class="sunpath" style="offset-path:path('${arc}');offset-rotate:auto;--t:1.6s;--d:.9s"><g class="a" style="--d:.8s">${rship(0, 0, .42)}</g></g>
        ${pill(180, 510, 0, 0, UBD, 'THE WHOLE TEAM', { d: 2.6, pop: 1 })}`;
      })(),
    },
    // 7 — it's a trap: a bomb goes off in the Moon base (a flash, no people)
    {
      dur: 4.0, dark: true, caps: [{ at: 0, text: 'But the job is *a trap.*' }, { at: 1.9, text: '*A bomb goes off.*' }],
      svg: `
        <g class="a pop box" style="--d:.3s">${T(180, 170, 46, 'A TRAP.', { f: '#fff', w: 800, ls: 4 })}</g>
        <g class="shake" style="animation-delay:2.0s">
          <g class="a" style="--d:.2s">
            <path d="M0 440 Q90 430 180 436 T360 432 V640 H0 Z" fill="#3a3f45"/>
            <path d="M92 438 V392 Q92 352 132 352 H228 Q268 352 268 392 V438 Z" fill="#59616b"/>
            ${[118, 162, 206, 242].map((x) => `<rect x="${x - 7}" y="376" width="14" height="10" rx="2" fill="${UBL}" opacity=".55"/>`).join('')}
            <path d="M180 352 V330 M172 330 H188" stroke="#59616b" stroke-width="3" stroke-linecap="round"/>
          </g>
        </g>
        <g class="a pop box" style="--d:1.9s"><g class="fadeTo" style="animation-delay:2.6s;animation-duration:.8s"><polygon points="${Array.from({ length: 16 }, (_, k) => { const a = k * Math.PI / 8, r = k % 2 ? 26 : 66; return `${(180 + r * Math.cos(a)).toFixed(1)},${(392 + r * Math.sin(a)).toFixed(1)}`; }).join(' ')}" fill="#fff"/></g></g>
        <g class="a" style="--d:2.4s">${[[-1, -1], [1, -1], [-1.4, .2], [1.4, .2]].map(([dx, dy]) => `<path d="M${180 + dx * 76} ${392 + dy * 60} l${dx * 16} ${dy * 14}" stroke="${UBL}" stroke-width="3" stroke-linecap="round"/>`).join('')}</g>`,
    },
    // 8 — then everything starts to go stale: cigarettes, milk, coins age (fresh crossfades to sepia)
    {
      dur: 4.8, caps: [{ at: 0, text: 'Then things start to *go stale:*' }, { at: 2.4, text: 'cigarettes crumble, milk sours, *coins grow old.*' }],
      svg: (() => {
        const pack = (c, band, droop) => `<g transform="translate(76 420)">${[-10, 0, 10].map((dx, i) => droop ? `<path d="M${dx} -54 V-60 q0 -5 ${i === 1 ? 7 : -7} -6" fill="none" stroke="#6b5434" stroke-width="6.4" stroke-linecap="round"/><path d="M${dx} -54 V-60 q0 -5 ${i === 1 ? 7 : -7} -6" fill="none" stroke="#efe6d2" stroke-width="4" stroke-linecap="round"/>` : `<rect x="${dx - 2.5}" y="-66" width="5" height="16" fill="#f6f2ea" stroke="${UB_INK}" stroke-width="1"/><rect x="${dx - 2.5}" y="-56" width="5" height="6" fill="#d9a45a"/>`).join('')}<rect x="-20" y="-54" width="40" height="54" rx="3" fill="${c}" stroke="${UB_INK}" stroke-width="1.8"/><rect x="-20" y="-40" width="40" height="12" fill="${band}"/></g>`;
        const bottle = (c, lumps) => `<g transform="translate(180 420)"><path d="M-8 -70 H8 V-56 Q20 -48 20 -34 V-4 Q20 0 16 0 H-16 Q-20 0 -20 -4 V-34 Q-20 -48 -8 -56 Z" fill="${c}" stroke="${UB_INK}" stroke-width="1.8" stroke-linejoin="round"/><rect x="-9" y="-76" width="18" height="7" rx="2" fill="${lumps ? '#8f7a58' : UB}" stroke="${UB_INK}" stroke-width="1.4"/>${lumps ? '<path d="M-14 -30 q4 -6 8 0 q4 6 8 0 q4 -6 8 0" fill="none" stroke="#8f7a58" stroke-width="2"/><circle cx="-6" cy="-16" r="3" fill="#b9a27a"/><circle cx="7" cy="-12" r="2.4" fill="#b9a27a"/>' : ''}</g>`;
        const coin = (c, rim, worn) => `<g transform="translate(284 394)"><circle r="24" fill="${c}" stroke="${UB_INK}" stroke-width="1.8"/><circle r="17" fill="none" stroke="${rim}" stroke-width="1.6"/>${T(0, 7, 18, '5¢', { f: rim, w: 800 })}${worn ? '<path d="M-14 -16 l6 5 M10 12 l6 -3" stroke="#6b5434" stroke-width="1.4"/>' : ''}</g>`;
        const swap = (fresh, old, t) => `<g class="a" style="--d:${(t + .2).toFixed(1)}s">${old}</g><g class="a" style="--d:.5s"><g class="fadeTo" style="animation-delay:${t}s;animation-duration:.6s">${fresh}</g></g>`;
        const word = (x, w, t) => T(x, 452, 11, w, { f: SEP, w: 800, ls: 3, c: 'a', st: `--d:${(t + .5).toFixed(1)}s` });
        return `
        ${T(180, 112, 12, 'THEN EVERYTHING GOES', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        <g class="a pop box" style="--d:2.0s">${T(180, 168, 46, 'STALE', { f: SEP, w: 800, ls: 6 })}</g>
        <g transform="translate(180 420) scale(1.25) translate(-180 -420)">
          <path class="a" style="--d:.3s" d="M36 420 H324" stroke="var(--ink)" stroke-width="1.4"/>
          ${swap(pack(UB, '#fff', 0), pack(SEP, SEPL, 1), 2.2)}
          ${swap(bottle('#fff', 0), bottle('#eadfc6', 1), 2.6)}
          ${swap(coin('#c9cdd2', '#7f878f', 0), coin(SEPL, '#6b5434', 1), 3.0)}
        </g>
        ${word(50, 'CRUMBLED', 2.2)}${word(180, 'SOUR', 2.6)}${word(310, 'OLD', 3.0)}`;
      })(),
    },
    // 9 — signature: the calendar runs backwards 1992 → 1939 and a TV slips back into a radio
    {
      dur: 5.2, caps: [{ at: 0, text: 'The calendar *runs backwards,*' }, { at: 2.5, text: 'and objects slip back into *older forms.*' }],
      svg: `
        ${T(180, 118, 12, 'THE YEAR IS', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${ubYear('1992', UB, .3, 1.4)}${ubYear('1975', '#b45f6c', 1.5, 2.1)}${ubYear('1958', '#a8726a', 2.2, 2.8)}${ubYear('1939', SEP, 2.9, 0)}
        <g class="a" style="--d:.3s"><path d="M120 244 H240" stroke="var(--ink-soft)" stroke-width="1.2"/><path d="M128 238 l-8 6 l8 6" fill="none" stroke="var(--ink-soft)" stroke-width="1.6" stroke-linecap="round"/></g>
        <g class="a" style="--d:.5s"><g class="fadeTo" style="animation-delay:2.6s;animation-duration:.7s">
          <path d="M160 300 L180 318 L200 300" fill="none" stroke="${UB_INK}" stroke-width="2" stroke-linecap="round"/>
          <rect x="114" y="318" width="132" height="100" rx="12" fill="${UB}" stroke="${UB_INK}" stroke-width="2"/>
          <rect x="126" y="330" width="88" height="76" rx="10" fill="#2f3a44"/><rect x="132" y="336" width="30" height="8" rx="4" fill="#fff" opacity=".2"/>
          <circle cx="230" cy="346" r="6" fill="#fff"/><circle cx="230" cy="366" r="6" fill="#fff"/>
          <path d="M136 418 l-6 14 M224 418 l6 14" stroke="${UB_INK}" stroke-width="2.4" stroke-linecap="round"/>
        </g></g>
        <g class="a" style="--d:2.9s">
          <path d="M124 432 V360 Q124 306 180 306 Q236 306 236 360 V432 Z" fill="${SEP}" stroke="#4a3a24" stroke-width="2"/>
          <path d="M140 400 V362 Q140 324 180 324 Q220 324 220 362 V400 Z" fill="${SEPL}" stroke="#4a3a24" stroke-width="1.4"/>
          ${[150, 162, 174, 186, 198, 210].map((x) => `<path d="M${x} 336 V398" stroke="#8f7a58" stroke-width="1.6"/>`).join('')}
          <circle cx="160" cy="416" r="6" fill="#6b5434"/><circle cx="200" cy="416" r="6" fill="#6b5434"/>
        </g>
        ${pill(180, 474, 0, 0, SEP, 'TV → RADIO', { d: 3.2, pop: 1 })}`,
    },
    // 10 — and everywhere, ads for a product called Ubik (retro ad card)
    {
      dur: 4.6, caps: [{ at: 0, text: 'And everywhere, *ads*' }, { at: 2.1, text: 'for a product called *Ubik.*' }],
      svg: `
        ${T(180, 112, 12, 'EVERY CHAPTER OPENS WITH ONE', { f: 'var(--ink-soft)', w: 700, ls: 3, c: 'a', st: '--d:.1s' })}
        <g class="a pop box" style="--d:.2s">
          <rect x="62" y="136" width="236" height="352" rx="6" fill="#f6eddc" stroke="var(--ink)" stroke-width="2"/>
          <rect x="62" y="136" width="236" height="40" rx="6" fill="${UB}"/><rect x="62" y="160" width="236" height="16" fill="${UB}"/>
          ${T(180, 162, 12, 'NOW AVAILABLE EVERYWHERE', { f: '#fff', w: 800, ls: 2 })}
        </g>
        <g class="a pop box" style="--d:2.1s">${T(180, 232, 48, 'UBIK', { f: UBD, w: 800, ls: 6 })}</g>
        <g class="a" style="--d:.7s"><g transform="translate(180 430)">${ubCan(1.2)}</g></g>
        <g class="a" style="--d:.9s"><circle class="glow" cx="246" cy="286" r="4" fill="${UB}"/><circle class="glow" style="animation-delay:.4s" cx="258" cy="300" r="3" fill="${UBL}"/><circle class="glow" style="animation-delay:.8s" cx="250" cy="316" r="2.5" fill="${UB}"/></g>
        ${T(180, 464, 10, 'SAFE WHEN USED AS DIRECTED', { f: 'var(--ink)', w: 800, ls: 1.5, c: 'a', st: '--d:2.8s' })}`,
    },
    // 11 — open question: what is Ubik, and what is real?
    {
      dur: 4.4, dark: true, caps: [{ at: 0, text: 'What is Ubik,' }, { at: 2.0, text: 'and *what is real?*' }],
      svg: `
        ${T(180, 170, 24, 'WHAT IS', { f: '#fff', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        <g class="a pop box" style="--d:.6s">${T(180, 226, 50, 'UBIK?', { f: UBL, w: 800, ls: 5 })}</g>
        ${T(180, 300, 22, 'AND WHAT IS', { f: '#fff', w: 800, ls: 3, c: 'a', st: '--d:2.0s' })}
        <g class="a pop box" style="--d:2.3s">${T(180, 356, 50, 'REAL?', { f: '#fff', w: 800, ls: 5 })}</g>
        <g class="a" style="--d:.8s" opacity=".35"><g transform="translate(180 520)">${ubCan(.9, UB_OLD)}</g></g>`,
    },
    // 12 — wrap-up and closing question
    {
      dur: 4.6, cap: 'A paranoid classic about *reality* and *time.*',
      svg: `
        ${T(180, 144, 13, 'A SCI-FI CLASSIC', { f: 'var(--accent)', ls: 4, w: 700, c: 'a' })}
        ${T(180, 200, 44, 'UBIK', { f: 'var(--ink)', w: 800, ls: 6, c: 'a', st: '--d:.2s' })}
        ${T(180, 228, 12, 'PHILIP K. DICK · 1969', { f: 'var(--ink-soft)', ls: 3, c: 'a', st: '--d:.45s' })}
        ${T(180, 330, 21, 'HOW DO YOU KNOW', { f: UBD, w: 800, ls: 1.5, c: 'a', st: '--d:1.2s' })}
        ${T(180, 362, 21, 'THE WORLD AROUND YOU', { f: UBD, w: 800, ls: 1.5, c: 'a', st: '--d:1.6s' })}
        <g class="a pop box" style="--d:2.2s">${T(180, 412, 32, 'IS REAL?', { f: 'var(--red)', w: 800, ls: 2 })}</g>`,
    },
  ];

  /* ---------- The Dispossessed (Ursula K. Le Guin, 1974) ---------- */
  // palette: Anarres = dusty ochre (AN/ANL/AND), Urras = deep green (UR/URL/URD) with gold for its money
  const AN = '#c48a46', ANL = '#e8c48c', AND = '#7d5320', UR = '#3f8a6a', URL = '#8fc9a8', URD = '#22533f', DS_GOLD = '#d9a441';
  // the wall: a low stone wall seen from the side, bottom edge at y (one helper, same everywhere)
  const dsWall = (x0, x1, y, h = 30, fill = '#b3a58c') => {
    const rows = 2, rh = h / rows;
    const joints = Array.from({ length: rows }, (_, r) => {
      const yy = y - h + r * rh, off = r % 2 ? 11 : 0, xs = [];
      for (let x = x0 + 22 - off; x < x1 - 4; x += 22) xs.push(`M${x} ${yy} V${yy + rh}`);
      return xs.join(' ') + (r ? ` M${x0} ${yy} H${x1}` : '');
    }).join(' ');
    return `<rect x="${x0}" y="${y - h}" width="${x1 - x0}" height="${h}" fill="${fill}" stroke="var(--ink)" stroke-width="1.8"/><path d="${joints}" stroke="var(--ink)" stroke-width="1" opacity=".55" fill="none"/><rect x="${x0}" y="${y - h}" width="${x1 - x0}" height="4" fill="#fff" opacity=".25"/>`;
  };
  // the two worlds as flat discs (Urras green with a soft highlight, Anarres ochre, drier)
  const dsUrras = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${UR}"/><circle cx="${x - r * .3}" cy="${y - r * .3}" r="${r * .45}" fill="#fff" opacity=".14"/><path d="M${x - r * .7} ${y + r * .1} q${r * .3} ${-r * .25} ${r * .6} 0 t${r * .5} ${r * .1}" fill="none" stroke="${URL}" stroke-width="${(r * .08).toFixed(1)}" stroke-linecap="round" opacity=".7"/>`;
  const dsAnarres = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${AN}"/><circle cx="${x - r * .3}" cy="${y - r * .3}" r="${r * .4}" fill="#fff" opacity=".14"/><circle cx="${x + r * .3}" cy="${y + r * .25}" r="${r * .16}" fill="${AND}" opacity=".5"/>`;
  // a stack of n coins, bottom at y (Urras money)
  // the ship: the same flat freighter as Status Civilization, with an Anarres-ochre stern band; nose points right, origin mid-hull
  const dsShip = (s) => spaceship(0, 0, s, { hull: '#e8e1d0', accent: AN, glow: '#ffb347' });
  // a gold bar seen from the front (trapezoid, narrower top, a bright top edge), bottom-left at (x, y)
  const dsBar = (x, y, w = 18, h = 10) => `<path d="M${x} ${y} H${x + w} L${x + w - 3} ${y - h} H${x + 3} Z" fill="${DS_GOLD}" stroke="${AND}" stroke-width="1.2" stroke-linejoin="round"/><path d="M${x + 4} ${y - h + 2} H${x + w - 4}" stroke="#fff3c4" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>`;
  // a pyramid of gold bars centred on cx, base on y, rows rising one by one
  const dsBars = (cx, y, rows, d, w = 18, h = 10) => Array.from({ length: rows }, (_, r) => { const n = rows - r, x0 = cx - n * w / 2; return `<g class="bld" style="--d:${(d + r * .18).toFixed(2)}s">${Array.from({ length: n }, (_, k) => dsBar(x0 + k * w, y - r * h, w, h)).join('')}</g>`; }).join('');

  const DISPOSSESSED = [
    // 0 — hook (Serkan's): one world has everything, the other chose to own nothing; what waits for the first to cross the wall?
    {
      dur: 5.4, dark: true, caps: [{ at: 0, text: 'One world has everything, the other *owns nothing.*' }, { at: 2.8, text: '*What waits for the first to cross the wall?*' }],
      svg: `
        ${T(180, 130, 16, 'TWO NEIGHBOURING WORLDS.', { f: '#fff', w: 800, ls: 1.5, c: 'a', st: '--d:.2s' })}
        ${T(180, 162, 16, 'ONE HAS EVERYTHING.', { f: URL, w: 800, ls: 1.5, c: 'a', st: '--d:.9s' })}
        ${T(180, 194, 16, 'ONE CHOSE TO OWN NOTHING.', { f: ANL, w: 800, ls: 1.5, c: 'a', st: '--d:1.6s' })}
        ${T(180, 262, 17, 'WHAT WAITS FOR THE FIRST', { f: '#fff', w: 800, ls: 1.5, c: 'a', st: '--d:2.8s' })}
        <g class="a pop box" style="--d:3.2s">${T(180, 298, 22, 'TO CROSS THE WALL?', { f: ANL, w: 800, ls: 1.5 })}</g>
        <g class="a" style="--d:.9s">${dsUrras(92, 440, 44)}</g>
        <g class="a" style="--d:1.6s">${dsAnarres(276, 448, 28)}</g>`,
    },
    // 1 — cover
    {
      dur: 2.2, cap: 'Ursula K. Le Guin’s *The Dispossessed.*',
      svg: `
        <g class="a pop box" style="--d:.2s">
          <rect x="82" y="150" width="196" height="226" rx="7" fill="#fff" stroke="var(--border)" stroke-width="1.5"/>
          <rect x="93" y="161" width="174" height="204" rx="3" fill="#2a2620"/>
          ${T(180, 192, 10, 'THE', { f: ANL, w: 800, ls: 4 })}
          ${T(180, 214, 17, 'DISPOSSESSED', { f: '#fff', w: 800, ls: 1.5 })}
          ${dsUrras(146, 280, 26)}${dsAnarres(220, 284, 15)}
          ${dsWall(110, 250, 336, 16, '#8c8170')}
          ${T(180, 354, 8, 'URSULA K. LE GUIN', { f: ANL, ls: 3, w: 700 })}
        </g>`,
    },
    // 2 — twin worlds: each is the other's moon (orbit diagram)
    {
      dur: 4.6, dark: true, caps: [{ at: 0, text: 'Two worlds, *Urras* and *Anarres,*' }, { at: 2.2, text: 'each circling the other *like a moon.*' }],
      svg: `
        ${T(180, 112, 12, 'TAU CETI', { f: '#9aa4ad', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 156, 34, 'TWIN WORLDS', { f: '#fff', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        ${ubDots('ds-m2', 'M82 320 A98 40 0 1 1 278 320 A98 40 0 1 1 82 320', .6, 1.4, '#7d868f', 2)}
        <g class="a pop box" style="--d:.5s">${dsUrras(82, 320, 40)}</g>
        <g class="a pop box" style="--d:.9s">${dsAnarres(278, 320, 26)}</g>
        ${T(82, 388, 11, 'URRAS', { f: URL, w: 800, ls: 3, c: 'a', st: '--d:1.0s' })}
        ${T(278, 374, 11, 'ANARRES', { f: ANL, w: 800, ls: 3, c: 'a', st: '--d:1.2s' })}
        ${pill(180, 470, 0, 0, '#4a525b', 'EACH IS THE OTHER’S MOON', { d: 2.4, pop: 1 })}`,
    },
    // 3 — Urras: rich, green, run by money and states (one tall stack of coins, everyone else almost nothing)
    {
      dur: 4.6, caps: [{ at: 0, text: 'Urras is green and rich,' }, { at: 2.2, text: 'run by *money* and *states.*' }],
      svg: `
        ${T(180, 112, 12, 'URRAS', { f: URD, w: 800, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 156, 36, 'PROPERTY', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        <path class="a" style="--d:.2s" d="M0 452 Q90 404 180 420 T360 410 V452 Z" fill="${URL}" opacity=".45"/>
        <path class="a" style="--d:.3s" d="M24 452 H336" stroke="var(--ink)" stroke-width="1.8"/>
        ${[[36, 1], [80, 0], [276, 1], [322, 0]].map(([x, n], i) => `<g class="a" style="--d:${(.5 + i * .1).toFixed(2)}s"><g transform="translate(${x} 452)">${fig(2, 'var(--ink-soft)')}</g></g>${n ? dsBars(x + 22, 452, 1, 1.2 + i * .1) : ''}`).join('')}
        <g class="a" style="--d:.6s"><g transform="translate(118 452)">${fig(2, URD)}</g></g>
        ${dsBars(192, 452, 5, 1.4, 24, 13)}
        ${pill(180, 500, 0, 0, URD, 'PROPERTY · PROFIT · STATES', { d: 2.4, pop: 1 })}`,
    },
    // 4 — Anarres: no money, no government; "mine" struck through, "ours" in its place
    {
      dur: 4.6, caps: [{ at: 0, text: 'On barren Anarres, anarchists live' }, { at: 2.3, text: 'with *no money, no government, no “mine”.*' }],
      svg: `
        ${T(180, 112, 11, 'ANARRES: NO MONEY, NO GOVERNMENT', { f: AND, w: 800, ls: 2, c: 'a', st: '--d:.1s' })}
        <g class="a pop box" style="--d:.4s">${T(180, 206, 56, 'MINE', { f: 'var(--ink)', w: 800, ls: 6 })}</g>
        <line class="strike" style="animation-delay:2.4s" x1="96" y1="188" x2="264" y2="188" stroke="var(--red)" stroke-width="5" stroke-linecap="round"/>
        <g class="a pop box" style="--d:2.8s">${T(180, 280, 56, 'OURS', { f: AND, w: 800, ls: 6 })}</g>
        <path class="a" style="--d:.2s" d="M0 452 Q120 432 220 440 T360 436 V470 H0 Z" fill="${ANL}" opacity=".55"/>
        <path class="a" style="--d:.3s" d="M24 452 H336" stroke="var(--ink)" stroke-width="1.8"/>
        ${[50, 102, 154, 206, 258, 310].map((x, i) => `<g class="a" style="--d:${(.6 + i * .1).toFixed(2)}s"><g transform="translate(${x} 452)">${fig(2, AND)}</g></g>`).join('')}
`,
    },
    // 5 — the wall: one wall rings the spaceport, the only gate between the worlds
    {
      dur: 4.6, caps: [{ at: 0, text: 'One wall rings the *spaceport:*' }, { at: 2.2, text: 'the *only gate* between the worlds.' }],
      svg: `
        ${T(180, 112, 12, 'THERE WAS A WALL.', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        <g class="a pop box" style="--d:2.2s">${T(180, 162, 38, 'THE ONLY GATE', { f: AND, w: 800, ls: 2 })}</g>
        <path class="a" style="--d:.2s" d="M0 440 H360 V470 H0 Z" fill="${ANL}" opacity=".5"/>
        <g class="a" style="--d:.5s">
          <path d="M186 412 H300" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/>
          <g fill="none" stroke="#6f6a60" stroke-width="1.6" stroke-linejoin="round">
            <path d="M264 412 V296 M282 412 V296 M264 296 H282"/>
            <path d="M264 412 ${Array.from({ length: 6 }, (_, k) => `L${k % 2 ? 264 : 282} ${(392 - k * 19.3).toFixed(1)}`).join(' ')}"/>
            <path d="M273 296 V280"/>
          </g>
          <path d="M264 330 H238 M264 372 H238" stroke="#6f6a60" stroke-width="3" stroke-linecap="round"/>
          <g transform="translate(222 352) rotate(-90)">${dsShip(.55)}</g>
          ${T(240, 266, 10, 'SPACEPORT', { f: 'var(--ink)', w: 800, ls: 2 })}
        </g>
        <g class="a" style="--d:1.0s">${dsWall(140, 340, 440, 34)}</g>
        <g class="a" style="--d:.7s"><g transform="translate(70 440)">${fig(2.2, AND)}</g>${T(70, 466, 10, 'ANARRES', { f: AND, w: 800, ls: 2 })}</g>
        <path d="M24 440 H336" stroke="var(--ink)" stroke-width="1.8"/>`,
    },
    // 6 — Shevek's theory of time: sequence (an arrow) + simultaneity (a circle) = one coil
    {
      dur: 4.4, caps: [{ at: 0, text: '*Shevek,* a brilliant physicist,' }, { at: 2.0, text: 'is chasing *a theory of time.*' }],
      svg: (() => {
        const coil = Array.from({ length: 121 }, (_, k) => { const t = k / 120, a = t * Math.PI * 2 * 5; return `${(66 + 228 * t - 12 * Math.sin(a)).toFixed(1)} ${(420 - 20 * Math.cos(a) + 20).toFixed(1)}`; });
        return `
        ${T(180, 112, 12, 'SHEVEK, PHYSICIST', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 154, 24, 'A THEORY OF TIME', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.5s"><path d="M44 270 H150" stroke="var(--ink)" stroke-width="2.4" stroke-linecap="round"/><path d="M140 262 L152 270 L140 278" fill="none" stroke="var(--ink)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>${T(98, 316, 10, 'SEQUENCE', { f: 'var(--ink-soft)', w: 800, ls: 2 })}</g>
        <g class="a" style="--d:.8s">${T(180, 278, 22, '+', { f: 'var(--ink-soft)', w: 800 })}</g>
        <g class="a" style="--d:1.0s"><circle cx="262" cy="270" r="26" fill="none" stroke="var(--ink)" stroke-width="2.4"/>${T(262, 316, 10, 'SIMULTANEITY', { f: 'var(--ink-soft)', w: 800, ls: 2 })}</g>
        <g class="a" style="--d:1.6s">${T(180, 368, 22, '=', { f: 'var(--ink-soft)', w: 800 })}</g>
        <path class="draw" pathLength="100" style="--len:100;--d:2.0s;--t:1.2s" d="M${coil.join(' L')}" fill="none" stroke="${AN}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        ${T(180, 486, 10, 'GENERAL TEMPORAL THEORY', { f: AND, w: 800, ls: 2, c: 'a', st: '--d:3.0s' })}`;
      })(),
    },
    // 7 — even a free society builds walls: envy, habit, fear of the new (dashed walls close in around him)
    {
      dur: 4.2, caps: [{ at: 0, text: 'But even a free society builds *walls:*' }, { at: 2.0, text: 'envy, habit, *fear of the new.*' }],
      svg: `
        ${T(180, 112, 12, 'EVEN ON ANARRES', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        <g class="a pop box" style="--d:.3s">${T(180, 164, 44, 'WALLS', { f: 'var(--ink)', w: 800, ls: 6 })}</g>
        <path class="a" style="--d:.2s" d="M40 460 H320" stroke="var(--ink)" stroke-width="1.8"/>
        <g class="a" style="--d:.5s"><g transform="translate(180 460)">${fig(3, AND)}</g></g>
        ${[['M96 460 V330', 106, 316, 'ENVY', 2.0], ['M124 288 H236', 180, 274, 'HABIT', 2.4], ['M264 460 V330', 254, 316, 'FEAR', 2.8]].map(([d, lx, ly, w, t]) => `<g class="a" style="--d:${t}s"><path d="${d}" stroke="${AN}" stroke-width="12" stroke-dasharray="14 5" opacity=".75"/>${T(lx, ly, 11, w, { f: AND, w: 800, ls: 3 })}</g>`).join('')}`,
    },
    // 8 — the invitation from Urras
    {
      dur: 4.2, caps: [{ at: 0, text: 'Then Urras *invites him*' }, { at: 2.0, text: 'to finish his work *there.*' }],
      svg: `
        ${T(180, 112, 12, 'FROM URRAS', { f: URD, w: 800, ls: 4, c: 'a', st: '--d:.1s' })}
        <g class="a pop box" style="--d:2.0s">${T(180, 160, 34, 'INVITATION', { f: 'var(--ink)', w: 800, ls: 3 })}</g>
        <g class="a" style="--d:.3s"><rect x="90" y="300" width="180" height="120" rx="6" fill="#efe6cf" stroke="var(--ink)" stroke-width="2"/></g>
        <g class="squad" style="--tx:0px;--ty:-62px;animation-delay:1.0s;animation-duration:.9s;animation-timing-function:cubic-bezier(.3,.6,.4,1)"><g class="a" style="--d:.5s">
          <rect x="106" y="290" width="148" height="110" rx="3" fill="#fff" stroke="var(--ink)" stroke-width="1.6"/>
          ${T(180, 316, 9, 'UNIVERSITY OF IEU EUN', { f: URD, w: 800, ls: 1.5 })}
          <path d="M122 332 H238 M122 346 H226 M122 360 H232" stroke="var(--ink-soft)" stroke-width="2" stroke-linecap="round" opacity=".6"/>
        </g></g>
        <g class="a" style="--d:.3s"><path d="M90 340 L180 384 L270 340 V420 H90 Z" fill="#e6dbbf" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/><circle cx="180" cy="384" r="10" fill="${UR}" stroke="var(--ink)" stroke-width="1.4"/></g>
        ${T(180, 452, 10, 'TO: SHEVEK, ANARRES', { f: 'var(--ink-soft)', w: 800, ls: 2, c: 'a', st: '--d:.6s' })}`,
    },
    // 9 — the crossing: the first from Anarres to go to Urras since the Settlement
    {
      dur: 4.4, dark: true, caps: [{ at: 0, text: 'He becomes the first from Anarres' }, { at: 2.0, text: 'to cross *since the Settlement.*' }],
      svg: (() => {
        const arc = 'M108 414 C126 346 172 302 226 290';
        return `
        ${T(180, 112, 12, 'THE CROSSING', { f: '#9aa4ad', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${[[40, 230], [320, 400], [70, 320], [210, 470], [306, 160], [140, 200], [334, 300]].map(([x, y], i) => `<circle class="a" style="--d:${(i * .08).toFixed(2)}s" cx="${x}" cy="${y}" r="1.6" fill="#fff" opacity=".6"/>`).join('')}
        <g class="a" style="--d:.3s">${dsAnarres(86, 436, 28)}${T(86, 484, 10, 'ANARRES', { f: ANL, w: 800, ls: 2 })}</g>
        <g class="a" style="--d:.4s">${dsUrras(282, 250, 46)}${T(282, 318, 10, 'URRAS', { f: URL, w: 800, ls: 2 })}</g>
        ${ubDots('ds-m9', arc, .8, 1.6, ANL, 2.6)}
        <g class="sunpath" style="offset-path:path('${arc}');offset-rotate:auto;--t:1.6s;--d:.8s"><g class="a" style="--d:.7s">${dsShip(.2)}</g></g>
        <g class="a pop box" style="--d:2.2s">${T(180, 170, 34, 'FIRST TO', { f: '#fff', w: 800, ls: 3 })}${T(180, 208, 34, 'CROSS', { f: ANL, w: 800, ls: 4 })}</g>`;
      })(),
    },
    // 10 — Urras dazzles him with plenty, until he sees who pays for it (shop window; poor figures in the shadow below)
    {
      dur: 4.8, caps: [{ at: 0, text: 'Urras dazzles him with *plenty,*' }, { at: 2.4, text: 'until he sees *who pays for it.*' }],
      svg: `
        ${T(180, 112, 12, 'URRAS', { f: URD, w: 800, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 156, 36, 'PLENTY', { f: 'var(--ink)', w: 800, ls: 4, c: 'a', st: '--d:.2s' })}
        <g class="a pop box" style="--d:.4s">
          <rect x="60" y="186" width="240" height="150" rx="4" fill="#fbf6e8" stroke="${DS_GOLD}" stroke-width="5"/>
          <path d="M70 290 H290" stroke="var(--ink-soft)" stroke-width="1.4"/>
          ${[[92, 'rect', UR], [130, 'bottle', DS_GOLD], [170, 'rect', '#c8556a'], [212, 'bottle', URL], [252, 'rect', DS_GOLD]].map(([x, k, c]) => k === 'rect' ? `<rect x="${x - 14}" y="252" width="28" height="38" rx="3" fill="${c}" stroke="var(--ink)" stroke-width="1.4"/>` : `<path d="M${x - 5} 236 H${x + 5} V246 Q${x + 12} 252 ${x + 12} 262 V290 H${x - 12} V262 Q${x - 12} 252 ${x - 5} 246 Z" fill="${c}" stroke="var(--ink)" stroke-width="1.4"/>`).join('')}
          ${[[86, 210], [150, 204], [236, 214], [280, 206]].map(([x, y]) => `<circle class="glow" cx="${x}" cy="${y}" r="2.4" fill="${DS_GOLD}"/>`).join('')}
          ${T(180, 322, 10, 'EVERYTHING FOR SALE', { f: URD, w: 800, ls: 2 })}
        </g>
        <path class="a" style="--d:.3s" d="M24 360 H336" stroke="var(--ink)" stroke-width="1.8"/>
        <g class="a" style="--d:2.4s"><rect x="24" y="372" width="312" height="92" rx="4" fill="var(--ink)" opacity=".14"/></g>
        ${[66, 112, 160, 206, 254, 298].map((x, i) => `<g class="a" style="--d:${(2.5 + i * .1).toFixed(2)}s"><g transform="translate(${x} 452)">${fig(1.6, 'oklch(55% .01 75)')}</g></g>`).join('')}
        ${T(180, 490, 10, 'OUT OF SIGHT', { f: 'var(--ink-soft)', w: 800, ls: 3, c: 'a', st: '--d:3.2s' })}`,
    },
    // 11 — open question: two worlds; which one is the utopia?
    {
      dur: 4.2, dark: true, caps: [{ at: 0, text: 'Two worlds.' }, { at: 1.9, text: '*Which one is the utopia?*' }],
      svg: `
        ${T(180, 170, 24, 'TWO WORLDS.', { f: '#fff', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        ${T(180, 250, 22, 'WHICH ONE IS', { f: '#fff', w: 800, ls: 3, c: 'a', st: '--d:1.9s' })}
        <g class="a pop box" style="--d:2.2s">${T(180, 302, 42, 'THE UTOPIA?', { f: ANL, w: 800, ls: 3 })}</g>
        <g class="a" style="--d:.5s">${dsUrras(118, 430, 40)}</g>
        <g class="a" style="--d:.7s">${dsAnarres(250, 436, 26)}</g>`,
    },
    // 12 — wrap-up and closing question (Serkan's)
    {
      dur: 4.6, cap: 'An *ambiguous utopia* about freedom and walls.',
      svg: `
        ${T(180, 140, 13, 'AN AMBIGUOUS UTOPIA', { f: 'var(--accent)', ls: 4, w: 700, c: 'a' })}
        ${T(180, 168, 14, 'THE', { f: 'var(--ink)', w: 800, ls: 4, c: 'a', st: '--d:.15s' })}
        ${T(180, 204, 32, 'DISPOSSESSED', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        ${T(180, 230, 12, 'URSULA K. LE GUIN · 1974', { f: 'var(--ink-soft)', ls: 3, c: 'a', st: '--d:.45s' })}
        ${T(180, 318, 20, 'IS TRUE FREEDOM', { f: AND, w: 800, ls: 1.5, c: 'a', st: '--d:1.2s' })}
        ${T(180, 348, 20, 'TEARING DOWN WALLS,', { f: AND, w: 800, ls: 1.5, c: 'a', st: '--d:1.6s' })}
        ${T(180, 392, 22, 'OR NEVER BUILDING', { f: 'var(--red)', w: 800, ls: 1.5, c: 'a', st: '--d:2.2s' })}
        <g class="a pop box" style="--d:2.6s">${T(180, 428, 28, 'NEW ONES?', { f: 'var(--red)', w: 800, ls: 2 })}</g>`,
    },
  ];

  /* ---------- The Three-Body Problem (Liu Cixin, 2008) ---------- */
  // palette: three suns (amber, red, white), cold science blue, revolution red, chalkboard green
  const TB_A = '#f2a33a', TB_R = '#e2553f', TB_W = '#f3ede0', TB_B = '#4f8fd6', TB_BL = '#a9cdf2', TB_RED = '#c8323a', TB_CH = '#2f4a3f';
  // a sun: soft halo + disc
  const tbSun = (x, y, r, c) => `<circle class="glow" cx="${x}" cy="${y}" r="${(r * 1.7).toFixed(1)}" fill="${c}" opacity=".22"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  // countdown digits (monospace, so every tick lines up exactly)
  const TB_G = '#f0c35a', TB_GD = '#a8761c'; // the countdown's gold (TB_GD on light backgrounds)
  const tbMono = (x, y, size, txt, col, w = 700) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${w}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" text-anchor="middle" fill="${col}" letter-spacing="1">${txt}</text>`;
  // the floating countdown: thin gold digits with a soft gold halo, no frame
  const tbGold = (x, y, size, txt) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="300" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" text-anchor="middle" fill="${TB_G}" opacity=".55" filter="url(#tb-glow)" letter-spacing="1">${txt}</text>${tbMono(x, y, size, txt, TB_G, 300)}`;
  const TB_GLOW = '<filter id="tb-glow" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="4"/></filter>';
  // a ticking countdown: prefix + seconds s0, s0-1, ... (n ticks, one per second from t0)
  const tbTick = (x, y, size, prefix, s0, n, t0, col) => Array.from({ length: n }, (_, k) => {
    const txt = `${prefix}${String(s0 - k).padStart(2, '0')}`;
    const digits = col === 'gold' ? tbGold(x, y, size, txt) : tbMono(x, y, size, txt, col);
    const inner = k < n - 1 ? `<g class="fadeTo" style="animation-delay:${(t0 + k + 1).toFixed(2)}s;animation-duration:.01s">${digits}</g>` : digits;
    return `<g class="a" style="--d:${(t0 + k).toFixed(2)}s;animation-duration:.01s">${inner}</g>`;
  }).join('');
  // three tangled orbits (smooth, never-repeating-looking loops) inside a box; same curve family everywhere
  const TB_ORB = [[3, 5, 4, 7, .2, 1.3, .7, 2.1], [4, 7, 3, 5, 2.4, .4, 1.9, .9], [5, 3, 7, 4, 4.1, 2.8, 3.3, 5.0]].map(([a, b, c, d, p1, p2, p3, p4]) => {
    const pts = Array.from({ length: 181 }, (_, k) => { const t = k / 180 * Math.PI * 2; return `${(180 + 112 * (.62 * Math.sin(a * t / 2 + p1) + .38 * Math.sin(b * t / 2 + p2))).toFixed(1)} ${(330 + 118 * (.62 * Math.cos(c * t / 2 + p3) + .38 * Math.sin(d * t / 2 + p4))).toFixed(1)}`; });
    return `M${pts.join(' L')}`;
  });
  // a flag-bearer for the human computer: tiny fig + flag (dark = 1, light = 0)
  const tbFlag = (x, y, on, d) => `<g transform="translate(${x} ${y})">${fig(.8, 'var(--ink-soft)')}<g class="a" style="--d:${d}s"><path d="M5 -9 V-34" stroke="var(--ink)" stroke-width="1.4"/><rect x="5" y="-34" width="12" height="8" fill="${on ? 'var(--ink)' : '#fff'}" stroke="var(--ink)" stroke-width="1"/></g></g>`;

  const THREEBODY = [
    // 0 — hook (picked by Serkan): a countdown appears in your eyes; what happens at zero?
    {
      dur: 5.4, dark: true, caps: [{ at: 0, text: 'A countdown appears *in your eyes.*' }, { at: 2.8, text: '*What happens at zero?*' }],
      svg: `
        ${T(180, 140, 20, 'A COUNTDOWN APPEARS', { f: '#fff', w: 800, ls: 1.5, c: 'a', st: '--d:.2s' })}
        ${T(180, 172, 20, 'IN YOUR EYES.', { f: '#fff', w: 800, ls: 1.5, c: 'a', st: '--d:.8s' })}
        ${TB_GLOW}
        ${tbTick(180, 307, 38, '1194:16:', 47, 5, 1.1, 'gold')}
        ${T(180, 420, 22, 'WHAT HAPPENS', { f: '#fff', w: 800, ls: 1.5, c: 'a', st: '--d:2.8s' })}
        <g class="a pop box" style="--d:3.2s">${T(180, 462, 32, 'AT ZERO?', { f: TB_A, w: 800, ls: 2 })}</g>`,
    },
    // 1 — cover
    {
      dur: 2.2, cap: 'Liu Cixin’s *The Three-Body Problem.*',
      svg: `
        <g class="a pop box" style="--d:.2s">
          <rect x="82" y="150" width="196" height="226" rx="7" fill="#fff" stroke="var(--border)" stroke-width="1.5"/>
          <rect x="93" y="161" width="174" height="204" rx="3" fill="#15171c"/>
          ${T(180, 188, 10, 'THE', { f: TB_A, w: 800, ls: 4 })}
          ${T(180, 210, 18, 'THREE-BODY', { f: '#fff', w: 800, ls: 1.5 })}
          ${T(180, 232, 18, 'PROBLEM', { f: '#fff', w: 800, ls: 1.5 })}
          ${tbSun(150, 286, 13, TB_A)}${tbSun(214, 272, 9, TB_R)}${tbSun(200, 318, 7, TB_W)}
          ${T(180, 354, 8, 'LIU CIXIN', { f: TB_A, ls: 3, w: 700 })}
        </g>`,
    },
    // 2 — 1967, Cultural Revolution: a lone physicist under the crowd's placards; his daughter watches
    {
      dur: 4.4, caps: [{ at: 0, text: '*1967,* China’s Cultural Revolution.' }, { at: 2.2, text: 'Young astrophysicist *Ye Wenjie* loses her father.' }],
      svg: `
        ${T(180, 112, 12, 'CHINA', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 166, 50, '1967', { f: TB_RED, w: 800, ls: 6, c: 'a', st: '--d:.2s' })}
        <path class="a" style="--d:.3s" d="M24 420 H336" stroke="var(--ink)" stroke-width="1.8"/>
        <g class="a" style="--d:.5s"><rect x="140" y="400" width="80" height="20" fill="#cfc6b4" stroke="var(--ink)" stroke-width="1.4"/><g transform="translate(180 400)">${fig(2.2, 'var(--ink)')}</g></g>
        ${[40, 78, 282, 320].map((x, i) => `<g class="a" style="--d:${(.7 + i * .1).toFixed(2)}s"><g transform="translate(${x} 420)">${fig(1.9, 'oklch(58% .01 75)')}</g><path d="M${x + 7} 404 V330" stroke="var(--ink-soft)" stroke-width="1.6"/><rect x="${x - 8}" y="300" width="30" height="34" rx="2" fill="${TB_RED}"/></g>`).join('')}
        ${T(180, 262, 11, 'HER FATHER, A PHYSICIST', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:1.4s' })}
        <path class="a" style="--d:1.4s" d="M180 270 V330" stroke="var(--ink-soft)" stroke-width="1.2" stroke-dasharray="2 3"/>
        <g class="a" style="--d:2.2s"><g transform="translate(180 500)">${fig(1.6, TB_B)}</g>${T(222, 494, 10, 'YE WENJIE', { f: TB_B, w: 800, ls: 2, a: 'start' })}</g>`,
    },
    // 3 — Red Coast: a secret military base with a giant radar dish on a mountain
    {
      dur: 4.4, dark: true, caps: [{ at: 0, text: 'Years later, she is sent to *Red Coast,*' }, { at: 2.2, text: 'a secret base with a giant *radar dish.*' }],
      svg: `
        ${T(180, 116, 12, 'TOP SECRET', { f: TB_R, w: 800, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 160, 34, 'RED COAST', { f: '#fff', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        <path class="a" style="--d:.2s" d="M0 470 L54 404 L92 430 L128 392 L170 440 L214 396 L252 426 L300 384 L360 452 V520 H0 Z" fill="#343c46"/>
        <path class="a" style="--d:.25s" d="M42 418 L54 404 L66 419 L60 415 Z M116 406 L128 392 L140 407 L133 403 Z M202 410 L214 396 L226 410 L219 406 Z M286 400 L300 384 L314 400 L306 396 Z" fill="#e9eef2" opacity=".85"/>
        <path class="a" style="--d:.3s" d="M0 520 L60 480 L118 432 H242 L300 480 L360 520 Z" fill="#2a3038"/>
        <path class="a" style="--d:.35s" d="M60 480 L118 432 H242 L300 480" fill="none" stroke="#e9eef2" stroke-width="3" stroke-linejoin="round" opacity=".85"/>
        <g class="a" style="--d:.4s" fill="#1b2026">${[[34, 506], [52, 494], [72, 486], [90, 470], [270, 470], [288, 486], [308, 494], [326, 506], [44, 516], [316, 516]].map(([x, y]) => `<path d="M${x} ${y} l-7 12 h14 Z M${x} ${y + 6} l-9 14 h18 Z"/>`).join('')}</g>
        <g class="a" style="--d:.5s" fill="#3b434d"><rect x="124" y="420" width="16" height="12"/><rect x="222" y="418" width="20" height="14"/><rect x="127" y="424" width="3" height="3" fill="${TB_A}"/><rect x="226" y="422" width="3" height="3" fill="${TB_A}"/></g>
        <g class="a" style="--d:.8s">
          <path d="M150 432 L160 372 L166 372 L158 432 Z M188 432 L172 372 L166 372 L180 432 Z" fill="#8d979f"/>
          <rect x="144" y="426" width="50" height="7" rx="2" fill="#7a848c"/>
          <circle cx="166" cy="371" r="5" fill="#b4bcc2" stroke="#6f7980" stroke-width="1.4"/>
          <g transform="translate(180 334) rotate(30)">
            <path d="M-80 0 Q-60 40 0 44 Q60 40 80 0" fill="#8d979f" stroke="#6f7980" stroke-width="1.6"/>
            <path d="M-50 20 L0 42 L50 20 M-24 34 L0 4 L24 34" fill="none" stroke="#6f7980" stroke-width="1.2" opacity=".8"/>
            <ellipse cx="0" cy="0" rx="80" ry="24" fill="#dfe4e8" stroke="#6f7980" stroke-width="1.8"/>
            <ellipse cx="0" cy="2" rx="54" ry="16" fill="none" stroke="#a7b0b7" stroke-width="1"/>
            <ellipse cx="0" cy="4" rx="28" ry="8.5" fill="none" stroke="#a7b0b7" stroke-width="1"/>
            <path d="${Array.from({ length: 12 }, (_, k) => { const t = k / 12 * Math.PI * 2; return `M${(8 * Math.cos(t)).toFixed(1)} ${(5 + 2.4 * Math.sin(t)).toFixed(1)} L${(80 * Math.cos(t)).toFixed(1)} ${(24 * Math.sin(t)).toFixed(1)}`; }).join(' ')}" stroke="#a7b0b7" stroke-width=".9"/>
            <path d="M-62 -14 L0 -60 M62 -14 L0 -60 M0 22 L0 -60" stroke="#6f7980" stroke-width="2" fill="none"/>
            <rect x="-7" y="-70" width="14" height="12" rx="2" fill="#b4bcc2" stroke="#6f7980" stroke-width="1.4"/>
            <circle cy="-74" r="2.6" fill="${TB_R}" class="spark" style="animation-duration:1.2s"/>
          </g>
        </g>
        <g transform="translate(180 334) rotate(30)">${[0, 1, 2].map((k) => `<path class="draw" pathLength="100" style="--len:100;--d:${(2.0 + k * .35).toFixed(2)}s;--t:.6s" d="M${-(14 + k * 9)} ${-90 - k * 20} Q0 ${-102 - k * 22} ${14 + k * 9} ${-90 - k * 20}" fill="none" stroke="${TB_BL}" stroke-width="2.4" stroke-linecap="round"/>`).join('')}</g>
        ${pill(180, 478, 0, 0, '#4a525b', 'GIANT RADAR DISH', { d: 2.2, pop: 1 })}`,
    },
    // 4 — present day: top physicists give up; their formulas are struck out; a note says physics never existed
    {
      dur: 4.4, caps: [{ at: 0, text: 'Today, top physicists are *giving up,*' }, { at: 2.2, text: 'one after another.' }],
      svg: `
        ${T(180, 112, 12, 'TODAY', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        <g class="a" style="--d:.2s"><rect x="40" y="140" width="280" height="200" rx="6" fill="${TB_CH}" stroke="#6b5a3e" stroke-width="6"/></g>
        ${[[180, 186, 'E = mc²'], [180, 230, 'F = ma'], [180, 274, 'Δx·Δp ≥ ħ/2'], [180, 318, '∇·E = ρ/ε₀']].map(([x, y, f], i) => `${T(x, y, 22, f, { f: '#eef2ea', w: 600, c: 'a', st: `--d:${(.4 + i * .15).toFixed(2)}s` })}<line class="strike" style="animation-delay:${(1.4 + i * .3).toFixed(1)}s" x1="76" y1="${y - 7}" x2="284" y2="${y - 7}" stroke="${TB_R}" stroke-width="4" stroke-linecap="round"/>`).join('')}
        <g class="a pop box" style="--d:2.8s"><g transform="rotate(-3 180 420)"><rect x="56" y="384" width="248" height="72" rx="3" fill="#fbf8f0" stroke="var(--ink)" stroke-width="1.4"/>${T(180, 414, 15, 'PHYSICS HAS', { f: 'var(--ink)', w: 800, ls: 1.5 })}${T(180, 438, 15, 'NEVER EXISTED.', { f: 'var(--ink)', w: 800, ls: 1.5 })}</g></g>
        ${T(180, 490, 10, 'A NOTE LEFT BEHIND', { f: 'var(--ink-soft)', w: 800, ls: 2, c: 'a', st: '--d:3.1s' })}`,
    },
    // 5 — Wang Miao, nanomaterials scientist: a countdown in every photo he takes
    {
      dur: 4.4, caps: [{ at: 0, text: '*Wang Miao,* a nanomaterials scientist,' }, { at: 2.2, text: 'sees a *countdown* in every photo he takes.' }],
      svg: `
        ${T(180, 112, 12, 'NANOMATERIALS SCIENTIST', { f: TB_B, w: 800, ls: 3, c: 'a', st: '--d:.1s' })}
        ${T(180, 156, 34, 'WANG MIAO', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        ${[[30, -4], [134, 2], [238, -2]].map(([x, r], i) => `<g class="a" style="--d:${(.6 + i * .25).toFixed(2)}s"><g transform="rotate(${r} ${x + 46} 270)">
          <rect x="${x}" y="200" width="92" height="112" rx="3" fill="#fff" stroke="var(--ink)" stroke-width="1.4"/>
          <rect x="${x + 7}" y="207" width="78" height="76" fill="${TB_BL}"/>
          <path d="M${x + 7} 283 L${x + 30} 254 L${x + 48} 270 L${x + 64} 248 L${x + 85} 283 Z" fill="#5c8a5a"/>
          <circle cx="${x + 66}" cy="224" r="7" fill="#fff" opacity=".9"/>
          <g class="a" style="--d:${(2.2 + i * .2).toFixed(1)}s">${tbMono(x + 46, 300, 10, `1194:16:${37 - i * 5}`, TB_GD)}</g>
        </g></g>`).join('')}
        <g class="a" style="--d:.4s"><g transform="translate(180 444)">${fig(2.6, 'var(--ink)')}</g><rect x="168" y="394" width="26" height="17" rx="3" fill="var(--ink-soft)" stroke="var(--ink)" stroke-width="1.2"/><circle cx="181" cy="402.5" r="5" fill="#fff" stroke="var(--ink)" stroke-width="1.2"/></g>
        ${pill(180, 488, 0, 0, TB_GD, 'COUNTING DOWN', { d: 2.8, pop: 1 })}`,
    },
    // 6 — the whole sky flickers in time with his countdown (the book's "universe flickers")
    {
      dur: 4.2, dark: true, caps: [{ at: 0, text: 'Then the *whole sky* starts to flicker,' }, { at: 2.0, text: 'in time with *his countdown.*' }],
      svg: `
        ${TB_GLOW}${T(180, 130, 12, 'THE UNIVERSE FLICKERS', { f: '#9aa4ad', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        <g class="a" style="--d:.2s"><g class="spark" style="animation-duration:1s;--d:.5s">${(() => { let z = 7; const rnd = () => (z = (z * 9301 + 49297) % 233280) / 233280; return Array.from({ length: 46 }, () => [20 + rnd() * 320, 160 + rnd() * 300, .8 + rnd() * 1.4]); })().map(([x, y, rr]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr.toFixed(1)}" fill="#fff"/>`).join('')}</g></g>
        ${tbTick(180, 312, 38, '1185:02:', 14, 4, .5, 'gold')}
        <path class="a" style="--d:.3s" d="M0 520 V500 Q60 470 130 476 T260 490 T360 486 V520 Z" fill="#2a3038"/>
        <g class="a" style="--d:.6s"><g transform="translate(96 476)">${fig(1.8, '#4a525b')}</g></g>`,
    },
    // 7 — the VR game "Three Body": a screen with a desert under three suns, and the headset that takes him there
    {
      dur: 4.4, caps: [{ at: 0, text: 'He logs into a strange *VR game*' }, { at: 2.2, text: 'called *Three Body.*' }],
      svg: `
        ${T(180, 112, 12, 'VIRTUAL REALITY', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        <g class="a pop box" style="--d:.3s">
          <rect x="44" y="140" width="272" height="196" rx="8" fill="#15171c" stroke="var(--ink)" stroke-width="2"/>
          <path d="M52 290 Q120 274 180 284 T308 278 V328 H52 Z" fill="#8a6a3e"/>
          ${tbSun(110, 230, 12, TB_A)}${tbSun(196, 204, 8, TB_R)}${tbSun(262, 246, 6, TB_W)}
        </g>
        <g class="a pop box" style="--d:2.2s">${T(180, 182, 26, 'THREE BODY', { f: '#fff', w: 800, ls: 4 })}</g>
        <g class="a" style="--d:.9s">
          <rect x="86" y="408" width="188" height="16" rx="8" fill="var(--ink-soft)"/>
          <rect x="112" y="386" width="136" height="60" rx="18" fill="var(--ink)"/>
          <rect x="122" y="396" width="116" height="40" rx="12" fill="#2f3a48"/>
          <path d="M132 408 Q160 400 192 404" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".35" fill="none"/>
        </g>
        ${T(180, 484, 10, 'HEADSET', { f: 'var(--ink-soft)', w: 800, ls: 3, c: 'a', st: '--d:1.1s' })}`,
    },
    // 8 — the game world: calm Stable Eras (even days) break into Chaotic Eras (days that burn or freeze)
    {
      dur: 4.6, caps: [{ at: 0, text: 'Its world swings from calm *Stable Eras*' }, { at: 2.4, text: 'to *Chaotic Eras* that burn or freeze it.' }],
      svg: `
        ${T(180, 112, 12, 'INSIDE THE GAME', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 152, 28, 'SUNRISE?', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        ${T(40, 206, 11, 'STABLE ERA', { f: TB_B, w: 800, ls: 2, a: 'start', c: 'a', st: '--d:.4s' })}
        <path class="a" style="--d:.4s" d="M40 290 H320" stroke="var(--ink)" stroke-width="1.8"/>
        <path class="draw" pathLength="100" style="--len:100;--d:.6s;--t:1.4s" d="M40 290 Q75 226 110 290 Q145 226 180 290 Q215 226 250 290 Q285 226 320 290" fill="none" stroke="${TB_A}" stroke-width="3" stroke-linecap="round"/>
        ${[75, 145, 215, 285].map((x, i) => `<circle class="a" style="--d:${(.8 + i * .3).toFixed(1)}s" cx="${x}" cy="258" r="6" fill="${TB_A}"/>`).join('')}
        ${T(40, 366, 11, 'CHAOTIC ERA', { f: TB_R, w: 800, ls: 2, a: 'start', c: 'a', st: '--d:2.4s' })}
        <path class="a" style="--d:2.4s" d="M40 456 H320" stroke="var(--ink)" stroke-width="1.8"/>
        <path class="draw" pathLength="100" style="--len:100;--d:2.6s;--t:1.2s" d="M40 456 Q66 376 92 456 Q104 446 116 456 L196 456 Q240 330 284 456 Q302 444 320 456" fill="none" stroke="${TB_R}" stroke-width="3" stroke-linecap="round"/>
        <circle class="a" style="--d:3.0s" cx="66" cy="420" r="9" fill="${TB_R}"/>
        ${pill(84, 494, 0, 0, TB_R, 'BURN', { d: 3.0, pop: 1, sm: 1 })}
        ${pill(156, 494, 0, 0, TB_B, 'FREEZE', { d: 3.2, pop: 1, sm: 1 })}
        <path class="a" style="--d:3.2s" d="M120 446 H192" stroke="${TB_B}" stroke-width="3" stroke-dasharray="3 5" stroke-linecap="round"/>
        <circle class="a" style="--d:3.4s" cx="240" cy="396" r="12" fill="${TB_R}"/>`,
    },
    // 9 — the three-body problem itself: three suns on tangled paths no formula can predict
    {
      dur: 4.6, dark: true, caps: [{ at: 0, text: 'Three suns pulling on each other.' }, { at: 2.2, text: '*No formula* can predict their paths.' }],
      svg: `
        ${T(180, 116, 12, 'THE', { f: '#9aa4ad', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 24, 'THREE-BODY PROBLEM', { f: '#fff', w: 800, ls: 1.5, c: 'a', st: '--d:.2s' })}
        ${TB_ORB.map((d, i) => `<path class="draw" pathLength="100" style="--len:100;--d:${(.4 + i * .1).toFixed(1)}s;--t:3.4s" d="${d}" fill="none" stroke="${[TB_A, TB_R, TB_W][i]}" stroke-width="1.6" opacity=".55" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}
        ${TB_ORB.map((d, i) => `<g class="sunpath" style="offset-path:path('${d}');--t:3.4s;--d:${(.4 + i * .1).toFixed(1)}s"><g class="a" style="--d:.3s">${tbSun(0, 0, [10, 8, 6][i], [TB_A, TB_R, TB_W][i])}</g></g>`).join('')}
        ${pill(180, 500, 0, 0, '#4a525b', 'NO FORMULA CAN PREDICT IT', { d: 2.4, pop: 1 })}`,
    },
    // 10 — the human computer: an emperor's army holding black (1) and white (0) flags
    {
      dur: 4.4, caps: [{ at: 0, text: 'In the game, an emperor’s army' }, { at: 2.2, text: 'becomes a *human computer* to solve it.' }],
      svg: `
        ${T(180, 112, 12, 'MILLIONS OF SOLDIERS', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 152, 26, 'HUMAN COMPUTER', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.3s">${Array.from({ length: 5 }, (_, r) => Array.from({ length: 8 }, (_, c) => tbFlag(54 + c * 36, 236 + r * 50, ((r * 3 + c * 5 + r * c) % 3) !== 0, (2.2 + (r * 8 + c) * .02).toFixed(2))).join('')).join('')}</g>
        <g class="a" style="--d:3.2s">
          <rect x="96" y="478" width="22" height="15" fill="var(--ink)" stroke="var(--ink)" stroke-width="1.4"/>${T(126, 492, 16, '= 1', { f: 'var(--ink)', w: 800, a: 'start' })}
          <rect x="206" y="478" width="22" height="15" fill="#fff" stroke="var(--ink)" stroke-width="1.4"/>${T(236, 492, 16, '= 0', { f: 'var(--ink)', w: 800, a: 'start' })}
        </g>`,
    },
    // 11 — open question: who built the game? who is on the other end?
    {
      dur: 4.2, dark: true, caps: [{ at: 0, text: 'Someone built this game.' }, { at: 1.9, text: '*Who is on the other end?*' }],
      svg: `
        ${T(180, 170, 22, 'WHO BUILT', { f: '#fff', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        ${T(180, 204, 22, 'THE GAME?', { f: '#fff', w: 800, ls: 3, c: 'a', st: '--d:.5s' })}
        ${T(180, 286, 22, 'WHO IS ON', { f: '#fff', w: 800, ls: 3, c: 'a', st: '--d:1.9s' })}
        <g class="a pop box" style="--d:2.2s">${T(180, 334, 34, 'THE OTHER END?', { f: TB_A, w: 800, ls: 2 })}</g>
        <g class="a" style="--d:.7s" opacity=".7">${tbSun(130, 440, 14, TB_A)}${tbSun(216, 418, 10, TB_R)}${tbSun(198, 476, 7, TB_W)}</g>`,
    },
    // 12 — wrap-up and closing question (picked by Serkan)
    {
      dur: 4.6, cap: 'A *hard sci-fi* mystery of physics, history and first contact.',
      svg: `
        ${T(180, 134, 13, 'HUGO AWARD · 2015', { f: 'var(--accent)', ls: 4, w: 700, c: 'a' })}
        ${T(180, 162, 14, 'THE', { f: 'var(--ink)', w: 800, ls: 4, c: 'a', st: '--d:.15s' })}
        ${T(180, 196, 30, 'THREE-BODY', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        ${T(180, 230, 30, 'PROBLEM', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.25s' })}
        ${T(180, 256, 12, 'LIU CIXIN · 2008', { f: 'var(--ink-soft)', ls: 3, c: 'a', st: '--d:.45s' })}
        ${T(180, 330, 20, 'IF SOMEONE OUT THERE', { f: 'var(--ink)', w: 800, ls: 1.5, c: 'a', st: '--d:1.2s' })}
        ${T(180, 360, 20, 'HEARD US,', { f: 'var(--ink)', w: 800, ls: 1.5, c: 'a', st: '--d:1.6s' })}
        <g class="a pop box" style="--d:2.2s">${T(180, 402, 25, 'WOULD YOU ANSWER?', { f: 'var(--red)', w: 800, ls: 1.5 })}</g>`,
    },
  ];

  /* ---------- The Midnight Library ---------- */
  // midnight navy, lamp gold, and the novel's many shades of green on the spines
  const ML_N = '#1d2440', ML_L = '#f2c35c', ML_P = '#f3ede0', ML_W = '#7a5a3c', ML_R = '#c8553f';
  const ML_GS = ['#2e6b52', '#4c8a66', '#7fb08a', '#3d7a5c', '#a3c79a'];
  const ML_GLOW = '<filter id="ml-glow" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="4"/></filter>';
  const mlDigits = (x, y, size, txt, col = ML_L) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="300" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" text-anchor="middle" fill="${col}" opacity=".55" filter="url(#ml-glow)" letter-spacing="1">${txt}</text><text x="${x}" y="${y}" font-size="${size}" font-weight="300" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" text-anchor="middle" fill="${col}" letter-spacing="1">${txt}</text>`;
  // a clock that ticks through the given readings, one per second from t0; the last one stays
  const mlTick = (x, y, size, list, t0) => list.map((txt, k) => {
    const inner = k < list.length - 1 ? `<g class="fadeTo" style="animation-delay:${(t0 + k + 1).toFixed(2)}s;animation-duration:.01s">${mlDigits(x, y, size, txt)}</g>` : mlDigits(x, y, size, txt);
    return `<g class="a" style="--d:${(t0 + k).toFixed(2)}s;animation-duration:.01s">${inner}</g>`;
  }).join('');
  // a straight shelf of upright green spines from x0 to x1 standing on yb (h = tallest spine); skip = [xa, xb] gap
  const mlRow = (x0, x1, yb, h, seed = 1, skip = null, hi = null) => {
    let x = x0, i = 0, out = '', top = '';
    while (x < x1 - 6) {
      const w = 8 + ((i * 7 + seed * 3) % 5) * 1.5, hh = h * (.74 + ((i * 5 + seed) % 4) * .085);
      if (!(skip && x + w > skip[0] && x < skip[1])) out += `<rect x="${x.toFixed(1)}" y="${(yb - hh).toFixed(1)}" width="${(w - 1.2).toFixed(1)}" height="${hh.toFixed(1)}" rx="1" fill="${ML_GS[(i * 3 + seed) % 5]}"/>`;
      if (hi && hi.idx.includes(i)) top += `<rect x="${(x - 5).toFixed(1)}" y="${(yb - hh - 5).toFixed(1)}" width="${(w + 8.8).toFixed(1)}" height="${(hh + 5).toFixed(1)}" rx="4" fill="${ML_L}" opacity=".3"/><rect x="${x.toFixed(1)}" y="${(yb - hh).toFixed(1)}" width="${(w - 1.2).toFixed(1)}" height="${hh.toFixed(1)}" rx="1" fill="${ML_L}"/>`;
      x += w; i++;
    }
    return `${out}${top ? `<g class="a" style="--d:${hi.d}s"><g class="glow">${top}</g></g>` : ''}<rect x="${x0 - 6}" y="${yb}" width="${x1 - x0 + 12}" height="5" fill="${ML_W}"/>`;
  };
  // the library corridor in one-point perspective: shelf walls left and right, a dark far end, lamps down the middle
  const mlCorr = (vy, top, bot) => {
    const L = 24, F = 140, N = 5, k0 = (180 - F) / (180 - L);
    const far = (y) => vy + (y - vy) * k0;
    const yAt = (y, x) => y + (far(y) - y) * (x - L) / (F - L);
    const lines = Array.from({ length: N + 1 }, (_, k) => top + k * (bot - top) / N);
    const xs = Array.from({ length: 12 }, (_, i) => L + (F - L) * (1 - Math.pow(.8, i)) / (1 - Math.pow(.8, 11)));
    let spines = '';
    for (let k = 0; k < N; k++) for (let i = 0; i < 11; i++) {
      const xa = xs[i] + .5, xb = xs[i + 1] - .5, f = .1 + ((i * 5 + k * 3) % 4) * .07;
      const ta = yAt(lines[k], xa) + (yAt(lines[k + 1], xa) - yAt(lines[k], xa)) * f, tb = yAt(lines[k], xb) + (yAt(lines[k + 1], xb) - yAt(lines[k], xb)) * f;
      spines += `<path d="M${xa.toFixed(1)} ${ta.toFixed(1)} L${xb.toFixed(1)} ${tb.toFixed(1)} L${xb.toFixed(1)} ${yAt(lines[k + 1], xb).toFixed(1)} L${xa.toFixed(1)} ${yAt(lines[k + 1], xa).toFixed(1)} Z" fill="${ML_GS[(i * 3 + k * 2) % 5]}"/>`;
    }
    const planks = lines.map((y) => `<path d="M${L} ${y.toFixed(1)} L${F} ${far(y).toFixed(1)}" stroke="#8a6a48" stroke-width="2"/>`).join('');
    const wall = `<path d="M${L} ${top} L${F} ${far(top).toFixed(1)} L${F} ${far(bot).toFixed(1)} L${L} ${bot} Z" fill="#2b2a3a"/>${spines}${planks}`;
    const backLines = [1, 2, 3, 4].map((k) => { const y = far(top) + k * (far(bot) - far(top)) / 5; return `<path d="M${F + 4} ${y.toFixed(1)} H${360 - F - 4}" stroke="#8a6a48" stroke-width="1" opacity=".35"/>`; }).join('');
    const lamps = [.2, .5, .75].map((t) => { const y = top + 18 + (far(top) - top) * t, r = 7 - t * 5; return `<path d="M180 ${(y - 16 * (1 - t) - 6).toFixed(1)} V${(y - r).toFixed(1)}" stroke="#8a6a48" stroke-width="1"/><circle cx="180" cy="${y.toFixed(1)}" r="${(r * 2.4).toFixed(1)}" fill="${ML_L}" opacity=".18"/><circle cx="180" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${ML_L}"/>`; }).join('');
    return `<path d="M${L} ${bot} L${F} ${far(bot).toFixed(1)} H${360 - F} L${360 - L} ${bot} Z" fill="#3a3346"/>
      <rect x="${F}" y="${far(top).toFixed(1)}" width="${360 - 2 * F}" height="${(far(bot) - far(top)).toFixed(1)}" fill="#12152a"/>${backLines}
      ${wall}<g transform="translate(360 0) scale(-1 1)">${wall}</g>${lamps}`;
  };
  // an open book seen from the front, centred on (x, y) = the bottom of its spine
  const mlOpen = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M0 4 Q-30 -2 -62 4 V10 Q-30 4 0 10 Q30 4 62 10 V4 Q30 -2 0 4 Z" fill="${ML_W}"/>
    <path d="M0 4 Q-28 -6 -58 0 V-34 Q-28 -40 0 -30 Z" fill="${ML_P}" stroke="var(--ink)" stroke-width="1.2"/>
    <path d="M0 4 Q28 -6 58 0 V-34 Q28 -40 0 -30 Z" fill="${ML_P}" stroke="var(--ink)" stroke-width="1.2"/></g>`;
  // a chessboard lying on a desk: front edge (x0..x1, yf), back edge inset by d at yb; 4×4 squares
  const mlBoard = (x0, x1, yf, yb, d) => {
    const P = (u, v) => [x0 + d * v + (x1 - x0 - 2 * d * v) * u, yf + (yb - yf) * v];
    let out = '';
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const q = [P(i / 4, j / 4), P((i + 1) / 4, j / 4), P((i + 1) / 4, (j + 1) / 4), P(i / 4, (j + 1) / 4)];
      out += `<path d="M${q.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join(' L')} Z" fill="${(i + j) % 2 ? '#3b3226' : '#efe6d2'}"/>`;
    }
    return `${out}<path d="M${P(0, 0).join(' ')} L${P(1, 0).join(' ')} L${P(1, 1).join(' ')} L${P(0, 1).join(' ')} Z" fill="none" stroke="var(--ink)" stroke-width="1.2"/>`;
  };
  const mlPawn = (x, y, c) => `<path d="M${x - 4} ${y} H${x + 4} L${x + 2} ${y - 6} H${x - 2} Z" fill="${c}" stroke="var(--ink)" stroke-width=".8"/><circle cx="${x}" cy="${y - 8}" r="2.8" fill="${c}" stroke="var(--ink)" stroke-width=".8"/>`;

  const MIDNIGHT = [
    // 0 — hook (Serkan's): an endless library between life and death; every book a life you didn't choose; which do you open first?
    {
      dur: 6.4, dark: true, caps: [{ at: 0, text: 'An endless library, *between life and death.*' }, { at: 2.2, text: 'Every book is a life you *didn’t choose.*' }, { at: 4.2, text: '*Which one would you open first?*' }],
      svg: `
        ${ML_GLOW}
        ${T(180, 128, 13, 'BETWEEN LIFE AND DEATH', { f: ML_L, w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        ${T(180, 164, 24, 'AN ENDLESS LIBRARY', { f: '#fff', w: 800, ls: 1.5, c: 'a', st: '--d:.4s' })}
        ${mlTick(180, 232, 34, ['23:59:58', '23:59:59', '00:00:00'], .8)}
        <g class="a" style="--d:.6s">${mlRow(40, 320, 370, 80, 2, null, { idx: [5, 13, 21], d: 2.2 })}</g>
        ${T(180, 410, 11, 'EVERY BOOK, A LIFE YOU DIDN’T CHOOSE', { f: '#c9cdd6', w: 700, ls: 1.5, c: 'a', st: '--d:2.4s' })}
        ${T(180, 456, 22, 'WHICH ONE', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:4.2s' })}
        <g class="a pop box" style="--d:4.5s">${T(180, 494, 24, 'DO YOU OPEN FIRST?', { f: ML_L, w: 800, ls: 1 })}</g>`,
    },
    // 1 — cover
    {
      dur: 2.2, cap: 'Matt Haig’s *The Midnight Library.*',
      svg: `
        <g class="a pop box" style="--d:.2s">
          <rect x="82" y="150" width="196" height="226" rx="7" fill="#fff" stroke="var(--border)" stroke-width="1.5"/>
          <rect x="93" y="161" width="174" height="204" rx="3" fill="${ML_N}"/>
          ${T(180, 190, 10, 'THE', { f: ML_L, w: 800, ls: 4 })}
          ${T(180, 214, 20, 'MIDNIGHT', { f: '#fff', w: 800, ls: 2 })}
          ${T(180, 238, 20, 'LIBRARY', { f: '#fff', w: 800, ls: 2 })}
          <circle cx="180" cy="270" r="13" fill="none" stroke="${ML_L}" stroke-width="1.6"/><path d="M180 270 V259" stroke="${ML_L}" stroke-width="2" stroke-linecap="round"/>
          ${mlRow(112, 248, 334, 36, 3)}
          ${T(180, 356, 8, 'MATT HAIG', { f: ML_L, ls: 3, w: 700 })}
        </g>`,
    },
    // 2 — Nora Seed, 35, Bedford: a life graph that rose early and went flat
    {
      dur: 4.4, caps: [{ at: 0, text: '*Nora Seed,* 35, from Bedford, England,' }, { at: 2.2, text: 'feels her life has gone *nowhere.*' }],
      svg: `
        ${T(180, 112, 12, 'BEDFORD, ENGLAND', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 154, 32, 'NORA SEED', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        <path class="a" style="--d:.4s" d="M56 196 V340 H312" fill="none" stroke="var(--ink)" stroke-width="1.6"/>
        ${T(312, 358, 10, 'AGE', { f: 'var(--ink-soft)', w: 800, ls: 2, a: 'end', c: 'a', st: '--d:.4s' })}
        ${T(64, 208, 10, 'DREAMS', { f: 'var(--ink-soft)', w: 800, ls: 2, a: 'start', c: 'a', st: '--d:.4s' })}
        <path class="draw" pathLength="100" style="--len:100;--d:.7s;--t:2.2s" d="M60 330 Q100 300 128 238 Q150 222 168 282 Q186 316 220 312 L296 314" fill="none" stroke="${ML_GS[0]}" stroke-width="3" stroke-linecap="round"/>
        <g class="a pop box" style="--d:2.9s"><circle cx="296" cy="314" r="6" fill="${ML_R}"/></g>
        ${T(296, 300, 12, '35', { f: ML_R, w: 800, c: 'a', st: '--d:2.9s' })}
        ${pill(240, 280, 0, 0, ML_R, 'NOWHERE', { d: 3.0, pop: 1, sm: 1 })}
        <g class="a" style="--d:.5s"><g transform="translate(180 478)">${fig(2.4, ML_N)}</g></g>`,
    },
    // 3 — her worst night: a dark street at midnight, and a narrow doorway of light opening between the houses
    {
      dur: 4.2, dark: true, caps: [{ at: 0, text: 'On her *worst night,*' }, { at: 2.0, text: 'she slips *between life and death…*' }],
      svg: `
        ${ML_GLOW}${T(180, 128, 12, 'MIDNIGHT', { f: '#9aa4ad', w: 700, ls: 6, c: 'a', st: '--d:.1s' })}
        ${[[286, 168, 1.4], [70, 196, 1.1], [318, 236, 1], [40, 262, 1.3], [250, 150, 1]].map(([x, y, r]) => `<circle class="a" style="--d:.2s" cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".7"/>`).join('')}
        <path class="a" style="--d:.3s" d="M0 440 V352 L22 334 L44 352 V340 L68 318 L92 340 V356 L118 336 L140 356 V440 Z M220 440 V350 L244 330 L268 350 V338 L292 316 L316 338 V354 L338 336 L360 354 V440 Z" fill="#2a3038"/>
        <g class="a" style="--d:.3s" fill="#1a1e24">${[[14, 370], [56, 362], [98, 372], [232, 368], [276, 360], [322, 372]].map(([x, y]) => `<rect x="${x}" y="${y}" width="14" height="18"/>`).join('')}</g>
        <path class="a" style="--d:.3s" d="M0 440 H360" stroke="#4a525b" stroke-width="2"/>
        <g class="a" style="--d:2.0s"><rect class="glow" x="138" y="282" width="84" height="164" rx="10" fill="${ML_L}" opacity=".25" filter="url(#ml-glow)"/></g>
        <rect class="bld" style="--d:2.0s" x="156" y="300" width="48" height="140" rx="2" fill="${ML_L}"/>
        <g class="a" style="--d:2.6s">${[330, 356, 382, 408].map((y) => `<path d="M162 ${y} H198" stroke="${ML_GS[0]}" stroke-width="2" opacity=".55"/>`).join('')}</g>
        <g class="a" style="--d:1.0s"><g transform="translate(180 440)">${fig(1.7, '#0e1220')}</g></g>`,
    },
    // 4 — the Midnight Library: endless shelves, and the clock stuck at 00:00:00
    {
      dur: 4.6, dark: true, caps: [{ at: 0, text: '…and wakes in a *library*' }, { at: 2.2, text: 'whose shelves *never end.*' }],
      svg: `
        ${ML_GLOW}
        ${T(180, 112, 12, 'THE MIDNIGHT LIBRARY', { f: '#c9cdd6', w: 800, ls: 4, c: 'a', st: '--d:.1s' })}
        <g class="a" style="--d:.2s">${mlDigits(180, 152, 26, '00:00:00')}</g>
        <g class="a" style="--d:.4s">${mlCorr(330, 176, 512)}</g>
        <g class="a" style="--d:1.0s"><g transform="translate(180 506)">${fig(1.6, '#e8e1d0')}</g></g>
        ${pill(180, 344, 0, 0, '#12152a', 'NO END', { d: 2.4, pop: 1, sm: 1, tf: ML_L })}`,
    },
    // 5 — Mrs Elm, her old school librarian, behind the desk with a chessboard
    {
      dur: 4.2, caps: [{ at: 0, text: 'The librarian is *Mrs Elm,*' }, { at: 2.2, text: 'who played *chess* with her at school.' }],
      svg: `
        ${T(180, 104, 12, 'HER OLD SCHOOL LIBRARIAN', { f: 'var(--ink-soft)', w: 700, ls: 3, c: 'a', st: '--d:.1s' })}
        ${T(180, 140, 28, 'MRS ELM', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.3s">${mlRow(34, 326, 230, 58, 1)}${mlRow(34, 326, 306, 58, 4)}</g>
        <g class="a" style="--d:.5s"><g transform="translate(112 460)">${fig(4, ML_GS[0])}</g></g>
        <g class="a" style="--d:.4s">
          <path d="M70 404 H290 L302 424 H58 Z" fill="#a07a52"/>
          <rect x="58" y="424" width="244" height="56" fill="${ML_W}"/>
          <path d="M58 424 H302" stroke="var(--ink)" stroke-width="1.2" opacity=".5"/>
          <path d="M257 370 H279 L300 424 H236 Z" fill="${ML_L}" opacity=".22"/>
          <path d="M268 416 V368" stroke="var(--ink)" stroke-width="2.4"/><rect x="256" y="412" width="24" height="5" rx="2" fill="var(--ink)"/>
          <path d="M254 370 L260 354 H276 L282 370 Z" fill="${ML_GS[1]}" stroke="var(--ink)" stroke-width="1.2"/>
          <circle cx="268" cy="371" r="3.2" fill="${ML_L}"/>
        </g>
        <g class="a" style="--d:2.2s">${mlBoard(156, 236, 422, 406, 9)}${mlPawn(176, 418, '#fff')}${mlPawn(214, 414, '#fff')}${mlPawn(196, 410, '#3b3226')}${mlPawn(222, 409, '#3b3226')}</g>
        ${pill(196, 506, 0, 0, ML_GS[0], 'CHESS', { d: 2.6, pop: 1, sm: 1 })}`,
    },
    // 6 — the Book of Regrets: a heavy book, regrets tumbling out
    {
      dur: 4.6, caps: [{ at: 0, text: 'First, she opens a *heavy* book:' }, { at: 2.2, text: 'her *Book of Regrets.*' }],
      svg: `
        ${T(180, 112, 12, 'THE BOOK OF', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 30, 'REGRETS', { f: 'var(--ink)', w: 800, ls: 4, c: 'a', st: '--d:.2s' })}
        <g class="a pop box" style="--d:.4s">
          <path d="M180 306 Q120 292 62 302 V318 Q120 308 180 322 Q240 308 298 318 V302 Q240 292 180 306 Z" fill="#5a4636"/>
          <path d="M180 300 Q122 286 66 296 V302 Q122 292 180 306 Q238 292 294 302 V296 Q238 286 180 300 Z" fill="#d8ccb4"/>
          <path d="M180 300 Q124 282 70 292 V196 Q124 186 180 204 Z" fill="${ML_P}" stroke="var(--ink)" stroke-width="1.4"/>
          <path d="M180 300 Q236 282 290 292 V196 Q236 186 180 204 Z" fill="${ML_P}" stroke="var(--ink)" stroke-width="1.4"/>
          ${[214, 230, 246, 262, 278].map((y) => `<path d="M84 ${y - 6} Q124 ${y - 12} 168 ${y} M192 ${y} Q236 ${y - 12} 276 ${y - 6}" stroke="#b9b1a2" stroke-width="2" fill="none"/>`).join('')}
        </g>
        ${[[130, 356, 'LEFT THE BAND'], [230, 398, 'STOPPED SWIMMING'], [180, 440, 'NEVER WENT TO AUSTRALIA'], [180, 482, 'CALLED OFF THE WEDDING']].map(([x, y, t], i) => pill(x, y, 0, 0, '#6b6f78', t, { d: (2.3 + i * .35).toFixed(2), pop: 1 })).join('')}`,
    },
    // 7 — every other book is a life she could have lived: a book from the shelf opens into a lit doorway
    {
      dur: 4.4, caps: [{ at: 0, text: 'Every other book is a life' }, { at: 2.2, text: 'she *could have lived.*' }],
      svg: `
        ${T(180, 112, 12, 'EVERY BOOK', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        <g class="a" style="--d:.2s">${mlRow(40, 320, 210, 72, 5, [172, 190])}</g>
        <path class="draw" pathLength="100" style="--len:100;--d:.6s;--t:.8s" d="M181 222 V286" stroke="var(--ink-soft)" stroke-width="1.6" stroke-dasharray="3 4" fill="none"/>
        <g class="a" style="--d:.9s">${mlOpen(180, 456, 1.3)}</g>
        <g class="a" style="--d:2.2s"><rect class="glow" x="132" y="282" width="96" height="140" rx="12" fill="${ML_L}" opacity=".3"/></g>
        <path class="bld" style="--d:2.2s" d="M152 420 V318 Q152 296 180 296 Q208 296 208 318 V420 Z" fill="#fde9b0" stroke="var(--ink)" stroke-width="1.4"/>
        <g class="a" style="--d:2.9s"><g transform="translate(180 416)">${fig(1.5, ML_N)}</g></g>
        ${pill(180, 506, 0, 0, ML_GS[0], 'ANOTHER LIFE', { d: 3.0, pop: 1 })}`,
    },
    // 8 — another life: Olympic swimmer, on the top step with a medal
    {
      dur: 4.2, cap: 'She could be an *Olympic swimmer…*',
      svg: `
        ${T(180, 112, 12, 'ANOTHER LIFE', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 26, 'OLYMPIC SWIMMER', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.3s"><rect x="30" y="182" width="300" height="118" rx="4" fill="#8cc0e0"/>${[212, 241, 270].map((y, i) => `<path d="M30 ${y} H330" stroke="${i % 2 ? '#fff' : ML_R}" stroke-width="3" stroke-dasharray="6 5"/>`).join('')}</g>
        <g class="a" style="--d:.5s">
          <rect x="100" y="424" width="60" height="50" fill="#cfc6b4" stroke="var(--ink)" stroke-width="1.4"/>${T(130, 456, 18, '2', { f: 'var(--ink)', w: 800 })}
          <rect x="160" y="396" width="60" height="78" fill="#e6dcc6" stroke="var(--ink)" stroke-width="1.4"/>${T(190, 444, 22, '1', { f: 'var(--ink)', w: 800 })}
          <rect x="220" y="436" width="60" height="38" fill="#cfc6b4" stroke="var(--ink)" stroke-width="1.4"/>${T(250, 462, 16, '3', { f: 'var(--ink)', w: 800 })}
          <g transform="translate(130 424)">${fig(2, 'oklch(62% .01 75)')}</g><g transform="translate(250 436)">${fig(2, 'oklch(62% .01 75)')}</g>
          <g transform="translate(190 396)">${fig(2.4, ML_N)}</g>
        </g>
        <g class="a pop box" style="--d:1.6s"><path d="M184 340 L190 356 L196 340" fill="none" stroke="${ML_R}" stroke-width="2"/><circle cx="190" cy="360" r="6" fill="${ML_L}" stroke="#a8761c" stroke-width="1.2"/></g>
        ${pill(190, 506, 0, 0, '#a8761c', 'GOLD', { d: 2.0, pop: 1, sm: 1 })}`,
    },
    // 9 — another life: rock star with her band, The Labyrinths
    {
      dur: 4.2, dark: true, cap: '…a *rock star* with her old band…',
      svg: `
        ${T(180, 112, 12, 'ANOTHER LIFE', { f: '#9aa4ad', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 26, 'ROCK STAR', { f: '#fff', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.5s"><path class="glow" d="M84 196 L130 420 H200 Z M276 196 L160 420 H230 Z" fill="${ML_L}" opacity=".22"/><circle cx="84" cy="196" r="6" fill="${ML_L}"/><circle cx="276" cy="196" r="6" fill="${ML_L}"/></g>
        <g class="a" style="--d:.3s"><rect x="36" y="420" width="288" height="18" fill="#3b4250"/></g>
        <g class="a" style="--d:.6s"><g transform="translate(180 420)">${fig(2.6, '#fff')}</g>
          <g transform="rotate(-28 184 382)"><path d="M190 380 H222" stroke="#c9cdd6" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="182" cy="382" rx="11" ry="8" fill="${ML_R}"/><circle cx="184" cy="382" r="2.4" fill="#2a1a16"/></g></g>
        ${pill(180, 238, 0, 0, ML_R, 'THE LABYRINTHS', { d: 1.4, pop: 1 })}
        <g class="a" style="--d:.9s" fill="#3a404c">${Array.from({ length: 12 }, (_, i) => { const x = 22 + i * 29.5, y = 486 + (i % 3) * 6; return `<circle cx="${x}" cy="${y}" r="9"/><path d="M${x - 14} ${y + 32} Q${x - 14} ${y + 10} ${x} ${y + 10} Q${x + 14} ${y + 10} ${x + 14} ${y + 32} Z"/>`; }).join('')}
</g>`,
    },
    // 10 — another life: glaciologist at a research hut in Svalbard
    {
      dur: 4.2, cap: '…or a *glaciologist* in the Arctic.',
      svg: `
        ${T(180, 112, 12, 'ANOTHER LIFE', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 26, 'GLACIOLOGIST', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        ${T(180, 176, 11, 'SVALBARD · ARCTIC', { f: '#4f8fd6', w: 800, ls: 3, c: 'a', st: '--d:.3s' })}
        <g class="a" style="--d:.4s">
          <path d="M0 360 L50 266 L84 304 L134 220 L178 290 L214 252 L262 318 L304 262 L360 340 V380 H0 Z" fill="#eef3f7" stroke="#8fa9bd" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M134 220 L120 266 L140 290 M214 252 L206 290 M304 262 L296 300 M50 266 L58 310" fill="none" stroke="#b6cad8" stroke-width="1.4"/>
          <rect x="0" y="372" width="360" height="62" fill="#5b86a8"/>
          <path d="M150 372 L170 352 H240 L262 372 Z" fill="#dfeaf2" stroke="#8fa9bd" stroke-width="1.2"/>
          <path d="M228 394 L244 386 L262 390 L256 400 Z M286 410 L300 404 L318 408 L310 416 Z M196 418 L206 412 L220 416 L214 422 Z" fill="#fff"/>
          <path d="M0 424 Q60 406 140 414 L170 432 V480 H0 Z" fill="#f6f8fa" stroke="#8fa9bd" stroke-width="1.4"/>
        </g>
        <g class="a" style="--d:.8s"><path d="M44 414 V392 L70 376 L96 392 V414 Z" fill="${ML_R}" stroke="var(--ink)" stroke-width="1.2"/><rect x="62" y="398" width="12" height="16" fill="#7a2f22"/><path d="M118 418 V372" stroke="var(--ink)" stroke-width="1.4"/><rect x="118" y="372" width="16" height="10" fill="${ML_R}"/></g>
        <g class="a" style="--d:1.1s"><g transform="translate(144 432)">${fig(2, '#e07b2f')}</g></g>
        ${pill(180, 506, 0, 0, '#4f8fd6', 'STUDYING ICE', { d: 1.8, pop: 1, sm: 1 })}`,
    },
    // 11 — the rule: if a life disappoints her, she's pulled back to the library (where it is still midnight)
    {
      dur: 4.4, caps: [{ at: 0, text: 'When a life *disappoints* her,' }, { at: 2.2, text: 'she’s back among *the shelves.*' }],
      svg: `
        ${ML_GLOW}
        ${T(180, 112, 12, 'STILL MIDNIGHT', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        <g class="a" style="--d:.2s"><g class="shake" style="animation-delay:3.0s">
          <rect x="108" y="130" width="144" height="146" rx="8" fill="${ML_N}"/>
          <g transform="translate(110.4 132) scale(.4)">${mlCorr(170, 4, 340)}</g>
          <rect x="108" y="130" width="144" height="146" rx="8" fill="none" stroke="var(--ink)" stroke-width="1.6"/>
        </g></g>
        ${T(180, 298, 11, 'THE LIBRARY', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.3s' })}
        <path class="draw" pathLength="100" style="--len:100;--d:.6s;--t:1s" d="M106 250 C40 300 40 390 112 428" fill="none" stroke="${ML_GS[0]}" stroke-width="3" stroke-linecap="round"/>
        <g class="a" style="--d:1.5s"><path d="M0 0 L-12 -6 L-12 6 Z" transform="translate(116 430) rotate(28)" fill="${ML_GS[0]}"/></g>
        ${pill(70, 346, 0, 0, ML_GS[0], 'OPENS A BOOK', { d: 1.0, pop: 1, sm: 1 })}
        <g class="a" style="--d:1.0s"><circle class="glow" cx="180" cy="432" r="38" fill="${ML_L}" opacity=".3"/>${mlOpen(180, 452, 1)}</g>
        ${T(180, 488, 11, 'A LIFE', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:1.1s' })}
        <path class="draw" pathLength="100" style="--len:100;--d:2.2s;--t:1s" d="M248 428 C320 390 320 300 254 254" fill="none" stroke="${ML_R}" stroke-width="3" stroke-linecap="round"/>
        <g class="a" style="--d:3.1s"><path d="M0 0 L-12 -6 L-12 6 Z" transform="translate(252 252) rotate(214)" fill="${ML_R}"/></g>
        ${pill(290, 346, 0, 0, ML_R, 'DISAPPOINTED', { d: 2.6, pop: 1, sm: 1 })}`,
    },
    // 12 — wrap-up and closing question (Serkan's)
    {
      dur: 4.8, cap: 'A novel about *regret, choice* and the lives we don’t live.',
      svg: `
        ${T(180, 124, 11, 'GOODREADS CHOICE · BEST FICTION 2020', { f: 'var(--accent)', ls: 2, w: 700, c: 'a' })}
        ${T(180, 152, 14, 'THE', { f: 'var(--ink)', w: 800, ls: 4, c: 'a', st: '--d:.15s' })}
        ${T(180, 186, 30, 'MIDNIGHT', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        ${T(180, 220, 30, 'LIBRARY', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.25s' })}
        ${T(180, 246, 12, 'MATT HAIG · 2020', { f: 'var(--ink-soft)', ls: 3, c: 'a', st: '--d:.45s' })}
        ${T(180, 312, 20, 'IF YOU COULD SEE', { f: 'var(--ink)', w: 800, ls: 1.5, c: 'a', st: '--d:1.1s' })}
        ${T(180, 342, 20, 'EVERY POSSIBILITY,', { f: 'var(--ink)', w: 800, ls: 1.5, c: 'a', st: '--d:1.4s' })}
        ${T(180, 384, 20, 'WOULD YOU STILL CHOOSE', { f: 'var(--ink)', w: 800, ls: 1.5, c: 'a', st: '--d:2.0s' })}
        <g class="a pop box" style="--d:2.5s">${T(180, 424, 25, 'YOUR OWN STORY?', { f: 'var(--red)', w: 800, ls: 1.5 })}</g>`,
    },
  ];

  /* ---------- Neverwhere (Neil Gaiman, 1996) ---------- */
  const NW_T = '#1c2230', NW_A = '#f0a33c', NW_AL = '#ffd68a', NW_B = '#9a4f38', NW_W = '#7a4e2e', NW_R = '#5a86a8', NW_D = '#d9773f';
  // a brick wall: fill plus staggered mortar lines
  const nwBricks = (x0, y0, x1, y1, fill, mortar) => {
    let d = '';
    for (let y = y0 + 12; y < y1; y += 12) d += `M${x0} ${y} H${x1} `;
    for (let y = y0, r = 0; y < y1; y += 12, r++) for (let x = x0 + (r % 2 ? 12 : 24); x < x1; x += 24) d += `M${x} ${y} V${Math.min(y + 12, y1)} `;
    return `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${fill}"/><path d="${d}" stroke="${mortar}" stroke-width="1.2"/>`;
  };
  // the hero door: an arched wooden door, bottom centre at (x, y), 40 × 76 at s = 1; open = leaf swung in, warm light behind, light spilling on the ground
  const NW_ARCH = 'M-20 0 V-56 A20 20 0 0 1 20 -56 V0 Z';
  const nwDoor = (x, y, s = 1, open = false) => `<g transform="translate(${x} ${y}) scale(${s})">${open
    ? `<path d="M-20 0 H20 L44 22 H-44 Z" fill="${NW_A}" opacity=".4"/><path d="${NW_ARCH}" fill="${NW_AL}"/><path d="M-20 0 V-56 Q-26 -88 -35 -59 V5 Z" fill="${NW_W}" stroke="#10171a" stroke-width="1.4" stroke-linejoin="round"/><path d="M-27.5 -4 V-70" stroke="#5a3820" stroke-width="1.2"/><circle cx="-32" cy="-28" r="1.8" fill="${NW_A}"/>`
    : `<path d="${NW_ARCH}" fill="${NW_W}"/><path d="M-13 -6 V-52 M0 -6 V-70 M13 -6 V-52" stroke="#5a3820" stroke-width="1.4"/><circle cx="11" cy="-30" r="2.4" fill="${NW_A}"/>`}
    <path d="${NW_ARCH}" fill="none" stroke="#10171a" stroke-width="2" stroke-linejoin="round"/></g>`;
  // a lit candle standing on (x, y)
  const nwCandle = (x, y) => `<rect x="${x - 1.6}" y="${y - 10}" width="3.2" height="10" fill="#efe6d2"/><path d="M${x} ${y - 20} Q${x + 3.6} ${y - 14} ${x} ${y - 10.5} Q${x - 3.6} ${y - 14} ${x} ${y - 20} Z" fill="${NW_AL}"/>`;
  // an arch of brick (sewer / vault), base at y, springing r above it
  const nwArch = (cx, y, r, h, fill) => `<path d="M${cx - r} ${y} V${y - h} A${r} ${r} 0 0 1 ${cx + r} ${y - h} V${y} Z" fill="${fill}"/>`;

  const NEVERWHERE = [
    // 0 — hook (Serkan's pick C): Mind the gap. Some people fall through it.
    {
      dur: 6.4, dark: true, caps: [{ at: 0, text: '*Mind the gap.*' }, { at: 2.2, text: 'Some people *fall through it…*' }, { at: 4.2, text: '…into *another London.*' }],
      svg: `
        <defs><linearGradient id="nw-gap0" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${NW_A}" stop-opacity="0"/><stop offset="1" stop-color="${NW_A}" stop-opacity=".85"/></linearGradient>
        <linearGradient id="nw-arch0" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${NW_A}" stop-opacity="0"/><stop offset="1" stop-color="${NW_A}" stop-opacity=".55"/></linearGradient></defs>
        ${T(180, 124, 12, 'LONDON UNDERGROUND', { f: '#9aa4ad', w: 700, ls: 5, c: 'a', st: '--d:.1s' })}
        <g class="a pop box" style="--d:.3s">${T(180, 166, 30, 'MIND THE GAP.', { f: '#fff', w: 800, ls: 2 })}</g>
        <rect class="a" style="--d:.5s" x="0" y="306" width="360" height="170" fill="#0b0e15"/>
        <g class="a" style="--d:.5s">
          <rect x="0" y="262" width="168" height="44" fill="#3a404c"/><rect x="0" y="258" width="168" height="5" fill="#5b6270"/><rect x="126" y="258" width="42" height="5" fill="#f2c94c"/>
          <rect x="192" y="190" width="190" height="94" rx="14" fill="#c9ccd2"/><rect x="192" y="262" width="190" height="5" fill="#9aa0a8"/>
          <rect x="210" y="206" width="36" height="34" rx="4" fill="#2a303b"/><rect x="258" y="206" width="36" height="34" rx="4" fill="#2a303b"/>
          <rect x="306" y="198" width="44" height="86" rx="3" fill="#b8473a"/><rect x="314" y="210" width="28" height="28" rx="3" fill="#2a303b"/>
          <rect x="196" y="284" width="170" height="10" fill="#2a2f38"/><circle cx="226" cy="296" r="8" fill="#2a2f38"/><circle cx="330" cy="296" r="8" fill="#2a2f38"/>
          <path d="M170 305 H360" stroke="#59606c" stroke-width="2"/>
        </g>
        <g class="a" style="--d:.6s">${[90, 180, 270].map((cx) => nwArch(cx, 446, 34, 30, '#18141a')).join('')}<path d="M20 447 H340" stroke="#4a2c26" stroke-width="3"/></g>
        <g class="a" style="--d:2.2s"><rect class="glow" x="170" y="262" width="20" height="60" fill="url(#nw-gap0)"/></g>
        <path class="a" style="--d:2.5s" d="M180 330 V392" stroke="${NW_A}" stroke-width="2.6" stroke-dasharray="1 7" stroke-linecap="round"/>
        ${T(180, 508, 16, 'SOME PEOPLE', { f: '#c9cdd6', w: 800, ls: 2, c: 'a', st: '--d:2.4s' })}
        <g class="a pop box" style="--d:2.8s">${T(180, 540, 22, 'FALL THROUGH IT.', { f: NW_A, w: 800, ls: 1.5 })}</g>
        <g class="a" style="--d:4.2s">${[90, 180, 270].map((cx) => `${nwArch(cx, 446, 34, 30, 'url(#nw-arch0)')}${nwCandle(cx, 446)}`).join('')}</g>
        ${T(180, 472, 11, 'LONDON BELOW', { f: NW_A, w: 800, ls: 5, c: 'a', st: '--d:4.5s' })}`,
    },
    // 1 — cover
    {
      dur: 2.2, cap: 'Neil Gaiman’s *Neverwhere.*',
      svg: `
        <g class="a pop box" style="--d:.2s">
          <rect x="82" y="150" width="196" height="226" rx="7" fill="#fff" stroke="var(--border)" stroke-width="1.5"/>
          <rect x="93" y="161" width="174" height="204" rx="3" fill="${NW_T}"/>
          ${T(180, 206, 19, 'NEVERWHERE', { f: '#fff', w: 800, ls: 2 })}
          ${nwBricks(93, 236, 267, 328, '#3a2622', '#271916')}
          <rect x="93" y="328" width="174" height="4" fill="#59606c"/>
          ${nwDoor(180, 328, .9, true)}
          ${T(180, 356, 8, 'NEIL GAIMAN', { f: NW_A, ls: 3, w: 700 })}
        </g>`,
    },
    // 2 — Richard Mayhew: a young Scot in London, every slot of the week already planned
    {
      dur: 4.4, caps: [{ at: 0, text: '*Richard Mayhew,* a young Scot in London:' }, { at: 2.2, text: 'a safe job, a fiancée, a *planned* life.' }],
      svg: `
        ${T(180, 112, 12, 'A SCOT IN LONDON', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 28, 'RICHARD MAYHEW', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.4s">
          <rect x="40" y="194" width="150" height="172" rx="6" fill="#f0e6cc" stroke="var(--ink)" stroke-width="1.4"/>
          ${T(115, 216, 10, 'THIS WEEK', { f: 'var(--ink)', w: 800, ls: 2 })}
          <path d="M52 225 H178" stroke="var(--ink)" stroke-width="1"/>
          ${['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((d, i) => T(54, 248 + i * 21, 9, d, { f: 'var(--ink-soft)', w: 800, ls: 1, a: 'start' })).join('')}
        </g>
        ${[[22, 30, 14, 24], [34, 18, 38], [16, 26, 22, 26], [40, 20, 30], [20, 34, 18, 18], [28, 22, 40]].map((parts, i) => {
          let x = 86;
          const segs = parts.map((w, j) => { const r = `<rect x="${x}" y="${239 + i * 21}" width="${w - 2}" height="11" rx="2.5" fill="${j % 2 ? '#8fb0cc' : NW_R}"/>`; x += w; return r; }).join('');
          return `<g class="grow" style="--d:${(.8 + i * .2).toFixed(1)}s;--t:.4s">${segs}</g>`;
        }).join('')}
        ${pill(115, 392, 0, 0, NW_R, 'ALL PLANNED', { d: 2.4, pop: 1, sm: 1 })}
        <g class="a" style="--d:.5s">
          <path d="M200 470 H344" stroke="var(--ink-soft)" stroke-width="1.2"/>
          <rect x="206" y="428" width="96" height="7" fill="#7a5a3c"/><rect x="212" y="435" width="5" height="35" fill="#7a5a3c"/><rect x="291" y="435" width="5" height="35" fill="#7a5a3c"/>
          <rect x="226" y="380" width="56" height="38" rx="3" fill="#2b2f33"/><rect x="230" y="384" width="48" height="30" rx="1" fill="#9fb6c8"/>
          <rect x="250" y="418" width="8" height="8" fill="#2b2f33"/><rect x="240" y="425" width="28" height="3" fill="#2b2f33"/>
        </g>
        <g class="a" style="--d:.6s"><g transform="translate(322 470)">${fig(3.2, NW_R)}</g></g>`,
    },
    // 3 — one night a hurt girl stumbles out of a door in a wall; the door is gone behind her; he stops to help
    {
      dur: 4.4, dark: true, caps: [{ at: 0, text: 'One night a girl stumbles *out of a wall.*' }, { at: 2.2, text: 'Richard *stops to help* her.' }],
      svg: `
        ${T(180, 112, 12, 'ONE NIGHT', { f: '#9aa4ad', w: 700, ls: 6, c: 'a', st: '--d:.1s' })}
        <g class="a" style="--d:.2s">${nwBricks(0, 170, 360, 440, '#3a2622', '#271916')}<rect x="0" y="440" width="360" height="24" fill="#2e333b"/></g>
        <g class="a" style="--d:.2s"><path d="M46 300 H62 L96 440 H12 Z" fill="${NW_AL}" opacity=".13"/><path d="M54 440 V294" stroke="#59606c" stroke-width="3"/><path d="M44 300 L48 288 H60 L64 300 Z" fill="#59606c"/><rect x="49" y="300" width="10" height="3" rx="1.5" fill="${NW_AL}"/></g>
        <g class="a" style="--d:2.9s"><path d="M-20 0 V-56 A20 20 0 0 1 20 -56 V0" transform="translate(200 440) scale(1.3)" fill="none" stroke="${NW_AL}" stroke-width="1.6" stroke-dasharray="3 5" opacity=".6"/></g>
        <g class="a pop box" style="--d:.4s"><g class="fadeTo" style="animation-delay:2.4s;animation-duration:.7s">${nwDoor(200, 440, 1.3, true)}</g></g>
        <g class="a" style="--d:1.0s"><g transform="translate(246 440)">${fig(2.4, NW_D)}</g></g>
        <g class="a" style="--d:2.2s"><g transform="translate(140 440)">${fig(2.4, NW_R)}</g></g>
        ${pill(196, 500, 0, 0, NW_R, 'HE STOPS TO HELP', { d: 2.7, pop: 1, sm: 1 })}`,
    },
    // 4 — next morning, Mr Croup (short, wide) and Mr Vandemar (very tall) knock at his door
    {
      dur: 4.2, caps: [{ at: 0, text: 'Next morning, two *very polite killers*' }, { at: 2.2, text: 'come *knocking* for her.' }],
      svg: `
        ${T(180, 112, 12, 'NEXT MORNING', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 30, 'KNOCK, KNOCK', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.3s">
          <path d="M20 426 H340" stroke="var(--ink-soft)" stroke-width="1.2"/>
          <rect x="198" y="262" width="80" height="164" fill="#d9cfb9"/>
          <rect x="206" y="270" width="64" height="156" fill="#3f6f6a" stroke="var(--ink)" stroke-width="2"/>
          <rect x="216" y="318" width="44" height="40" fill="none" stroke="#2c524e" stroke-width="2"/><rect x="216" y="368" width="44" height="46" fill="none" stroke="#2c524e" stroke-width="2"/>
          <rect x="228" y="284" width="20" height="16" rx="2" fill="#efe9dc" stroke="var(--ink)" stroke-width="1"/>${T(238, 296, 10, '3', { f: 'var(--ink)', w: 800 })}
          <circle cx="260" cy="362" r="3.4" fill="${NW_A}" stroke="var(--ink)" stroke-width="1"/>
        </g>
        <g class="a" style="--d:.6s"><g transform="translate(74 426)">${fig(4.4, '#2b2f33')}</g></g>
        <g class="a" style="--d:.8s"><g transform="translate(140 426)">${fig(4.4, '#2b2f33')}</g></g>
        <g class="a" style="--d:2.2s" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linecap="round"><path d="M196 326 Q189 338 196 350"/><path d="M187 320 Q176 338 187 356"/></g>
        ${pill(74, 458, 0, 0, '#2b2f33', 'MR CROUP', { d: 2.5, pop: 1, sm: 1 })}
        ${pill(150, 494, 0, 0, '#2b2f33', 'MR VANDEMAR', { d: 2.7, pop: 1, sm: 1 })}`,
    },
    // 5 — London forgets him: his job, his flat, his fiancée all struck out
    {
      dur: 4.4, caps: [{ at: 0, text: 'Then London *forgets him:*' }, { at: 2.2, text: 'no job, no flat, and *no one sees him.*' }],
      svg: `
        ${T(180, 112, 12, 'THEN LONDON FORGETS HIM', { f: 'var(--ink-soft)', w: 700, ls: 3, c: 'a', st: '--d:.1s' })}
        ${T(180, 160, 40, 'UNSEEN', { f: 'var(--ink)', w: 800, ls: 4, c: 'a', st: '--d:.2s' })}
        ${[['HIS JOB', 230, '<rect x="-14" y="-8" width="28" height="20" rx="3" fill="var(--ink-soft)"/><path d="M-6 -8 V-13 H6 V-8" fill="none" stroke="var(--ink-soft)" stroke-width="2.4"/>'],
          ['HIS FLAT', 300, '<path d="M-14 12 V-2 L0 -14 L14 -2 V12 Z" fill="var(--ink-soft)"/>'],
          ['HIS FIANCÉE', 370, '<circle cy="4" r="9" fill="none" stroke="var(--ink-soft)" stroke-width="3"/><path d="M-4.5 -6 L0 -13 L4.5 -6 Z" fill="var(--ink-soft)"/>']].map(([t, y, icon], i) => {
          const w = t.length * 22 * .72 + t.length;
          return `<g class="a" style="--d:${(.4 + i * .25).toFixed(2)}s"><g transform="translate(70 ${y - 8})">${icon}</g>${T(100, y, 22, t, { f: 'var(--ink)', w: 800, ls: 1, a: 'start' })}</g>
            <line class="strike" style="animation-delay:${(2.2 + i * .3).toFixed(1)}s" x1="96" y1="${y - 8}" x2="${(104 + w).toFixed(0)}" y2="${y - 8}" stroke="var(--red)" stroke-width="4" stroke-linecap="round"/>`;
        }).join('')}
        <g class="a" style="--d:.3s"><g transform="translate(180 478)">${fig(2.6, NW_R)}</g></g>`,
    },
    // 6 — London Below: a cross-section from the street down past the Tube, forgotten stations and old vaults
    {
      dur: 4.6, dark: true, caps: [{ at: 0, text: 'He follows her *down*' }, { at: 2.2, text: 'into the London that *fell through the cracks.*' }],
      svg: `
        <defs><linearGradient id="nw-arch6" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${NW_A}" stop-opacity="0"/><stop offset="1" stop-color="${NW_A}" stop-opacity=".5"/></linearGradient></defs>
        ${T(180, 112, 11, 'LONDON ABOVE', { f: '#9aa4ad', w: 800, ls: 4, c: 'a', st: '--d:.1s' })}
        <g class="a" style="--d:.2s">
          <g fill="#2a3038">${[[24, 150, 28, 46], [60, 138, 22, 58], [206, 144, 30, 52], [252, 128, 18, 68], [292, 150, 40, 46]].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`).join('')}</g>
          <g fill="#3a414b">${[[40, 166, 40, 30], [96, 158, 34, 38], [232, 162, 36, 34], [300, 170, 36, 26]].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`).join('')}
            <rect x="140" y="162" width="44" height="34"/><path d="M140 162 A22 20 0 0 1 184 162 Z"/><rect x="160" y="134" width="4" height="10"/></g>
          <rect x="0" y="196" width="360" height="4" fill="#59606c"/>
        </g>
        <rect class="a" style="--d:.2s" x="0" y="200" width="360" height="270" fill="#11151d"/>
        <g class="a" style="--d:.6s">
          ${T(24, 228, 9, 'THE TUBE', { f: '#9aa4ad', w: 800, ls: 2, a: 'start' })}
          <path d="M-10 236 H370 M-10 280 H370" stroke="#59606c" stroke-width="2"/><rect x="-10" y="237" width="380" height="42" fill="#1c212b"/>
          <rect x="70" y="243" width="150" height="30" rx="8" fill="#8a8f99"/>${[82, 108, 134, 160, 186].map((x) => `<rect x="${x}" y="249" width="18" height="10" rx="2" fill="#2a303b"/>`).join('')}
        </g>
        <g class="a" style="--d:1.0s">
          ${T(24, 300, 9, 'FORGOTTEN STATIONS', { f: '#9aa4ad', w: 800, ls: 2, a: 'start' })}
          <path d="M-10 360 V318 Q180 286 370 318 V360 Z" fill="#1b1a22" stroke="#59606c" stroke-width="2"/>
          <rect x="-10" y="352" width="380" height="10" fill="#4a505a"/>
          <g transform="translate(166 352)">${fig(1.2, NW_R)}</g><g transform="translate(190 352)">${fig(1.2, NW_D)}</g>
        </g>
        <g class="a" style="--d:1.4s">
          ${T(24, 396, 9, 'SEWERS &amp; VAULTS', { f: '#9aa4ad', w: 800, ls: 2, a: 'start' })}
          <rect x="-10" y="404" width="380" height="48" fill="#2a1d1a"/>${[-12, 84, 180, 276, 372].map((cx) => nwArch(cx, 452, 30, 24, '#18141a')).join('')}<rect x="-10" y="452" width="380" height="8" fill="#24303a"/>
        </g>
        <g class="a" style="--d:2.2s">
          <path d="M-10 352 V318 Q180 286 370 318 V352 Z" fill="url(#nw-arch6)"/>${nwCandle(70, 352)}${nwCandle(290, 352)}
          ${[-12, 84, 180, 276, 372].map((cx) => `${nwArch(cx, 452, 30, 24, 'url(#nw-arch6)')}${nwCandle(cx, 452)}`).join('')}
        </g>
        ${pill(180, 500, 0, 0, NW_A, 'LONDON BELOW', { d: 2.6, pop: 1, tf: NW_T })}`,
    },
    // 7 — signature: a simplified Tube map; the book's route (amber) runs through stations whose names are literally true down here
    {
      dur: 4.6, caps: [{ at: 0, text: 'Down here, the *names on the Tube map*' }, { at: 2.2, text: 'are *literally true.*' }],
      svg: `
        ${T(180, 112, 12, 'DOWN HERE, THE TUBE MAP', { f: 'var(--ink-soft)', w: 700, ls: 3, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 32, 'COMES TRUE', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.3s">
          <path d="M20 426 C90 398 150 450 214 418 S300 398 340 416" fill="none" stroke="#a9c0cf" stroke-width="9" stroke-linecap="round"/>
          ${T(334, 444, 8, 'THAMES', { f: '#6b8581', w: 800, ls: 2, a: 'end' })}
          <g fill="none" stroke="#c4bdb0" stroke-width="6" stroke-linecap="round"><rect x="130" y="244" width="176" height="132" rx="40"/><path d="M20 340 H340 M20 220 H340 M40 206 V350 M250 186 V440"/></g>
          ${[[96, 220], [190, 220], [250, 220], [306, 220], [200, 340], [250, 340], [306, 300], [250, 400], [130, 290], [306, 340]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#fff" stroke="#9a948a" stroke-width="1.6"/>`).join('')}
        </g>
        <path class="draw" pathLength="100" style="--len:100;--d:.9s;--t:1.3s" d="M40 220 V340 H130" fill="none" stroke="${NW_A}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
        <g class="a" style="--d:.6s">
          ${[[40, 220], [40, 340], [130, 340]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#fff" stroke="var(--ink)" stroke-width="3"/>`).join('')}
          ${T(54, 210, 11, 'SHEPHERD’S BUSH', { f: 'var(--ink)', w: 800, ls: 1, a: 'start' })}
          ${T(24, 368, 11, 'HAMMERSMITH', { f: 'var(--ink)', w: 800, ls: 1, a: 'start' })}
          ${T(142, 330, 11, 'EARL’S COURT', { f: 'var(--ink)', w: 800, ls: 1, a: 'start' })}
        </g>
        ${[[66, 'A REAL SHEPHERD', `<path d="M14 -26 V12" stroke="${NW_W}" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M14 -26 Q14 -34 7 -34 Q1 -34 1 -28" stroke="${NW_W}" stroke-width="3" fill="none" stroke-linecap="round"/><g transform="translate(-10 4)"><path d="M-6 3 V11 M6 3 V11" stroke="#3a404c" stroke-width="2.2"/><path d="M-13 -2 Q-15 -10 -7 -11 Q-4 -17 3 -13 Q10 -15 11 -7 Q16 -2 10 3 H-8 Q-15 4 -13 -2 Z" fill="#efe9dc" stroke="var(--ink)" stroke-width="1.3"/><ellipse cx="13" cy="-8" rx="4.4" ry="3.2" fill="#3a404c"/></g>`],
          [180, 'A REAL SMITH', `<g transform="translate(0 8) scale(.85)"><path d="M-24 -4 H16 L32 -1 L16 3 H8 V9 H14 L18 16 H-22 L-18 9 H-12 V3 H-24 Z" fill="#59606c" stroke="var(--ink)" stroke-width="1.4" stroke-linejoin="round"/><path d="M4 -10 L-12 -28" stroke="${NW_W}" stroke-width="3.4" stroke-linecap="round"/><rect x="-11" y="-5" width="22" height="10" rx="1.5" transform="translate(-14 -30) rotate(-42)" fill="#3a404c" stroke="var(--ink)" stroke-width="1.2"/></g>`],
          [294, 'A REAL EARL', `<g transform="scale(.85)"><path d="M-22 8 V-12 L-11 0 L0 -16 L11 0 L22 -12 V8 Z" fill="${NW_A}" stroke="var(--ink)" stroke-width="1.6" stroke-linejoin="round"/><rect x="-22" y="8" width="44" height="7" fill="${NW_A}" stroke="var(--ink)" stroke-width="1.6"/></g>`]].map(([x, lab, icon], i) => `
          <g class="a pop box" style="--d:${(1.2 + i * .5).toFixed(1)}s"><g transform="translate(${x} 482)">${icon}</g></g>
          ${T(x, 516, 9, lab, { f: 'var(--ink-soft)', w: 800, ls: 1.5, c: 'a', st: `--d:${(1.3 + i * .5).toFixed(1)}s` })}`).join('')}`,
    },
    // 8 — Earl's Court: an actual royal court inside one Tube carriage; the train pulls in and stops
    {
      dur: 4.2, caps: [{ at: 0, text: 'Earl’s Court is *an actual court,*' }, { at: 2.2, text: 'held inside a *Tube carriage.*' }],
      svg: `
        ${T(180, 112, 12, 'EARL’S COURT', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 30, 'A ROYAL COURT', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <path class="a" style="--d:.1s" d="M0 430 H360" stroke="#59606c" stroke-width="3"/>
        <g class="squad" style="--tx:-420px;--ty:0px;animation-duration:1.9s;animation-delay:.2s"><g transform="translate(420 0)">
          ${[[-110, 14], [308, 316]].map(([x0, dx]) => `
            <rect x="${x0}" y="236" width="162" height="174" rx="20" fill="#c9ccd2" stroke="#10171a" stroke-width="2"/>
            <rect x="${x0}" y="372" width="162" height="5" fill="#9aa0a8"/>
            <rect x="${dx}" y="250" width="30" height="122" rx="3" fill="#b8473a"/><rect x="${dx + 5}" y="262" width="20" height="30" rx="3" fill="#2a303b"/>
            <rect x="${x0 + 10}" y="410" width="142" height="10" fill="#2a2f38"/>`).join('')}
          <circle cx="20" cy="420" r="9" fill="#2a2f38"/><circle cx="340" cy="420" r="9" fill="#2a2f38"/>
          <rect x="50" y="384" width="12" height="7" fill="#2a2f38"/><rect x="298" y="384" width="12" height="7" fill="#2a2f38"/>
          <rect x="60" y="236" width="240" height="174" rx="20" fill="#c9ccd2" stroke="#10171a" stroke-width="2"/>
          <rect x="74" y="252" width="212" height="126" rx="6" fill="#f0e6cc"/>
          ${[96, 124, 152, 208, 236, 264].map((x) => `<path d="M${x} 252 V262" stroke="var(--ink-soft)" stroke-width="1.4"/><circle cx="${x}" cy="266" r="4" fill="none" stroke="var(--ink-soft)" stroke-width="1.4"/>`).join('')}
          ${[110, 250].map((x) => `<path d="M${x - 11} 274 H${x + 11} V308 L${x} 300 L${x - 11} 308 Z" fill="${NW_B}"/><rect x="${x - 11}" y="281" width="22" height="4" fill="${NW_A}"/>`).join('')}
          <rect x="160" y="290" width="40" height="80" rx="4" fill="#8a3a32"/><rect x="154" y="340" width="52" height="12" rx="2" fill="#6e2e28"/>
          <g transform="translate(180 372)">${fig(2.1, '#3b3550')}</g>
          ${[96, 128, 232, 264].map((x) => `<g transform="translate(${x} 372)">${fig(1.6, 'var(--ink-soft)')}</g>`).join('')}
          <rect x="74" y="372" width="212" height="6" fill="#b5a98e"/>
          <rect x="70" y="410" width="220" height="10" fill="#2a2f38"/><circle cx="104" cy="420" r="9" fill="#2a2f38"/><circle cx="256" cy="420" r="9" fill="#2a2f38"/>
          <g class="a pop box" style="--d:2.2s"><path d="M171 316 V306 L175.5 311 L180 303 L184.5 311 L189 306 V316 Z" fill="${NW_A}" stroke="var(--ink)" stroke-width="1.2" stroke-linejoin="round"/></g>
        </g></g>
        ${pill(180, 474, 0, 0, NW_B, 'THE EARL HOLDS COURT', { d: 2.5, pop: 1, sm: 1 })}`,
    },
    // 9 — the Floating Market: stalls and lanterns; on the map its pin hops to a new spot each time
    {
      dur: 4.4, dark: true, caps: [{ at: 0, text: 'The *Floating Market*' }, { at: 2.2, text: 'is never in the *same place twice.*' }],
      svg: `
        ${T(180, 112, 12, 'LONDON BELOW', { f: '#9aa4ad', w: 700, ls: 5, c: 'a', st: '--d:.1s' })}
        ${T(180, 146, 21, 'THE FLOATING MARKET', { f: '#fff', w: 800, ls: 1.5, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.3s">
          <rect x="40" y="172" width="280" height="124" rx="8" fill="${NW_T}" stroke="#3a414b" stroke-width="1.5"/>
          <path d="M40 206 H320 M40 262 H320 M110 172 V296 M226 172 V296" stroke="#2a3140" stroke-width="1"/>
          <path d="M41 252 C90 222 130 272 180 242 S270 212 319 238" fill="none" stroke="#3f6f8c" stroke-width="6"/>
          ${T(312, 288, 8, 'THE THAMES', { f: '#6b8581', w: 800, ls: 1.5, a: 'end' })}
        </g>
        ${[[96, 222], [176, 280], [236, 206]].map(([x, y], i) => {
          const pin = `<g transform="translate(${x} ${y})"><path d="M0 0 C-7 -9 -10 -13 -10 -18 A10 10 0 0 1 10 -18 C10 -13 7 -9 0 0 Z" fill="${NW_A}"/><circle cy="-18" r="3.4" fill="${NW_T}"/></g>`;
          return i < 2 ? `<g class="a pop box" style="--d:${(.6 + i * 1).toFixed(1)}s"><g class="fadeTo" style="animation-delay:${(1.4 + i * 1).toFixed(1)}s;animation-duration:.3s">${pin}</g></g>` : `<g class="a pop box" style="--d:2.5s">${pin}</g>${T(x + 15, y - 16, 9, 'TONIGHT', { f: NW_A, w: 800, ls: 2, a: 'start', c: 'a', st: '--d:2.7s' })}`;
        }).join('')}
        <g class="a" style="--d:.5s">
          <path d="M20 452 H340" stroke="#3a414b" stroke-width="2"/>
          ${[66, 142, 218, 294].map((x, k) => `
            <path d="M${x - 28} 352 V400 M${x + 28} 352 V400" stroke="#59606c" stroke-width="2"/>
            ${[0, 1, 2, 3].map((j) => `<rect x="${x - 32 + j * 16}" y="338" width="16" height="16" fill="${j % 2 ? '#efe6d2' : NW_B}"/>`).join('')}
            <path d="M${x} 354 V366" stroke="#59606c" stroke-width="1.2"/>
            <path d="M${x - 4} 376 H${x + 4} L${x + 18} 400 H${x - 18} Z" fill="${NW_AL}" opacity=".16"/><rect x="${x - 4}" y="366" width="8" height="10" rx="2" fill="${NW_A}"/>
            <rect x="${x - 30}" y="400" width="60" height="52" fill="#3a2f2a"/>
            ${[[-18, '#6b8581'], [-4, NW_A], [10, '#c9cdd6']].map(([dx, c], m) => (k + m) % 2 ? `<circle cx="${x + dx + 4}" cy="394" r="5" fill="${c}"/>` : `<rect x="${x + dx}" y="390" width="9" height="10" fill="${c}"/>`).join('')}`).join('')}
        </g>
        <g class="a" style="--d:.8s"><g transform="translate(118 470)">${fig(1.7, '#c9cdd6')}</g><g transform="translate(240 470)">${fig(1.7, '#c9cdd6')}</g></g>`,
    },
    // 10 — the company: the Marquis de Carabas, Hunter the bodyguard, Door, and Richard
    {
      dur: 4.4, caps: [{ at: 0, text: 'A *marquis* who trades in favours,' }, { at: 2.2, text: 'a *bodyguard,* Door, and Richard.' }],
      svg: `
        ${T(180, 112, 12, 'ALONG THE WAY', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 26, 'UNLIKELY ALLIES', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <path class="a" style="--d:.3s" d="M36 412 H324" stroke="var(--ink-soft)" stroke-width="1.2"/>
        <g class="a" style="--d:.4s"><g transform="translate(72 412)">${fig(3.2, '#3b3550')}</g></g>
        <g class="a" style="--d:.7s"><path d="M166 412 V290" stroke="#5a4a2a" stroke-width="2.6" stroke-linecap="round"/><path d="M166 274 L171 292 H161 Z" fill="#59606c"/><g transform="translate(144 412)">${fig(3.2, '#7a6a3a')}</g></g>
        <g class="a" style="--d:1.0s"><g transform="translate(216 412)">${fig(3.2, NW_D)}</g></g>
        <g class="a" style="--d:1.3s"><g transform="translate(288 412)">${fig(3.2, NW_R)}</g></g>
        ${pill(72, 446, 0, 0, '#3b3550', 'THE MARQUIS', { d: .6, pop: 1, sm: 1 })}
        ${pill(144, 480, 0, 0, '#7a6a3a', 'HUNTER', { d: 2.2, pop: 1, sm: 1 })}
        ${pill(216, 446, 0, 0, NW_D, 'DOOR', { d: 2.5, pop: 1, sm: 1 })}
        ${pill(288, 480, 0, 0, NW_R, 'RICHARD', { d: 2.8, pop: 1, sm: 1 })}`,
    },
    // 11 — Door's gift: she can open anything; and the open question, who had her family killed?
    {
      dur: 4.4, dark: true, caps: [{ at: 0, text: 'Door can *open anything.*' }, { at: 2.2, text: 'But *who* had her family killed?' }],
      svg: `
        ${T(180, 112, 12, 'DOOR’S GIFT', { f: '#9aa4ad', w: 700, ls: 5, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 28, 'OPENS ANYTHING', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.2s">${nwBricks(0, 186, 360, 440, '#3a2622', '#271916')}<rect x="0" y="440" width="360" height="24" fill="#2e333b"/></g>
        <g class="a" style="--d:.4s"><g transform="translate(118 440)">${fig(2.4, NW_D)}</g></g>
        <path class="draw" pathLength="100" style="--len:100;--d:.8s;--t:1s" transform="translate(214 440) scale(1.3)" d="M-20 0 V-56 A20 20 0 0 1 20 -56 V0" fill="none" stroke="${NW_AL}" stroke-width="2"/>
        <g class="a" style="--d:1.8s">${nwDoor(214, 440, 1.3, true)}</g>
        ${pill(180, 500, 0, 0, NW_B, 'WHO SENT THE KILLERS?', { d: 2.6, pop: 1, sm: 1 })}`,
    },
    // 12 — wrap-up and closing question (Serkan's, version A)
    {
      dur: 4.8, cap: 'A novel about *the people a city forgets.*',
      svg: `
        ${T(180, 124, 11, 'WRITTEN ALONGSIDE THE BBC SERIES', { f: 'var(--accent)', ls: 2, w: 700, c: 'a' })}
        ${T(180, 172, 34, 'NEVERWHERE', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        ${T(180, 200, 12, 'NEIL GAIMAN · 1996', { f: 'var(--ink-soft)', ls: 3, c: 'a', st: '--d:.45s' })}
        ${T(180, 284, 20, 'IF YOU COULD HAVE', { f: 'var(--ink)', w: 800, ls: 1.5, c: 'a', st: '--d:1.1s' })}
        ${T(180, 314, 20, 'YOUR OLD LIFE BACK,', { f: 'var(--ink)', w: 800, ls: 1.5, c: 'a', st: '--d:1.4s' })}
        ${T(180, 360, 20, 'WOULD YOU STILL', { f: 'var(--ink)', w: 800, ls: 1.5, c: 'a', st: '--d:2.0s' })}
        <g class="a pop box" style="--d:2.5s">${T(180, 400, 25, 'BELONG THERE?', { f: 'var(--red)', w: 800, ls: 1.5 })}</g>`,
    },
  ];

  /* ---------- The End of Eternity (Isaac Asimov, 1955) ---------- */
  const EE = '#8f7be8', EEL = '#c3b6ff', EED = '#5a46b8', EE_NOYS = '#e0896b', EE_COOP = '#b5893c';
  // the hero object: a kettle, a perfectly round time capsule; centre at (x, y), r = 22 at s = 1. No window (it would read as an eye).
  const eeKettle = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><defs><linearGradient id="ee-kbody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a9ea0"/><stop offset=".45" stop-color="#4f6663"/><stop offset="1" stop-color="#1c2624"/></linearGradient></defs>
    <circle r="22" fill="url(#ee-kbody)" stroke="#10171a" stroke-width="2"/>
    <ellipse cx="-8" cy="-10" rx="8" ry="4.5" fill="#fff" opacity=".22" transform="rotate(-30 -8 -10)"/>
    <path d="M-22 0 A22 6.5 0 0 0 22 0" fill="none" stroke="${EEL}" stroke-width="2.4"/>
    <path d="M-22 0 A22 6.5 0 0 1 22 0" fill="none" stroke="#10171a" stroke-width="1" opacity=".6"/></g>`;
  // the vertical shaft the kettle rides in, x centre, from y0 (top) to y1 (bottom)
  const eeShaft = (x, y0, y1, dark) => {
    const line = dark ? '#59606c' : 'var(--ink-soft)', fill = dark ? '#1b2029' : '#ddd7cb';
    let rings = '';
    for (let y = y0 + 18; y < y1; y += 34) rings += `<path d="M${x - 30} ${y} Q${x} ${y + 7} ${x + 30} ${y}" fill="none" stroke="${line}" stroke-width=".9" opacity=".7"/>`;
    return `<rect x="${x - 30}" y="${y0}" width="60" height="${y1 - y0}" fill="${fill}"/>${rings}<path d="M${x - 30} ${y0} V${y1} M${x + 30} ${y0} V${y1}" stroke="${line}" stroke-width="1.8"/><path d="M${x} ${y0} V${y1}" stroke="${EE}" stroke-width="1" stroke-dasharray="2 6" opacity=".7"/>`;
  };
  // a big number that pops in and (optionally) fades out again
  const eeNum = (x, y, size, txt, col, t0, t1) => `<g class="a pop box" style="--d:${t0}s">${t1 ? `<g class="fadeTo" style="animation-delay:${t1}s;animation-duration:.25s">` : '<g>'}${T(x, y, size, txt, { f: col, w: 800, ls: 3 })}</g></g>`;
  // a little skyline (one Reality's world), base at y
  const eeCity = (x, y, col, k = 0) => {
    const H = k ? [[0, 26, 12], [14, 40, 10], [26, 18, 14], [42, 32, 9]] : [[0, 18, 14], [16, 30, 9], [27, 44, 11], [40, 22, 13]];
    return H.map(([dx, h, w]) => `<rect x="${x + dx - 27}" y="${y - h}" width="${w}" height="${h}" fill="${col}"/>`).join('') + (k ? `<path d="M${x - 13} ${y - 40} L${x - 8} ${y - 50} L${x - 3} ${y - 40}Z" fill="${col}"/>` : `<circle cx="${x + 5}" cy="${y - 44}" r="5.5" fill="${col}"/>`);
  };

  const ETERNITY = [
    // 0 — hook: somewhere outside time, men decide which future you get
    {
      dur: 4.4, dark: true, caps: [{ at: 0, text: 'Somewhere *outside time,*' }, { at: 2.2, text: 'men decide *which future* you get.' }],
      svg: `
        ${T(180, 104, 12, 'SOMEWHERE', { f: '#9aa4ad', w: 700, ls: 6, c: 'a', st: '--d:.1s' })}
        <g class="a pop box" style="--d:.3s">${T(180, 142, 30, 'OUTSIDE TIME', { f: '#fff', w: 800, ls: 2 })}</g>
        <g class="a" style="--d:.4s">${eeShaft(180, 232, 470, true)}</g>
        <g class="a" style="--d:.8s">
          ${[[96, 192], [180, 184], [264, 192]].map(([x, y]) => `<path d="M180 232 Q${(180 + x) / 2} ${y + 24} ${x} ${y}" fill="none" stroke="#59606c" stroke-width="1.6" stroke-dasharray="3 5"/><circle cx="${x}" cy="${y}" r="4" fill="#59606c"/>`).join('')}
        </g>
        <g class="a" style="--d:2.6s"><path d="M180 232 Q222 216 264 192" fill="none" stroke="${EEL}" stroke-width="2.6" stroke-linecap="round"/><circle cx="264" cy="192" r="6" fill="${EEL}"/><g transform="translate(264 192)"><circle class="halo" r="7" fill="none" stroke="${EEL}" stroke-width="1.6" style="animation-delay:2.6s"/></g></g>
        <g class="squad" style="--tx:0px;--ty:-150px;animation-delay:.4s;animation-duration:2.6s">${eeKettle(180, 440)}</g>
        ${T(180, 500, 14, 'MEN DECIDE', { f: '#9aa4ad', w: 800, ls: 4, c: 'a', st: '--d:2.3s' })}
        <g class="a pop box" style="--d:2.6s">${T(180, 532, 26, 'WHICH FUTURE', { f: EEL, w: 800, ls: 2 })}</g>`,
    },
    // 1 — cover
    {
      dur: 2.2, cap: 'Isaac Asimov’s *The End of Eternity.*',
      svg: `
        <g class="a pop box" style="--d:.2s">
          <rect x="82" y="150" width="196" height="226" rx="7" fill="#fff" stroke="var(--border)" stroke-width="1.5"/>
          <rect x="93" y="161" width="174" height="204" rx="3" fill="#161a22"/>
          ${T(180, 192, 11, 'THE END OF', { f: '#c9cdd6', w: 800, ls: 4 })}
          ${T(180, 220, 24, 'ETERNITY', { f: '#fff', w: 800, ls: 3 })}
          ${eeShaft(180, 236, 338, true)}
          ${eeKettle(180, 292, .9)}
          ${T(180, 356, 8, 'ISAAC ASIMOV', { f: EEL, ls: 3, w: 700 })}
        </g>`,
    },
    // 2 — Eternity: a corridor outside time, with a door into every century
    {
      dur: 4.6, caps: [{ at: 0, text: 'Outside time stands *Eternity,*' }, { at: 2.2, text: 'a corridor with a door into *every century.*' }],
      svg: `
        ${T(180, 112, 12, 'OUTSIDE TIME', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 36, 'ETERNITY', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        <g class="bld" style="--d:.4s"><rect x="104" y="196" width="10" height="284" rx="5" fill="var(--ink)"/></g>
        ${T(109, 504, 10, 'TIME', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.6s' })}
        <g class="a" style="--d:.9s"><path d="M109 186 V176 M103 182 L109 174 L115 182" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>${T(122, 182, 9, 'UPWHEN', { f: 'var(--ink-soft)', w: 800, ls: 2, a: 'start' })}</g>
        ${[[452, '27TH'], [392, '100TH'], [332, '482ND'], [272, '2456TH'], [212, '…']].map(([y, t], i) => `<g class="a" style="--d:${(.7 + i * .15).toFixed(2)}s"><path d="M98 ${y} H120" stroke="var(--ink)" stroke-width="1.6"/>${T(90, y + 4, 10, t, { f: 'var(--ink-soft)', w: 800, ls: 1, a: 'end' })}</g>`).join('')}
        <g class="bld" style="--d:1.0s"><rect x="224" y="196" width="64" height="284" rx="10" fill="${EE}" opacity=".18"/><rect x="224" y="196" width="64" height="284" rx="10" fill="none" stroke="${EED}" stroke-width="2"/></g>
        ${T(256, 504, 10, 'ETERNITY', { f: EED, w: 800, ls: 3, c: 'a', st: '--d:1.2s' })}
        ${[452, 392, 332, 272, 212].map((y, i) => `<g class="grow" style="--d:${(2.2 + i * .15).toFixed(2)}s;--t:.5s"><path d="M120 ${y} H224" stroke="${EE}" stroke-width="2" stroke-dasharray="4 4"/></g><g class="a pop box" style="--d:${(2.5 + i * .15).toFixed(2)}s"><rect x="218" y="${y - 9}" width="12" height="18" rx="2" fill="${EED}"/></g>`).join('')}`,
    },
    // 3 — the kettle: Eternals ride kettles upwhen and downwhen
    {
      dur: 4.4, dark: true, caps: [{ at: 0, text: 'Eternals ride *kettles*' }, { at: 2.2, text: '*upwhen* and *downwhen,* century to century.' }],
      svg: `
        ${T(180, 112, 12, 'THEY TRAVEL BY', { f: '#9aa4ad', w: 700, ls: 5, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 32, 'KETTLE', { f: '#fff', w: 800, ls: 4, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.3s">${eeShaft(110, 196, 500, true)}</g>
        <g class="a" style="--d:.6s"><path d="M160 206 V236 M152 216 L160 204 L168 216" fill="none" stroke="${EEL}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>${T(172, 216, 10, 'UPWHEN', { f: EEL, w: 800, ls: 2, a: 'start' })}</g>
        <g class="a" style="--d:.6s"><path d="M160 490 V460 M152 480 L160 492 L168 480" fill="none" stroke="#9aa4ad" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>${T(172, 486, 10, 'DOWNWHEN', { f: '#9aa4ad', w: 800, ls: 2, a: 'start' })}</g>
        <g class="squad" style="--tx:0px;--ty:-190px;animation-delay:.5s;animation-duration:2.8s">${eeKettle(110, 460, 1.15)}</g>
        ${T(262, 300, 11, 'CENTURY', { f: '#9aa4ad', w: 800, ls: 4, c: 'a', st: '--d:.4s' })}
        ${eeNum(262, 360, 50, '27', '#c9cdd6', .5, 1.2)}
        ${eeNum(262, 360, 50, '575', '#c9cdd6', 1.3, 2.0)}
        ${eeNum(262, 360, 46, '2456', EEL, 2.1)}`,
    },
    // 4 — the floor of time: Eternity reaches back only to the 27th century; before it, the Primitive
    {
      dur: 4.4, caps: [{ at: 0, text: 'Eternity reaches back only to the *27th century.*' }, { at: 2.2, text: 'Before it lies the *Primitive,* out of reach.' }],
      svg: `
        ${T(180, 112, 12, 'NO FURTHER BACK THAN THE', { f: 'var(--ink-soft)', w: 700, ls: 3, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 32, '27TH CENTURY', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.3s">${eeShaft(180, 190, 352, false)}</g>
        <g class="squad" style="--tx:0px;--ty:110px;animation-delay:.5s;animation-duration:1.4s;animation-timing-function:ease-out">${eeKettle(180, 218)}</g>
        <g class="grow" style="--d:.9s;--t:.6s"><rect x="70" y="352" width="220" height="10" fill="var(--ink)"/></g>
        <g class="a" style="--d:1.2s">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) => `<path d="M${74 + k * 20} 362 l8 -10" stroke="var(--stage-bg)" stroke-width="3"/>`).join('')}</g>
        <g class="a" style="--d:2.2s">
          <path d="M180 370 V500" stroke="var(--ink-soft)" stroke-width="10" stroke-dasharray="2 12" opacity=".45"/>
          ${T(180, 422, 22, 'PRIMITIVE', { f: 'var(--ink-soft)', w: 800, ls: 4 })}
          ${T(180, 444, 10, 'ALL OF HISTORY BEFORE', { f: 'var(--ink-soft)', w: 700, ls: 2 })}
        </g>
        ${pill(180, 486, 0, 0, 'var(--ink)', 'OUT OF REACH', { d: 2.7, pop: 1 })}`,
    },
    // 5 — their task: tune history for human happiness, smoothing out disasters before they happen
    {
      dur: 4.6, caps: [{ at: 0, text: 'Their task: tune history for *human happiness,*' }, { at: 2.2, text: 'smoothing out *disasters* before they happen.' }],
      svg: `
        ${T(180, 112, 12, 'THEIR TASK', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 30, 'TUNE HISTORY', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.3s">
          <path d="M40 200 V430 H330" fill="none" stroke="var(--ink)" stroke-width="1.6"/>
          <path d="M40 300 H330" stroke="var(--ink-soft)" stroke-width=".9" stroke-dasharray="2 4"/>
          ${T(48, 214, 9, 'HAPPINESS', { f: 'var(--ink-soft)', w: 800, ls: 2, a: 'start' })}
          ${T(326, 448, 9, 'CENTURIES →', { f: 'var(--ink-soft)', w: 800, ls: 2, a: 'end' })}
        </g>
        <path class="draw" pathLength="100" style="--len:100;--d:.5s;--t:1.2s" d="M40 290 C90 280 120 290 150 290" fill="none" stroke="var(--ink)" stroke-width="2.4" stroke-linecap="round"/>
        <path class="draw" pathLength="100" style="--len:100;--d:.5s;--t:1.2s" d="M230 290 C260 290 290 280 330 272" fill="none" stroke="var(--ink)" stroke-width="2.4" stroke-linecap="round"/>
        <path class="a" style="--d:2.4s" d="M150 290 C172 290 174 392 190 392 C206 392 208 290 230 290" fill="none" stroke="var(--red)" stroke-width="1.4" stroke-dasharray="2 5" opacity=".45"/>
        <g class="a" style="--d:.9s"><g class="fadeTo" style="animation-delay:2.3s;animation-duration:.6s"><path d="M150 290 C172 290 174 392 190 392 C206 392 208 290 230 290" fill="none" stroke="var(--red)" stroke-width="2.4" stroke-linecap="round"/></g></g>
        ${T(190, 416, 11, 'DISASTER', { f: 'var(--red)', w: 800, ls: 2, c: 'a', st: '--d:1.1s' })}
        <line class="strike" style="animation-delay:2.4s" x1="150" y1="412" x2="230" y2="412" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/>
        <path class="draw" pathLength="100" style="--len:100;--d:2.4s;--t:.8s" d="M150 290 C175 290 205 290 230 290" fill="none" stroke="${EE}" stroke-width="3.2" stroke-linecap="round"/>
        ${pill(190, 252, 0, 0, EED, 'SMOOTHED OUT', { d: 3.1, pop: 1, sm: 1 })}`,
    },
    // 6 — Andrew Harlan, Technician: he moves one small thing, the Minimum Necessary Change
    {
      dur: 4.6, dark: true, caps: [{ at: 0, text: '*Andrew Harlan* is a Technician.' }, { at: 2.2, text: 'He makes the *Minimum Necessary Change.*' }],
      svg: `
        ${T(180, 112, 12, 'TECHNICIAN', { f: '#9aa4ad', w: 700, ls: 6, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 28, 'ANDREW HARLAN', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.3s">
          <path d="M20 450 H340" stroke="#3a414b" stroke-width="2"/>
          <rect x="176" y="314" width="112" height="7" rx="2" fill="#59606c"/><path d="M186 321 L196 336 M278 321 L268 336" stroke="#59606c" stroke-width="2.4"/>
          <rect x="176" y="394" width="150" height="7" rx="2" fill="#59606c"/><path d="M186 401 L196 416 M316 401 L306 416" stroke="#59606c" stroke-width="2.4"/>
          ${[[190, 314, 16, 24], [210, 314, 12, 32], [230, 314, 18, 20], [262, 314, 14, 28], [192, 394, 14, 26], [212, 394, 18, 20], [234, 394, 12, 30]].map(([x, y, w, h]) => `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="2" fill="#2f3541" stroke="#4a515d" stroke-width="1"/>`).join('')}
        </g>
        <g class="a" style="--d:.4s"><g transform="translate(96 450)">${fig(3.2, EE)}</g></g>
        <path class="a" style="--d:.9s" d="M290 394 C340 394 336 314 282 314" fill="none" stroke="${EEL}" stroke-width="1.6" stroke-dasharray="1 6" stroke-linecap="round" opacity=".7"/>
        <g class="sunpath" style="offset-path:path('M290 394 C340 394 336 314 282 314');--d:1s;--t:1.4s;animation-timing-function:ease-in-out"><g class="a" style="--d:.5s"><rect x="-8" y="-20" width="16" height="20" rx="2.5" fill="${EEL}" stroke="#10171a" stroke-width="1.4"/><rect x="-9.5" y="-23" width="19" height="4" rx="1.5" fill="${EE}"/></g></g>
        <g class="a" style="--d:2.6s"><g transform="translate(282 296)"><circle class="halo" r="14" fill="none" stroke="${EEL}" stroke-width="1.6" style="animation-delay:2.6s"/></g></g>
        ${pill(180, 492, 0, 0, EED, 'MINIMUM NECESSARY CHANGE', { d: 2.5, pop: 1, sm: 1 })}`,
    },
    // 7 — signature: one small act ripples up the centuries and a whole Reality is replaced
    {
      dur: 5.2, caps: [{ at: 0, text: 'One small act ripples *up the centuries,*' }, { at: 2.4, text: 'and a whole *Reality* is replaced.' }],
      svg: `
        ${T(180, 112, 12, 'ONE SMALL ACT', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 28, 'A NEW REALITY', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:2.6s' })}
        <path class="a" style="--d:.2s" d="M120 500 V440" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/>
        <path class="a" style="--d:.2s" d="M120 440 V262" stroke="var(--ink)" stroke-width="3" stroke-dasharray="3 6" stroke-linecap="round" opacity=".35"/>
        <g class="a" style="--d:.2s"><g class="fadeTo" style="animation-delay:1.6s;animation-duration:1.2s">
          <path d="M120 440 V262" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/>
          ${eeCity(120, 254, 'var(--ink)')}
        </g></g>
        <g class="a" style="--d:2.4s" opacity=".45">${eeCity(120, 254, 'var(--ink-soft)')}</g>
        ${T(120, 196, 9, 'OLD REALITY', { f: 'var(--ink-soft)', w: 800, ls: 2, c: 'a', st: '--d:2.4s' })}
        <g class="a" style="--d:.3s"><path d="M56 480 V440 M50 450 L56 438 L62 450" fill="none" stroke="var(--ink-soft)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>${T(56, 498, 9, 'UPWHEN', { f: 'var(--ink-soft)', w: 800, ls: 2 })}</g>
        <g class="a pop box" style="--d:.6s"><circle cx="120" cy="440" r="7" fill="${EE}" stroke="#10171a" stroke-width="1.4"/></g>
        <g class="a" style="--d:.8s"><g transform="translate(120 440)"><circle class="halo" r="12" fill="none" stroke="${EE}" stroke-width="1.8" style="animation-delay:.8s"/></g></g>
        ${T(134, 462, 9, 'THE CHANGE', { f: EED, w: 800, ls: 2, a: 'start', c: 'a', st: '--d:.8s' })}
        <path class="draw" pathLength="100" style="--len:100;--d:1.2s;--t:1.6s" d="M120 440 C120 390 240 390 240 330 V262" fill="none" stroke="${EE}" stroke-width="3.4" stroke-linecap="round"/>
        <g class="bld" style="--d:2.8s">${eeCity(240, 254, EED, 1)}</g>
        <g class="a pop box" style="--d:3.1s">${T(240, 196, 11, 'NEW REALITY', { f: EED, w: 800, ls: 2 })}</g>`,
    },
    // 8 — the Primitive lessons: Harlan loves the Primitive past and is ordered to teach it to a recruit, Cooper
    {
      dur: 4.4, caps: [{ at: 0, text: 'Harlan loves the *Primitive* past.' }, { at: 2.2, text: 'He is ordered to teach it to a recruit, *Cooper.*' }],
      svg: `
        ${T(180, 112, 12, 'HARLAN’S PASSION', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 28, 'THE PRIMITIVE', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <g transform="translate(0 -50)">
        <path class="a" style="--d:.3s" d="M30 446 H330" stroke="var(--ink-soft)" stroke-width="1.2"/>
        <g class="a" style="--d:.4s">
          ${[[46, 440, 92, 12, '#b07a3a'], [52, 428, 82, 12, '#f0e6cc'], [44, 416, 90, 12, '#7a8f8c'], [50, 404, 84, 12, '#f0e6cc'], [56, 392, 76, 12, '#c25a3a']].map(([x, y, w, h, c]) => `<rect x="${x}" y="${y - h + 6}" width="${w}" height="${h}" rx="1.5" fill="${c}" stroke="var(--ink)" stroke-width="1.2"/>`).join('')}
          ${T(92, 470, 9, 'OLD BOOKS', { f: 'var(--ink-soft)', w: 800, ls: 2 })}
        </g>
        <g class="a" style="--d:1.4s">
          <rect x="172" y="314" width="152" height="98" rx="3" fill="#2f3a36" stroke="var(--ink)" stroke-width="1.6"/>
          <rect x="168" y="410" width="160" height="5" rx="1.5" fill="#7a5a3c"/>
          ${T(248, 334, 9, 'PRIMITIVE HISTORY', { f: '#efe9dc', w: 800, ls: 1.5 })}
          <path d="M186 350 H310 M186 366 H290 M186 382 H302" stroke="#efe9dc" stroke-width="1.4" stroke-linecap="round" opacity=".5"/>
        </g>
        <g class="a" style="--d:2.2s"><g transform="translate(200 446)">${fig(2.6, EE)}</g></g>
        <g class="a" style="--d:2.4s"><g transform="translate(296 446)">${fig(2.6, EE_COOP)}</g></g>
        ${pill(200, 488, 0, 0, EED, 'HARLAN', { d: 2.6, pop: 1, sm: 1 })}
        ${pill(296, 488, 0, 0, EE_COOP, 'COOPER', { d: 2.8, pop: 1, sm: 1 })}
        </g>`,
    },
    // 9 — Noÿs Lambent of the 482nd century: and Eternals are not supposed to fall in love
    {
      dur: 4.6, dark: true, caps: [{ at: 0, text: 'In the *482nd century* he meets *Noÿs Lambent.*' }, { at: 2.2, text: 'Eternals are *not supposed* to fall in love.' }],
      svg: `
        ${T(180, 112, 12, 'THE CENTURY', { f: '#9aa4ad', w: 700, ls: 6, c: 'a', st: '--d:.1s' })}
        <g class="a pop box" style="--d:.2s">${T(180, 184, 68, '482', { f: '#fff', w: 800, ls: 4 })}</g>
        <g class="a" style="--d:.3s" opacity=".5">
          ${[[40, 300, 16], [64, 270, 12], [86, 320, 18], [262, 286, 14], [284, 250, 12], [306, 310, 18], [328, 276, 12]].map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="${450 - y}" rx="${w / 2}" fill="#2c3340"/>`).join('')}
        </g>
        <path class="a" style="--d:.3s" d="M20 450 H340" stroke="#3a414b" stroke-width="2"/>
        <g class="a" style="--d:.5s"><g transform="translate(140 450)">${fig(3.2, EE)}</g></g>
        <g class="squad" style="--tx:-56px;--ty:0px;animation-delay:.6s;animation-duration:1.6s;animation-timing-function:ease-out"><g class="a" style="--d:.5s"><g transform="translate(276 450)"><path d="M-6 -66 Q0 -72 6 -66 L16 -12 H-16 Z" fill="${EE_NOYS}" opacity=".85"/>${fig(3.2, EE_NOYS)}</g></g></g>
        ${pill(140, 480, 0, 0, EED, 'HARLAN', { d: .8, pop: 1, sm: 1 })}
        ${pill(220, 514, 0, 0, '#b8634a', 'NOŸS LAMBENT', { d: 1.6, pop: 1, sm: 1 })}
        <g class="a pop box" style="--d:2.5s">${T(180, 262, 22, 'FORBIDDEN', { f: EEL, w: 800, ls: 4 })}</g>`,
    },
    // 10 — the threat: the next Reality Change will erase her life as she knows it
    {
      dur: 4.6, caps: [{ at: 0, text: 'The next *Reality Change*' }, { at: 2.2, text: 'will erase her life *as she knows it.*' }],
      svg: `
        ${T(180, 112, 12, 'THE NEXT CHANGE', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 30, 'HER REALITY', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <path class="a" style="--d:.3s" d="M120 490 V200" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/>
        <g class="a" style="--d:.4s"><path d="M112 350 H128" stroke="var(--ink)" stroke-width="2"/>${T(82, 354, 11, '482ND', { f: 'var(--ink)', w: 800, ls: 1, a: 'end' })}</g>
        <g class="a" style="--d:.5s"><path d="M140 350 H260" stroke="var(--ink-soft)" stroke-width="1.4"/><g transform="translate(200 350)">${fig(2.6, EE_NOYS)}</g>${eeCity(250, 350, '#b9b2a4')}</g>
        <g class="squad" style="--tx:0px;--ty:108px;animation-delay:1.4s;animation-duration:1.4s;animation-timing-function:ease-out"><g class="a" style="--d:1.2s">
          <path d="M100 196 H92 V262 H100 M140 196 H148 V262 H140" fill="none" stroke="${EE}" stroke-width="2.6" stroke-linejoin="round"/>
          <rect x="92" y="196" width="56" height="66" fill="${EE}" opacity=".16"/>
        </g></g>
        ${pill(120, 264, 0, 0, EED, 'NEXT CHANGE', { d: 2.8, pop: 1, sm: 1 })}
        <g class="a" style="--d:2.6s"><path d="M150 380 H290" stroke="${EE}" stroke-width="1.6" stroke-dasharray="3 5"/>${T(220, 400, 10, 'GONE AFTER THE CHANGE', { f: EED, w: 800, ls: 1.5 })}</g>`,
    },
    // 11 — open question: what is Eternity really protecting, and from whom?
    {
      dur: 4.4, dark: true, caps: [{ at: 0, text: 'What is Eternity *really* protecting,' }, { at: 2.2, text: 'and *from whom?*' }],
      svg: `
        <defs><linearGradient id="ee-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".45" stop-color="#fff" stop-opacity="1"/></linearGradient>
        <mask id="ee-fadem" maskUnits="userSpaceOnUse" x="0" y="0" width="360" height="640"><rect x="0" y="170" width="360" height="340" fill="url(#ee-fade)"/></mask></defs>
        ${T(180, 112, 12, 'WHAT IS ETERNITY', { f: '#9aa4ad', w: 700, ls: 5, c: 'a', st: '--d:.1s' })}
        ${T(180, 146, 22, 'REALLY PROTECTING?', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <g mask="url(#ee-fadem)"><g class="a" style="--d:.3s">${eeShaft(180, 170, 500, true)}</g>
          <g class="squad" style="--tx:0px;--ty:-230px;animation-delay:.6s;animation-duration:3s;animation-timing-function:ease-in">${eeKettle(180, 450, 1.1)}</g></g>
        <g class="a pop box" style="--d:2.4s">${T(180, 540, 34, 'FROM WHOM?', { f: EEL, w: 800, ls: 3 })}</g>`,
    },
    // 12 — wrap-up and closing question (Serkan's)
    {
      dur: 4.8, cap: 'A classic about *the price of a perfect history.*',
      svg: `
        ${T(180, 120, 11, 'SHORTLISTED FOR THE 1956 HUGO', { f: 'var(--accent)', ls: 2, w: 700, c: 'a' })}
        ${T(180, 152, 14, 'THE END OF', { f: 'var(--ink)', w: 800, ls: 4, c: 'a', st: '--d:.2s' })}
        ${T(180, 186, 34, 'ETERNITY', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        ${T(180, 212, 12, 'ISAAC ASIMOV · 1955', { f: 'var(--ink-soft)', ls: 3, c: 'a', st: '--d:.45s' })}
        ${T(180, 282, 18, 'IS A FUTURE MADE SAFE', { f: 'var(--ink)', w: 800, ls: 1.5, c: 'a', st: '--d:1.1s' })}
        ${T(180, 310, 18, 'FROM EVERY DANGER', { f: 'var(--ink)', w: 800, ls: 1.5, c: 'a', st: '--d:1.4s' })}
        ${T(180, 352, 18, 'TRULY', { f: 'var(--ink)', w: 800, ls: 1.5, c: 'a', st: '--d:2.0s' })}
        <g class="a pop box" style="--d:2.5s">${T(180, 392, 26, 'WORTH LIVING?', { f: 'var(--red)', w: 800, ls: 1.5 })}</g>`,
    },
  ];

  /* ---------- Wool (Hugh Howey, 2011) ---------- */
  const WL = '#e3a03c', WLL = '#ffd48a', WLD = '#9a5f1c', WL_C = '#8c8e8a', WL_CD = '#5d605d', WL_IN = '#262a2c', WL_ST = '#c9c2b0', WL_SOIL = '#b9a888', WL_SOILD = '#a39276', WL_SUIT = '#d9d4c7';
  // the spiral staircase in cross-section, as a ribbon: each half-turn is one flight with a sawtooth step profile
  // (tread, riser, solid stringer below). Even half-turns run left→right in front of the column (light), odd ones run
  // right→left behind it (dim). Flight j spans y0 + j·hh .. y0 + (j+1)·hh; n steps per flight; x follows a sine so it curves.
  const wlStair = (cx, y0, hh, R, halves, n, o = {}) => {
    const th = o.th || 3, lw = o.lw || .6, light = o.light || WL_ST, dim = o.dim || '#585b59', ink = '#10171a';
    const f = (v) => v.toFixed(1);
    const pts = (j) => { const dir = j % 2 ? -1 : 1; return Array.from({ length: n + 1 }, (_, i) => { const t = -Math.PI / 2 + Math.PI * i / n; return [cx + dir * R * Math.sin(t), y0 + j * hh + hh * i / n]; }); };
    const flight = (P, fill) => { let d = `M${f(P[0][0])} ${f(P[0][1])}`; for (let i = 0; i < P.length - 1; i++) d += ` H${f(P[i + 1][0])} V${f(P[i + 1][1])}`; return `<path d="${d} ${[...P].reverse().map(([x, y]) => `L${f(x)} ${f(y + th)}`).join(' ')} Z" fill="${fill}" stroke="${ink}" stroke-width="${lw}" stroke-linejoin="round"/>`; };
    let back = '', front = '', rail = '';
    for (let j = o.j0 || 0; j < halves; j++) {
      const P = pts(j);
      if (j % 2) back += flight(P, dim); else {
        front += flight(P, light);
        if (o.rail) rail += `<path d="M${P.map(([x, y]) => `${f(x)} ${f(y - o.rail)}`).join(' L')}" fill="none" stroke="${light}" stroke-width="1.8" stroke-linejoin="round"/>` + P.filter((_, i) => i % 2 === 0).map(([x, y]) => `<path d="M${f(x)} ${f(y - o.rail)} V${f(y)}" stroke="${light}" stroke-width="1.1"/>`).join('');
      }
    }
    // a line along the middle of the treads, from flight j0 to j1 (j1 < j0 walks upward); rev reverses the whole line
    const walk = (j0, j1, rev) => { const st = j1 >= j0 ? 1 : -1, out = []; for (let j = j0; st > 0 ? j <= j1 : j >= j1; j += st) { const P = pts(j), m = P.slice(0, -1).map((p, i) => [(p[0] + P[i + 1][0]) / 2, p[1]]); out.push(...(st > 0 ? m : m.reverse())); } if (rev) out.reverse(); return out.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)} ${f(y)}`).join(' '); };
    return { back, front, rail, walk };
  };
  // the hero object: the silo in cross-section, buried under (cx, gy); h deep, w wide. A central shaft with the spiral
  // staircase, floors in the side wings, an amber lamp on every other floor. A diagram with n floors; the real silo has 144.
  const wlSilo = (cx, gy, w, h, n = 12) => {
    const x0 = cx - w / 2, x1 = cx + w / 2, wt = 7, r = w * 0.2, lh = (h - 10) / n;
    let floors = '', lamps = '';
    for (let i = 1; i < n; i++) {
      const y = (gy + 4 + i * lh).toFixed(1);
      floors += `M${x0 + wt} ${y} H${cx - r - 4} M${cx + r + 4} ${y} H${x1 - wt} `;
      if (i % 2 === 1) lamps += `<circle cx="${(x0 + wt + 6).toFixed(1)}" cy="${(+y - lh / 2).toFixed(1)}" r="1.6"/><circle cx="${(x1 - wt - 6).toFixed(1)}" cy="${(+y - lh / 2).toFixed(1)}" r="1.6"/>`;
    }
    const sp = wlStair(cx, gy + 4, (h - 4 - wt - 3) / n, r, n, n > 6 ? 6 : 5, { th: 2.4, lw: .5 });
    return `<g>
      <rect x="${x0}" y="${gy}" width="${w}" height="${h}" rx="10" fill="${WL_C}"/>
      <rect x="${x0 + wt}" y="${gy + 4}" width="${w - 2 * wt}" height="${h - 4 - wt}" rx="5" fill="${WL_IN}"/>
      <path d="${floors}" stroke="#4a4d4b" stroke-width="1.2"/>
      <g fill="${WL}">${lamps}</g>
      ${sp.back}
      <rect x="${cx - 2}" y="${gy + 4}" width="4" height="${h - 4 - wt}" fill="#5d605d"/>
      ${sp.front}
      <path d="M${x0 + 18} ${gy} Q${cx} ${gy - 22} ${x1 - 18} ${gy} Z" fill="${WL_C}"/>
      <path d="M${cx + 14} ${gy - 11} V${gy - 26}" stroke="${WL_CD}" stroke-width="2"/><rect x="${cx + 8}" y="${gy - 33}" width="13" height="8" rx="1.5" fill="${WL_CD}"/>
    </g>`;
  };
  // ground, a dead grey skyline of hills, and layered soil around the silo (light stages)
  const wlGround = (gy, bottom = 530) => `
    <path d="M0 ${gy} V${gy - 14} Q50 ${gy - 30} 100 ${gy - 16} T200 ${gy - 20} T300 ${gy - 12} T360 ${gy - 22} V${gy} Z" fill="#b5b0a6"/>
    <rect x="0" y="${gy}" width="360" height="${bottom - gy}" fill="${WL_SOIL}"/>
    <path d="${[0.22, 0.45, 0.7].map((k) => { const y = gy + (bottom - gy) * k; return `M0 ${y.toFixed(0)} Q90 ${(y - 8).toFixed(0)} 180 ${y.toFixed(0)} T360 ${y.toFixed(0)}`; }).join(' ')}" fill="none" stroke="${WL_SOILD}" stroke-width="1.4"/>
    <path d="M0 ${gy} H360" stroke="#7d7466" stroke-width="2"/>`;
  // the view on the cafeteria wallscreen: grey sky, a ruined skyline, the hill. Local box 0..300 × 0..180.
  const wlView = (id) => `
    <defs><linearGradient id="wl-sky${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6f6a62"/><stop offset="1" stop-color="#a59d8e"/></linearGradient></defs>
    <rect width="300" height="180" fill="url(#wl-sky${id})"/>
    <g fill="#7d776c">${[[196, 96, 8, 18], [206, 88, 6, 26], [214, 100, 10, 14], [228, 92, 5, 22], [236, 102, 9, 12], [250, 96, 6, 18]].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`).join('')}</g>
    <path d="M0 126 Q80 98 150 116 T300 106 V180 H0 Z" fill="#6e665a"/>
    <path d="M0 180 V156 Q110 132 196 106 Q248 94 300 108 V180 Z" fill="#544d43"/>`;
  // the wallscreen frame at (x, y), 300 × 180 inside; dirty = blurred with smudges
  const wlScreen = (x, y, id, dirty) => `
    <defs><filter id="wl-blur${id}" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="2.6"/></filter><filter id="wl-smear${id}" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="7"/></filter><clipPath id="wl-clip${id}"><rect width="300" height="180" rx="3"/></clipPath></defs>
    <rect x="${x - 10}" y="${y - 10}" width="320" height="200" rx="8" fill="#3a3e40" stroke="#10171a" stroke-width="2"/>
    <g transform="translate(${x} ${y})" clip-path="url(#wl-clip${id})">
      ${dirty ? `<g filter="url(#wl-blur${id})">${wlView(id)}</g><g fill="#4a3a28" opacity=".55" filter="url(#wl-smear${id})">${[[30, 30, 52, 14, -14], [150, 66, 70, 12, 8], [250, 30, 44, 10, -6], [80, 146, 60, 12, 10], [256, 150, 50, 12, -10]].map(([cx, cy, rx, ry, rot]) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})"/>`).join('')}</g>` : wlView(id)}
    </g>`;
  // cafeteria tables and onlookers, seen from behind, in front of the screen (dark stages)
  const wlOnlookers = (y) => `<g>${[[60, 1.7], [104, 1.5], [250, 1.6], [300, 1.7]].map(([x, s]) => `<g transform="translate(${x} ${y})">${fig(s, '#5d6268')}</g>`).join('')}
    <rect x="130" y="${y - 22}" width="100" height="6" rx="2" fill="#4a4f55"/><rect x="138" y="${y - 16}" width="4" height="16" fill="#4a4f55"/><rect x="218" y="${y - 16}" width="4" height="16" fill="#4a4f55"/></g>`;
  // the wool scrubbing pad
  const wlPad = (x, y, r = 7) => `<g transform="translate(${x} ${y})"><path d="${Array.from({ length: 12 }, (_, k) => { const a = k * Math.PI / 6, b = a + Math.PI / 12; return `${k ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)} L${(Math.cos(b) * r * 1.22).toFixed(1)} ${(Math.sin(b) * r * 1.22).toFixed(1)}`; }).join(' ')} Z" fill="#efe6d2" stroke="${WLD}" stroke-width="1.2" stroke-linejoin="round"/><circle r="${(r * 0.45).toFixed(1)}" fill="${WLL}"/></g>`;
  // the cleaning suit, side view facing right, feet at (0,0); arm and pad drawn separately (they move)
  const wlSuit = (s) => `<g transform="scale(${s})">
    <rect x="-7" y="-22" width="6" height="22" rx="2" fill="${WL_SUIT}"/><rect x="1" y="-22" width="6" height="22" rx="2" fill="${WL_SUIT}"/>
    <rect x="-8" y="-4" width="8" height="4" rx="1" fill="#3a3e40"/><rect x="0" y="-4" width="9" height="4" rx="1" fill="#3a3e40"/>
    <path d="M-8 -42 H8 L9 -19 H-9 Z" fill="${WL_SUIT}"/><path d="M0 -42 V-22" stroke="#b9b3a4" stroke-width="1"/>
    <rect x="-11" y="-40" width="5" height="16" rx="2.5" fill="${WL_SUIT}"/><rect x="-11" y="-26" width="5" height="4" rx="1.5" fill="#3a3e40"/>
    <rect x="-6" y="-44" width="12" height="3" rx="1.5" fill="#b9b3a4"/>
    <circle cy="-50" r="6.4" fill="${WL_SUIT}"/><rect x="0" y="-53.5" width="6.2" height="5.6" rx="2.6" fill="#2a3036"/>
    <rect x="-9" y="-27" width="18" height="2.5" fill="${WL}"/></g>`;
  // the airlock door: heavy steel, a wheel, hazard stripes; bottom centre at (x, y), 60 × 84 at s = 1
  const wlDoor = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-36" y="-90" width="72" height="90" rx="6" fill="#2f3336"/>
    <rect x="-30" y="-84" width="60" height="84" rx="5" fill="#4f6663" stroke="#10171a" stroke-width="1.6"/>
    <rect x="-30" y="-84" width="60" height="10" rx="3" fill="#6b8581" opacity=".5"/>
    <path d="M-30 -58 H30 M-30 -30 H30" stroke="#3e4f4d" stroke-width="1.4"/><rect x="10" y="-47" width="16" height="6" rx="3" fill="#26322f"/><circle cx="12" cy="-44" r="4" fill="#26322f"/><rect x="-34" y="-74" width="5" height="12" rx="1.5" fill="#26322f"/><rect x="-34" y="-26" width="5" height="12" rx="1.5" fill="#26322f"/>
    <g><rect x="-30" y="-12" width="60" height="12" fill="${WL}"/>${[-30, -18, -6, 6, 18].map((sx) => `<path d="M${sx} 0 L${sx + 6} -12 H${sx + 12} L${sx + 6} 0 Z" fill="#26322f"/>`).join('')}</g>
    ${[-24, 24].map((rx) => [-76, -10].map((ry) => `<circle cx="${rx}" cy="${ry - 6}" r="1.6" fill="#26322f"/>`).join('')).join('')}
  </g>`;
  // a sheriff's star: six points with ball tips
  const wlStar = (x, y, r) => {
    let d = '', balls = '';
    for (let k = 0; k < 12; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 6, rr = k % 2 ? r * 0.55 : r;
      d += `${k ? 'L' : 'M'}${(x + Math.cos(a) * rr).toFixed(1)} ${(y + Math.sin(a) * rr).toFixed(1)} `;
      if (!(k % 2)) balls += `<circle cx="${(x + Math.cos(a) * r).toFixed(1)}" cy="${(y + Math.sin(a) * r).toFixed(1)}" r="${(r * 0.12).toFixed(1)}"/>`;
    }
    return `<path d="${d}Z" fill="${WL}" stroke="${WLD}" stroke-width="2" stroke-linejoin="round"/><g fill="${WL}" stroke="${WLD}" stroke-width="1.5">${balls}</g><circle cx="${x}" cy="${y}" r="${(r * 0.3).toFixed(1)}" fill="none" stroke="${WLD}" stroke-width="2"/>`;
  };

  const WOOL = [
    // 0 — hook (pick A): what if wanting to go outside was a crime?
    {
      dur: 4.4, dark: true, caps: [{ at: 0, text: 'What if wanting to go *outside*' }, { at: 2.2, text: 'was a *crime?*' }],
      svg: `
        ${T(180, 150, 24, 'WHAT IF WANTING', { f: '#c9cdd6', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        ${T(180, 184, 24, 'TO GO OUTSIDE', { f: '#c9cdd6', w: 800, ls: 2, c: 'a', st: '--d:.6s' })}
        <g class="a pop box" style="--d:2.3s">${T(180, 240, 36, 'WAS A CRIME?', { f: WL, w: 800, ls: 2 })}</g>
        <g class="a" style="--d:.9s"><rect class="glow" x="86" y="304" width="188" height="120" rx="14" fill="#a59d8e" opacity=".07"/>
          <g transform="translate(100 316) scale(.5333)">${wlScreen(0, 0, 0, true)}</g></g>
        <g class="a" style="--d:1.2s"><g transform="translate(146 494)">${fig(1.6, '#5d6268')}</g><g transform="translate(214 494)">${fig(1.5, '#5d6268')}</g></g>`,
    },
    // 1 — cover
    {
      dur: 2.2, cap: 'Hugh Howey’s *Wool.*',
      svg: `
        <g class="a pop box" style="--d:.2s">
          <rect x="82" y="150" width="196" height="226" rx="7" fill="#fff" stroke="var(--border)" stroke-width="1.5"/>
          <rect x="93" y="161" width="174" height="204" rx="3" fill="#2b2f33"/>
          ${T(180, 206, 30, 'WOOL', { f: '#fff', w: 800, ls: 6 })}
          <path d="M93 252 H267" stroke="#7d7466" stroke-width="1.5"/><rect x="93" y="253" width="174" height="84" fill="#4a4338"/>
          ${wlSilo(180, 252, 64, 80, 4)}
          ${T(180, 356, 8, 'HUGH HOWEY', { f: WL, ls: 3, w: 700 })}
        </g>`,
    },
    // 2 — the silo: one building buried 144 levels deep; the dimension line draws down, 144 lands
    {
      dur: 4.6, caps: [{ at: 0, text: 'Everyone they know lives in a *silo,*' }, { at: 2.2, text: 'buried *144 levels* deep.' }],
      svg: `
        ${T(180, 112, 12, 'UNDERGROUND', { f: 'var(--ink-soft)', w: 700, ls: 5, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 34, 'THE SILO', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.3s">${wlGround(210)}</g>
        <g class="a" style="--d:.5s">${wlSilo(236, 210, 150, 300, 12)}</g>
        <g class="a" style="--d:.8s"><g transform="translate(282 238)">${fig(.62, WLL)}</g></g>
        <g stroke="var(--ink)" stroke-width="1.6"><path class="a" style="--d:.9s" d="M132 214 H150"/><path class="a" style="--d:2.2s" d="M132 506 H150"/></g>
        <path class="draw" pathLength="100" style="--len:100;--d:1s;--t:1.4s" d="M141 214 V506" stroke="var(--ink)" stroke-width="1.6"/>
        <g class="a pop box" style="--d:2.3s">${T(78, 352, 60, '144', { f: WLD, w: 800, ls: 2 })}</g>
        ${T(78, 376, 12, 'LEVELS DEEP', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:2.5s' })}`,
    },
    // 3 — close-up of the spiral staircase, seen from a little above: wedge treads around the column; a porter carries a load up the front of the turn
    {
      dur: 4.6, dark: true, caps: [{ at: 0, text: 'One staircase, *no elevators.*' }, { at: 2.2, text: 'A walk to the bottom takes *days.*' }],
      svg: (() => {
        const sp = wlStair(180, -60, 130, 120, 5, 9, { j0: 1, th: 11, lw: 1.2, light: '#bdb8ab', dim: '#3a3e40', rail: 26 });
        return `
        ${T(180, 112, 12, 'NO ELEVATORS', { f: '#9aa4ad', w: 700, ls: 5, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 28, 'ONE STAIRCASE', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <defs><clipPath id="wl-shaft3"><rect x="0" y="176" width="360" height="350"/></clipPath></defs>
        <g class="a" style="--d:.3s" clip-path="url(#wl-shaft3)">
          <rect x="0" y="176" width="360" height="350" fill="#1b1f22"/>
          <rect x="0" y="176" width="26" height="350" fill="#3a3e40"/><rect x="334" y="176" width="26" height="350" fill="#3a3e40"/>
          ${[[26, 226], [334, 330], [26, 450]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="${WLL}" opacity=".18"/><rect x="${x - 3}" y="${y - 3}" width="6" height="6" rx="1" fill="${WL}"/>`).join('')}
          ${sp.back}
          <rect x="172" y="176" width="16" height="350" fill="#4a4f52"/><rect x="172" y="176" width="5" height="350" fill="#5d6366"/>
          ${sp.front}
          <g class="sunpath" style="offset-path:path('${sp.walk(2, 2, true).split(' L').slice(0, -2).join(' L')}');--d:.7s;--t:2.9s"><g class="a" style="--d:.5s">${fig(1.5, '#c9cdd6')}<rect x="4" y="-36" width="13" height="15" rx="1.5" fill="${WLD}" stroke="#10171a" stroke-width="1"/></g></g>
          ${sp.rail}
        </g>
        ${pill(180, 504, 0, 0, WLD, 'TOP TO BOTTOM: DAYS', { d: 2.5, pop: 1 })}`;
      })(),
    },
    // 4 — the lottery: space is tight, even a child takes a winning ticket
    {
      dur: 4.4, caps: [{ at: 0, text: 'Space is tight: even a *child*' }, { at: 2.2, text: 'takes *winning the lottery.*' }],
      svg: `
        ${T(180, 112, 12, 'SPACE IS TIGHT', { f: 'var(--ink-soft)', w: 700, ls: 5, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 32, 'THE LOTTERY', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.4s">
          <rect x="62" y="190" width="236" height="150" rx="6" fill="#f0e6cc" stroke="var(--ink)" stroke-width="1.6"/>
          <path d="M112 196 V334" stroke="var(--ink-soft)" stroke-width="1.4" stroke-dasharray="3 5"/>
          ${T(87, 262, 13, '№', { f: 'var(--ink-soft)', w: 800 })}${T(87, 282, 10, '0417', { f: 'var(--ink)', w: 800, ls: 1 })}
          ${T(204, 226, 15, 'BIRTH LOTTERY', { f: 'var(--ink)', w: 800, ls: 2 })}
          <path d="M128 238 H282" stroke="var(--ink)" stroke-width="1"/>
          ${T(204, 256, 10, 'ONE CHILD', { f: 'var(--ink-soft)', w: 800, ls: 2 })}${T(204, 270, 10, 'MAY BE BORN', { f: 'var(--ink-soft)', w: 800, ls: 2 })}
        </g>
        <g class="a pop box" style="--d:2.3s"><g transform="rotate(-9 232 307)"><rect x="184" y="288" width="96" height="38" rx="4" fill="none" stroke="var(--red)" stroke-width="3"/>${T(232, 316, 24, 'WON', { f: 'var(--red)', w: 800, ls: 4 })}</g></g>
        <path class="a" style="--d:.5s" d="M60 470 H300" stroke="var(--ink-soft)" stroke-width="1.2"/>
        <g class="a" style="--d:.6s"><g transform="translate(130 470)">${fig(3, '#5d6268')}</g><g transform="translate(230 470)">${fig(3, '#5d6268')}</g></g>
        <g class="a pop box" style="--d:2.8s"><g transform="translate(180 470)">${fig(1.6, WL)}</g></g>`,
    },
    // 5 — the only window: a blurred wallscreen in the cafeteria up top
    {
      dur: 4.6, dark: true, caps: [{ at: 0, text: 'Their only view of outside:' }, { at: 2.2, text: 'a *screen,* grey and blurred.' }],
      svg: `
        ${T(180, 112, 12, 'THE CAFETERIA, UP TOP', { f: '#9aa4ad', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 30, 'THE ONLY VIEW', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.4s">${wlScreen(30, 196, 5, true)}</g>
        <g class="a" style="--d:.8s">${wlOnlookers(504)}</g>
        ${pill(180, 412, 0, 0, '#5a4630', 'SMUDGED BY DUST', { d: 2.5, pop: 1 })}`,
    },
    // 6 — the one rule: say you want to go out, and your wish is granted
    {
      dur: 4.2, caps: [{ at: 0, text: 'Say you want to go *outside,*' }, { at: 2.2, text: 'and they *grant your wish.*' }],
      svg: `
        ${T(180, 112, 12, 'SAY THESE WORDS', { f: 'var(--ink-soft)', w: 700, ls: 5, c: 'a', st: '--d:.1s' })}
        ${T(180, 200, 28, '“I WANT TO GO', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.3s' })}
        ${T(180, 240, 28, 'OUTSIDE.”', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.6s' })}
        <g class="a pop box" style="--d:2.3s"><g transform="rotate(-7 180 330)"><rect x="76" y="300" width="208" height="58" rx="6" fill="none" stroke="var(--red)" stroke-width="3.5"/>${T(180, 342, 36, 'GRANTED', { f: 'var(--red)', w: 800, ls: 5 })}</g></g>
        ${T(180, 422, 12, 'THE SENTENCE', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:2.9s' })}
        ${pill(180, 452, 0, 0, WLD, 'YOU GO OUT TO CLEAN', { d: 3.0, pop: 1 })}`,
    },
    // 7 — the cleaning: outside in a suit, scrubbing the sensor lens with a wool pad
    {
      dur: 5.0, dark: true, caps: [{ at: 0, text: 'They send you out to *clean,*' }, { at: 2.4, text: 'scrubbing the sensors with *wool.*' }],
      svg: `
        ${T(180, 112, 12, 'OUTSIDE', { f: '#9aa4ad', w: 700, ls: 6, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 32, 'THE CLEANING', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.2s">
          <path d="M0 440 V380 Q70 360 150 376 T300 366 T360 372 V440 Z" fill="#35312c"/>
          <rect x="0" y="440" width="360" height="90" fill="#2a2724"/><path d="M0 440 H360" stroke="#4a443c" stroke-width="2"/>
          <path d="M220 440 Q290 400 360 404 V440 Z" fill="${WL_CD}"/>
          <rect x="256" y="342" width="6" height="76" fill="${WL_CD}"/>
          <rect x="230" y="312" width="44" height="32" rx="3" fill="${WL_C}" stroke="#10171a" stroke-width="1.6"/>
          <rect x="218" y="316" width="14" height="22" rx="2" fill="#4f6663" stroke="#10171a" stroke-width="1.4"/><ellipse cx="218" cy="327" rx="3.4" ry="9" fill="#9fb6c8" stroke="#10171a" stroke-width="1.2"/>
        </g>
        <g class="a" style="--d:.3s"><g class="fadeTo" style="animation-delay:1.4s;animation-duration:2s"><ellipse cx="218" cy="327" rx="4.4" ry="10" fill="#6a5238"/></g></g>
        ${T(252, 300, 9, 'SENSOR', { f: '#9aa4ad', w: 800, ls: 2, c: 'a', st: '--d:.5s' })}
        <g class="a" style="--d:.6s"><g transform="translate(150 440)">${wlSuit(2.6)}</g></g>
        <g class="a" style="--d:.9s"><g class="walk" style="--w:0s"><g transform="translate(150 440) scale(2.6)"><path d="M6 -38 L21 -43" stroke="${WL_SUIT}" stroke-width="5" stroke-linecap="round"/><circle cx="22" cy="-43.4" r="2.6" fill="#3a3e40"/></g>${wlPad(212, 327, 8)}</g></g>
        <path class="a" style="--d:2.6s" d="M212 262 V314" stroke="${WL}" stroke-width="1.4" stroke-dasharray="2 4"/>
        ${pill(212, 246, 0, 0, WLD, 'A WOOL PAD', { d: 2.5, pop: 1 })}`,
    },
    // 8 — signature: the screen is wiped clear; the cleaner walks off over the hill and is gone
    {
      dur: 4.6, dark: true, caps: [{ at: 0, text: 'The view comes back *clear.*' }, { at: 2.2, text: 'The cleaner *never comes back.*' }],
      svg: `
        <defs><mask id="wl-wipe8"><rect class="grow" style="--d:.5s;--t:1.4s" x="30" y="196" width="300" height="180" fill="#fff"/></mask></defs>
        ${T(180, 112, 12, 'THE CAFETERIA, UP TOP', { f: '#9aa4ad', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 30, 'EVERYONE WATCHES', { f: '#fff', w: 800, ls: 1.5, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.2s">${wlScreen(30, 196, 8, true)}</g>
        <g mask="url(#wl-wipe8)"><g transform="translate(30 196)">${wlView('8b')}</g></g>
        <g class="squad" style="--tx:300px;--ty:0px;animation-delay:.5s;animation-duration:1.4s;animation-timing-function:cubic-bezier(.3,.1,.2,1)"><g class="a" style="--d:.3s"><g class="fadeTo" style="animation-delay:1.9s;animation-duration:.4s"><rect x="24" y="196" width="6" height="180" fill="${WLL}" opacity=".5"/>${wlPad(27, 286, 9)}</g></g></g>
        <g class="a" style="--d:2.0s"><g class="fadeTo" style="animation-delay:3.2s;animation-duration:.5s"><g class="sunpath" style="offset-path:path('M150 340 Q190 318 222 300 Q244 292 262 298');--d:2.2s;--t:1.3s">${wlSuit(.6)}</g></g></g>
        <g class="a" style="--d:.4s">${wlOnlookers(504)}</g>`,
    },
    // 9 — Holston: three years ago his wife went out; now he asks to go too
    {
      dur: 4.6, caps: [{ at: 0, text: 'Three years ago, his *wife* went out.' }, { at: 2.2, text: 'Now the sheriff *asks to go* too.' }],
      svg: `
        ${T(180, 112, 12, 'THE SHERIFF', { f: 'var(--ink-soft)', w: 700, ls: 5, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 34, 'HOLSTON', { f: 'var(--ink)', w: 800, ls: 4, c: 'a', st: '--d:.2s' })}
        <g class="a pop box" style="--d:.3s">${wlStar(180, 220, 34)}</g>
        ${[[330, '3 YEARS AGO', 'ALLISON, HIS WIFE', WL, .7], [460, 'NOW', 'HOLSTON', 'var(--ink)', 2.3]].map(([y, when, who, c, d]) => `
          ${T(32, y - 66, 10, when, { f: 'var(--ink-soft)', w: 800, ls: 2, a: 'start', c: 'a', st: `--d:${d}s` })}
          <g class="a" style="--d:${d}s"><g transform="translate(64 ${y})">${fig(2, c)}</g>${y === 460 ? `<g transform="translate(64 ${y - 32})">${wlStar(0, 0, 4)}</g>` : ''}</g>
          ${T(64, y + 20, 9, who, { f: 'var(--ink)', w: 800, ls: 1.5, c: 'a', st: `--d:${d + .1}s` })}
          <path class="draw" pathLength="100" style="--len:100;--d:${d + .3}s;--t:.9s" d="M92 ${y - 24} H262" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/>
          <g class="a" style="--d:${d + 1.1}s"><path d="M0 0 L-11 -6 L-11 6 Z" transform="translate(268 ${y - 24})" fill="${c}"/></g>
          <g class="a" style="--d:${d}s">${wlDoor(306, y, .56)}</g>`).join('')}
        ${T(306, 262, 9, 'AIRLOCK', { f: 'var(--ink-soft)', w: 800, ls: 2, c: 'a', st: '--d:.7s' })}`,
    },
    // 10 — Juliette: the mayor walks all the way down the stairs to find her in Mechanical
    {
      dur: 4.8, caps: [{ at: 0, text: 'The mayor *walks to the bottom*' }, { at: 2.4, text: 'to find a new sheriff: *Juliette.*' }],
      svg: (() => {
        const cx = 180, gy = 206, w = 150, h = 278, n = 12, lh = (h - 10) / n;
        const sp = wlStair(cx, gy + 4, (h - 4 - 7 - 3) / n, w * 0.2, n, 6);
        const d = `M136 228 L${sp.walk(0, n - 1).slice(1)} L140 468`;
        return `
        ${T(180, 112, 12, 'TOP TO BOTTOM', { f: 'var(--ink-soft)', w: 700, ls: 5, c: 'a', st: '--d:.1s' })}
        ${T(180, 148, 28, 'A NEW SHERIFF', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.2s">${wlGround(gy, 510)}${wlSilo(cx, gy, w, h, n)}</g>
        ${T(92, 222, 9, 'UP TOP:', { f: 'var(--ink-soft)', w: 800, ls: 2, a: 'end', c: 'a', st: '--d:.4s' })}${T(92, 236, 9, 'THE MAYOR', { f: 'var(--ink)', w: 800, ls: 1.5, a: 'end', c: 'a', st: '--d:.5s' })}
        ${T(92, 474, 9, 'DOWN DEEP', { f: 'var(--ink)', w: 800, ls: 2, a: 'end', c: 'a', st: '--d:.4s' })}
        <defs><mask id="wl-route10"><path class="draw" pathLength="100" style="--len:100;--d:.7s;--t:1.9s" d="${d}" fill="none" stroke="#fff" stroke-width="8"/></mask></defs>
        <path d="${d}" mask="url(#wl-route10)" fill="none" stroke="${WL}" stroke-width="3" stroke-dasharray="1 5" stroke-linecap="round"/>
        <g class="a" style="--d:.5s"><g transform="translate(126 233)">${fig(.62, WLL)}</g></g>
        <g class="a pop box" style="--d:2.5s"><circle cx="124" cy="466" r="13" fill="${WLL}" opacity=".35"/><g transform="translate(124 475)">${fig(.8, WL)}</g></g>
        ${pill(180, 518, 0, 0, WLD, 'JULIETTE · MECHANIC', { d: 2.7, pop: 1 })}`;
      })(),
    },
    // 11 — the open question: what is really out there, and who keeps the secrets in here?
    {
      dur: 4.4, dark: true, caps: [{ at: 0, text: 'What is *really* out there?' }, { at: 2.2, text: 'Who *keeps the secrets* in here?' }],
      svg: `
        ${T(180, 112, 12, 'THE WAY OUT', { f: '#9aa4ad', w: 700, ls: 5, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 32, 'THE AIRLOCK', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.2s"><rect x="0" y="186" width="360" height="276" fill="#24282b"/><rect x="0" y="462" width="360" height="64" fill="#1a1d1f"/><path d="M0 462 H360" stroke="#3a3e40" stroke-width="2"/></g>
        <g class="a" style="--d:.4s"><circle class="glow" cx="180" cy="232" r="22" fill="${WLL}" opacity=".25"/><rect x="170" y="224" width="20" height="14" rx="3" fill="${WL}"/></g>
        <g class="a pop box" style="--d:.5s">${wlDoor(180, 462, 2.2)}</g>
        ${pill(180, 500, 0, 0, 'var(--red)', 'WHAT ARE THEY HIDING?', { d: 2.5, pop: 1 })}`,
    },
    // 12 — wrap-up and closing question (Serkan's, version A)
    {
      dur: 4.8, cap: 'A novel about *fear,* and the truth kept *underground.*',
      svg: `
        ${T(180, 124, 11, 'FIRST SOLD AS A 99-CENT E-BOOK', { f: 'var(--accent)', ls: 2, w: 700, c: 'a' })}
        ${T(180, 172, 40, 'WOOL', { f: 'var(--ink)', w: 800, ls: 6, c: 'a', st: '--d:.2s' })}
        ${T(180, 200, 12, 'HUGH HOWEY · 2011', { f: 'var(--ink-soft)', ls: 3, c: 'a', st: '--d:.45s' })}
        ${T(180, 280, 19, 'HOW LONG CAN AN ORDER', { f: 'var(--ink)', w: 800, ls: 1, c: 'a', st: '--d:1.1s' })}
        ${T(180, 310, 19, 'BUILT ON FEAR', { f: 'var(--ink)', w: 800, ls: 1, c: 'a', st: '--d:1.4s' })}
        ${T(180, 356, 19, 'KEEP THE TRUTH', { f: 'var(--ink)', w: 800, ls: 1, c: 'a', st: '--d:2.0s' })}
        <g class="a pop box" style="--d:2.5s">${T(180, 396, 25, 'FROM SURFACING?', { f: 'var(--red)', w: 800, ls: 1.5 })}</g>`,
    },
  ];

  /* ---------- Dirk Gently's Holistic Detective Agency (Douglas Adams, 1987) ---------- */
  // DG = the mustard "thread" that connects everything; neutrals for the rest. Ghost = pale, calm, translucent person.
  const DG = '#e2b93b', DGL = '#ffe08a', DGD = '#a07a12', DG_PAPER = '#f0e6cc', DG_INK = '#2b2f33', DG_PINK = '#e7a3c0', DG_PINKD = '#b8668a';
  const DG_HORSE = '#8a5a3a', DG_MANE = '#4a2e1e', DG_ROBE = '#7a5a3c', DG_SKIN = '#e0c09a', DG_SOFA = '#4f7d8c', DG_SOFAD = '#38606d';
  const DG_RICH = '#5a86a8', DG_REG = '#8a8378', DG_GORDON = '#7d72a8', DG_GHOST = '#cfe0ec';
  // push pin seen from the front: round head with a soft highlight, origin at the point it pins
  const dgPin = (x, y, c = DG) => `<g transform="translate(${x} ${y})"><ellipse cx="1.5" cy="2.5" rx="5" ry="2.4" fill="#000" opacity=".18"/><circle r="5.6" fill="${c}" stroke="${DG_INK}" stroke-width="1.2"/><circle cx="-1.8" cy="-1.8" r="1.7" fill="#fff" opacity=".55"/></g>`;
  // the thread between two pins: a gently sagging curve that draws on
  const dgThread = (x1, y1, x2, y2, d = 0, t = .5, sag = 14, c = DG, w = 2.2) => {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + sag;
    return `<path class="draw" pathLength="100" style="--len:100;--d:${d}s;--t:${t}s" d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  };
  // ONE SCALE for every figure: at s = 1 a person is 46 tall, a horse 44 at the withers (~70 to the ears, ~78 long), a bath 45 long × 17 high
  const dgFig = (s, c) => fig(s * 1.565, c);
  // horse, side view facing right, hooves at (0,0); far legs shaded, no eye
  const dgHorse = (s = 1, c = DG_HORSE, m = DG_MANE, cf = '#6b4329') => {
    const fl = (x) => `<path d="M${x - 3.4} -29 Q${x - 3} -20 ${x - 2.4} -12 L${x - 2.2} -3 H${x + 2.2} L${x + 2.4} -12 Q${x + 3.2} -20 ${x + 3.8} -29 Z"/><rect x="${x - 2.8}" y="-3.4" width="5.6" height="3.4" rx="1" fill="${m}"/>`;
    const hl = (x) => `<path d="M${x - 5} -32 Q${x - 4} -20 ${x + 1} -15 L${x - 1.6} -3 H${x + 2.6} L${x + 4.4} -15 Q${x + 4} -24 ${x + 5} -32 Z"/><rect x="${x - 2.2}" y="-3.4" width="5.6" height="3.4" rx="1" fill="${m}"/>`;
    return `<g transform="scale(${s})">
    <path d="M-25 -41 Q-34 -34 -32 -16" fill="none" stroke="${m}" stroke-width="5" stroke-linecap="round"/>
    <g fill="${cf}">${hl(-14)}${fl(16)}</g>
    <g fill="${c}">${hl(-20)}${fl(10)}</g>
    <path d="M-26 -38 Q-27 -46 -18 -46.5 Q-4 -42.5 10 -46 L26 -63 Q29 -66.5 32.5 -63 L45.5 -49.5 Q47.5 -45 43 -44 L36 -45.5 Q31 -47.5 29 -43 L23 -33 Q21 -26.5 13 -26.5 L-17 -26.5 Q-26 -27.5 -26 -38 Z" fill="${c}"/>
    <path d="M28.6 -63.5 L30.4 -71 L33.4 -62.5 Z" fill="${c}"/>
    <path d="M10.5 -46.5 L27.5 -64.5" stroke="${m}" stroke-width="4" stroke-linecap="round"/><path d="M30 -64 L33 -59" stroke="${m}" stroke-width="2.4" stroke-linecap="round"/>
  </g>`;
  };
  // the Electric Monk: a humanoid android in a monk's robe (hood down, hands folded, rope belt), plugged in by a power cord; feet at (0,0), 46 tall at s = 1. No face.
  // ride = seated astride, origin at the seat, one leg hanging down the horse's side (facing right)
  const DG_METAL = '#c4ccd3', DG_ROBED = '#5e4430';
  const dgMonk = (s = 1, robe = DG_ROBE, head = DG_METAL, ride = false, cord = false, robeD = DG_ROBED) => ride ? `<g transform="scale(${s})">
    <path d="M-5 -1 Q-12 6 -11 14 L-4 6 Z" fill="${robeD}"/>
    <path d="M-1 -1 L8 9 L7 21" fill="none" stroke="${robe}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="9.5" cy="23.2" rx="4" ry="1.8" fill="${DG_INK}"/>
    <path d="M-6.5 1 L-6 -15 Q0 -18 6 -15 L7 1 Z" fill="${robe}"/>
    <path d="M-5.5 -15 Q-9 -20 -3 -21.5 L3 -16.5 Z" fill="${robeD}"/>
    <path d="M-6.5 -4 H7" stroke="${DG}" stroke-width="1.6"/>
    <path d="M2 -13 L9 -6.5" stroke="${robeD}" stroke-width="4" stroke-linecap="round"/><circle cx="10.5" cy="-5.5" r="2.3" fill="${head}"/>
    <rect x="-1.8" y="-21" width="4" height="4" fill="${head}"/><path d="M-1.8 -19 H2.2" stroke="${DG_INK}" stroke-width=".6"/>
    <circle cx=".4" cy="-25.6" r="5.2" fill="${head}" stroke="${DG_INK}" stroke-width=".7"/><path d="M-4.6 -24.4 Q.4 -22.6 5.4 -24.4" fill="none" stroke="#7f8a94" stroke-width=".7"/>
  </g>` : `<g transform="scale(${s})">
    ${cord ? `<path d="M-9 -3 Q-14 0 -18 0 Q-22 0 -22 -1.6" fill="none" stroke="${DG_INK}" stroke-width="1.3" stroke-linecap="round"/><rect x="-27" y="-4" width="6" height="4" rx="1" fill="${DG_INK}"/><path d="M-27 -3 H-30 M-27 -1 H-30" stroke="${DG_INK}" stroke-width=".9"/>` : ''}
    <path d="M-7.5 -34 Q-7 -41 0 -41 Q7 -41 7.5 -34 Q0 -31 -7.5 -34 Z" fill="${robeD}"/>
    <path d="M-8.5 -35 Q0 -38 8.5 -35 Q10.5 -30 10.5 -24 L13 -1 H-13 L-10.5 -24 Q-10.5 -30 -8.5 -35 Z" fill="${robe}"/>
    <path d="M-8.6 -33 Q-12.4 -24 -4 -20.5 M8.6 -33 Q12.4 -24 4 -20.5" fill="none" stroke="${robeD}" stroke-width="4.2" stroke-linecap="round"/><circle cy="-20.6" r="2.8" fill="${head}"/>
    <path d="M-10 -15.5 H10" stroke="${DG}" stroke-width="1.6"/><path d="M5 -15.5 L6 -8" stroke="${DG}" stroke-width="1.4" stroke-linecap="round"/>
    <ellipse cx="-5" cy="-.4" rx="3.4" ry="1.5" fill="${DG_INK}"/><ellipse cx="5" cy="-.4" rx="3.4" ry="1.5" fill="${DG_INK}"/>
    <rect x="-2" y="-39" width="4" height="4" fill="${head}"/><path d="M-2 -37 H2" stroke="${DG_INK}" stroke-width=".6"/>
    <circle cy="-42.6" r="5.4" fill="${head}" stroke="${DG_INK}" stroke-width=".7"/><path d="M-5.2 -41.4 Q0 -39.6 5.2 -41.4" fill="none" stroke="#7f8a94" stroke-width=".7"/>
  </g>`;
  // the stuck sofa, side view, standing on (0,0); ~68 wide, ~28 tall at s = 1; dashed = simulation outline
  const dgSofa = (s = 1, dashed = false, dc = DG_SOFA) => {
    const st = dashed ? `fill="none" stroke="${dc}" stroke-width="${1.4 / s}" stroke-dasharray="${3 / s} ${3 / s}"` : `fill="${DG_SOFA}"`;
    return `<g transform="scale(${s})">
      <rect x="-30" y="-28" width="60" height="16" rx="4" ${st}/>
      <rect x="-30" y="-14" width="60" height="10" rx="2" ${dashed ? st : `fill="${DG_SOFAD}"`}/>
      <rect x="-34" y="-21" width="9" height="18" rx="4" ${st}/><rect x="25" y="-21" width="9" height="18" rx="4" ${st}/>
      ${dashed ? '' : `<rect x="-29" y="-4" width="3" height="4" fill="${DG_INK}"/><rect x="26" y="-4" width="3" height="4" fill="${DG_INK}"/>`}
    </g>`;
  };
  // a ghost: the same pictogram, pale and translucent, fading out towards the feet (calm, no face)
  const DG_GHOST_GRAD = `<linearGradient id="dg-ghostfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
  const dgGhost = (id, s = 1) => `<mask id="${id}" maskUnits="userSpaceOnUse" x="-80" y="-100" width="160" height="110"><rect x="${-9 * s}" y="${-31 * s}" width="${18 * s}" height="${31 * s}" fill="url(#dg-ghostfade)"/></mask>
    <g mask="url(#${id})" opacity=".85">${fig(s, DG_GHOST)}</g>`;
  // a salt cellar (shaker) standing on (0,0)
  const dgSalt = (s = 1, dashed = false) => `<g transform="scale(${s})"${dashed ? ` fill="none" stroke="${DG_INK}" stroke-width="${1.2 / s}" stroke-dasharray="${2.5 / s} ${2.5 / s}"` : ''}>
    <path d="M-7 0 L-6 -16 H6 L7 0 Z" ${dashed ? '' : 'fill="#f3f1ea" stroke="#10171a" stroke-width="1"'}/>
    <path d="M-6 -16 Q-6 -24 0 -24 Q6 -24 6 -16 Z" ${dashed ? '' : 'fill="#b9b2a6" stroke="#10171a" stroke-width="1"'}/>
    ${dashed ? '' : '<circle cx="-2" cy="-20" r=".9" fill="#10171a"/><circle cx="2" cy="-20" r=".9" fill="#10171a"/><circle cy="-22" r=".9" fill="#10171a"/>'}
  </g>`;
  // a sitting cat, side view facing right, on (0,0)
  const dgCat = (s = 1, c = DG_INK) => `<g transform="scale(${s})" fill="${c}"><path d="M-8 -2 Q-19 -3 -16 -15" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/><ellipse cy="-10" rx="8.5" ry="10.5"/><circle cx="3.5" cy="-24" r="6"/><path d="M-1 -27 L0 -34 L4 -29 Z M4.5 -29 L8 -34.5 L9 -26.5 Z"/></g>`;
  // a dishwasher, door open with plates in the rack, on (0,0)
  const dgDish = () => `<rect x="-26" y="-58" width="52" height="46" rx="4" fill="#d9dcd6" stroke="${DG_INK}" stroke-width="1.6"/><rect x="-26" y="-58" width="52" height="8" rx="3" fill="#9aa4ad"/>
    <rect x="-20" y="-46" width="40" height="30" rx="2" fill="#5d666e"/>${[-13, -5, 3, 11].map((x) => `<ellipse cx="${x}" cy="-30" rx="3" ry="10" fill="#f3f1ea"/>`).join('')}<path d="M-20 -19 H20" stroke="#9aa4ad" stroke-width="1.4"/>
    <path d="M-26 -12 H26 L32 0 H-32 Z" fill="#c4c8c2" stroke="${DG_INK}" stroke-width="1.6" stroke-linejoin="round"/>`;
  // a TV on a video recorder, on (0,0)
  const dgVcr = () => `<rect x="-24" y="-60" width="48" height="36" rx="5" fill="${DG_INK}"/><rect x="-19" y="-55" width="38" height="26" rx="3" fill="#9fb6c8"/><path d="M-6 -60 L-12 -68 M6 -60 L12 -68" stroke="${DG_INK}" stroke-width="1.6" stroke-linecap="round"/>
    <rect x="-30" y="-20" width="60" height="18" rx="3" fill="#5d666e" stroke="${DG_INK}" stroke-width="1.6"/><rect x="-22" y="-14" width="26" height="4" rx="1.5" fill="${DG_INK}"/><circle cx="14" cy="-11" r="1.8" fill="#e05a4a"/><circle cx="21" cy="-11" r="1.8" fill="${DGL}"/>`;
  // a paper card pinned at the top (centre x, y), w × h, slight tilt; content drawn in card-local coords (0,0 = card centre)
  const dgCard = (x, y, w, h, rot, inner, pinC = DG) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="${-w / 2 + 2}" y="${-h / 2 + 3}" width="${w}" height="${h}" rx="3" fill="#000" opacity=".2"/><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="3" fill="${DG_PAPER}"/>${inner}${dgPin(0, -h / 2 + 7, pinC)}</g>`;
  // tiled bathroom wall with a floor, in a box
  const dgTiles = (x0, y0, x1, y1, floor) => {
    let d = '';
    for (let y = y0 + 16; y < floor; y += 16) d += `M${x0} ${y} H${x1} `;
    for (let x = x0 + 16; x < x1; x += 16) d += `M${x} ${y0} V${floor} `;
    return `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${floor - y0}" fill="#e3ebec"/><path d="${d}" stroke="#c3d0d4" stroke-width="1"/><rect x="${x0}" y="${floor}" width="${x1 - x0}" height="${y1 - floor}" fill="#b9c4c8"/>`;
  };
  // a white clawfoot bath standing on (x, y), 45 long × 17 high at s = 1 (same scale as dgFig / dgHorse)
  const dgTub = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22.5 -17 H22.5 Q22.5 -3.5 16.5 -3.5 H-16.5 Q-22.5 -3.5 -22.5 -17 Z" fill="#fff" stroke="${DG_INK}" stroke-width="${1.4 / s}" stroke-linejoin="round"/><path d="M-22.5 -17 H22.5" stroke="${DG_INK}" stroke-width="${2 / s}" stroke-linecap="round"/><path d="M-15 -3.5 L-17 0 M15 -3.5 L17 0" stroke="${DG_INK}" stroke-width="${2.2 / s}" stroke-linecap="round"/><path d="M18.5 -17 V-22 H15" fill="none" stroke="#9aa4ad" stroke-width="${2 / s}" stroke-linecap="round"/></g>`;

  const DIRK = [
    // 0 — hook (A): what does a horse in a bathroom have to do with a murder?
    {
      dur: 4.4, dark: true, caps: [{ at: 0, text: 'What does a *horse in a bathroom*' }, { at: 2.2, text: 'have to do with *a murder?*' }],
      svg: `
        ${T(180, 108, 12, 'WHAT DOES', { f: '#9aa4ad', w: 700, ls: 6, c: 'a', st: '--d:.1s' })}
        <g class="a pop box" style="--d:.3s">${dgCard(166, 212, 196, 120, -4, `
          <clipPath id="dg-h0"><rect x="-90" y="-46" width="180" height="98" rx="2"/></clipPath>
          <g clip-path="url(#dg-h0)">${dgTiles(-90, -46, 90, 52, 34)}${dgTub(52, 34, 1.05)}<g transform="translate(-30 34)">${dgHorse(1.05)}</g></g>`)}</g>
        ${T(180, 308, 14, 'A HORSE IN A BATHROOM', { f: '#fff', w: 800, ls: 1.2, c: 'a', st: '--d:.6s' })}
        ${T(180, 352, 12, 'HAVE TO DO WITH', { f: '#9aa4ad', w: 700, ls: 4, c: 'a', st: '--d:2.2s' })}
        <g class="a pop box" style="--d:2.4s">${dgCard(196, 432, 170, 78, 3, `<g transform="rotate(-7)"><rect x="-58" y="-14" width="116" height="34" rx="5" fill="none" stroke="var(--red)" stroke-width="3"/>${T(0, 12, 22, 'MURDER', { f: 'var(--red)', w: 800, ls: 3 })}</g>`)}</g>
        <path class="draw" pathLength="100" style="--len:100;--d:2.9s;--t:.7s" d="M162.3 159.1 C360 150 372 380 197.7 400" fill="none" stroke="${DG}" stroke-width="2.4" stroke-linecap="round"/>
        <g class="a" style="--d:3.5s">${dgPin(162.3, 159.1)}${dgPin(197.7, 400)}</g>`,
    },
    // 1 — cover
    {
      dur: 2.2, cap: 'Douglas Adams’s *Dirk Gently.*',
      svg: `
        <g class="a pop box" style="--d:.2s">
          <rect x="82" y="150" width="196" height="226" rx="7" fill="#fff" stroke="var(--border)" stroke-width="1.5"/>
          <rect x="93" y="161" width="174" height="204" rx="3" fill="#1d2433"/>
          ${T(180, 200, 16, 'DIRK GENTLY’S', { f: '#fff', w: 800, ls: 1.5 })}
          ${T(180, 222, 10, 'HOLISTIC', { f: DGL, w: 700, ls: 3 })}${T(180, 236, 9, 'DETECTIVE AGENCY', { f: DGL, w: 700, ls: 1.5 })}
          <path d="M118 300 Q149 318 180 268 M180 268 Q211 300 242 296" fill="none" stroke="${DG}" stroke-width="2"/>
          ${dgPin(118, 300, '#e05a4a')}${dgPin(180, 268)}${dgPin(242, 296, '#f3f1ea')}
          ${T(180, 352, 8, 'DOUGLAS ADAMS', { f: DG, ls: 3, w: 700 })}
        </g>`,
    },
    // 2 — the Electric Monk: a labour-saving device that believes things for you
    {
      dur: 4.6, caps: [{ at: 0, text: 'Meet the *Electric Monk,*' }, { at: 2.2, text: 'It *believes things* for you.' }],
      svg: `
        ${T(180, 112, 12, 'A LABOUR-SAVING DEVICE', { f: 'var(--ink-soft)', w: 700, ls: 3, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 28, 'ELECTRIC MONK', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <path class="a" style="--d:.3s" d="M24 340 H336" stroke="var(--ink-soft)" stroke-width="1.2"/>
        <g class="a" style="--d:.5s"><g transform="translate(70 340)">${dgDish()}</g></g>
        <g class="a" style="--d:.8s"><g transform="translate(180 340)">${dgVcr()}</g></g>
        ${pill(70, 376, 0, 0, '#6c7880', 'WASHES', { d: .7, sm: 1 })}
        ${pill(180, 376, 0, 0, '#6c7880', 'WATCHES', { d: 1.0, sm: 1 })}
        <g class="a pop box" style="--d:1.6s"><g transform="translate(292 340)">${dgMonk(2.1, DG_ROBE, DG_METAL, false, true)}</g></g>
        ${pill(290, 376, 0, 0, DGD, 'BELIEVES', { d: 2.4, pop: 1, sm: 1 })}
        ${T(70, 412, 9, 'DISHES', { f: 'var(--ink-soft)', w: 800, ls: 2, c: 'a', st: '--d:.9s' })}
        ${T(180, 412, 9, 'TELEVISION', { f: 'var(--ink-soft)', w: 800, ls: 2, c: 'a', st: '--d:1.2s' })}
        ${T(290, 412, 9, 'THINGS', { f: DGD, w: 800, ls: 2, c: 'a', st: '--d:2.6s' })}`,
    },
    // 3 — this one is faulty: it believes anything (the whole valley is pink)
    {
      dur: 4.2, dark: true, caps: [{ at: 0, text: 'This one is *faulty.*' }, { at: 2.0, text: 'It believes *anything at all.*' }],
      svg: (() => {
        const hills = (a, b) => `<path d="M0 404 Q70 352 150 384 T300 366 L360 376 V500 H0 Z" fill="${a}"/><path d="M0 446 Q100 412 200 438 T360 428 V500 H0 Z" fill="${b}"/>`;
        const rider = (h, m, r, rd, hd) => `<g transform="translate(166 486)">${dgHorse(2, h, m, h === DG_HORSE ? undefined : '#e2aec6')}<g transform="translate(2 -90)">${dgMonk(2, r, hd, true, false, rd)}</g><path d="M23 -101 Q52 -84 84 -90" fill="none" stroke="${DG_INK}" stroke-width="1.4"/></g>`;
        return `
        ${T(180, 112, 12, 'THIS ONE IS', { f: '#9aa4ad', w: 700, ls: 5, c: 'a', st: '--d:.1s' })}
        <g class="a pop box" style="--d:.3s">${T(180, 154, 34, 'FAULTY', { f: '#fff', w: 800, ls: 4 })}</g>
        <g class="a" style="--d:.4s">${hills('#3a414b', '#2e333b')}<path d="M0 500 H360" stroke="#59606c" stroke-width="1.4"/>${rider(DG_HORSE, DG_MANE, DG_ROBE, DG_ROBED, DG_METAL)}</g>
        <g class="a" style="--d:2.2s">${hills('#e7b3c8', '#d996b3')}${rider('#f6d3e2', DG_PINKD, '#9e4f74', '#7a3558', '#fbe6ee')}</g>
        ${pill(180, 250, 0, 0, DG_PINKD, 'IT BELIEVES ALL IS PINK', { d: 2.6, pop: 1 })}`;
      })(),
    },
    // 4 — Richard MacDuff dines at his old Cambridge college; a reading of Coleridge's Kubla Khan
    {
      dur: 4.6, dark: true, caps: [{ at: 0, text: '*Richard,* a programmer, dines at his old college,' }, { at: 2.2, text: 'where they read *Coleridge’s* Kubla Khan.' }],
      svg: `
        ${T(180, 112, 12, 'ST CEDD’S COLLEGE, CAMBRIDGE', { f: '#9aa4ad', w: 700, ls: 2, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 26, 'A COLLEGE DINNER', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.4s">${person(126, 376, 1.5, DG_RICH)}${person(234, 376, 1.5, DG_REG)}</g>
        <g class="a" style="--d:.3s"><rect x="30" y="406" width="300" height="8" fill="#e8e4dc"/><rect x="34" y="414" width="292" height="54" fill="#5a3f2a"/><path d="M34 440 H326" stroke="#4a3322" stroke-width="1.2"/></g>
        <g class="a" style="--d:.6s">${[90, 180, 270].map((x) => `<path d="M${x - 9} ${406} L${x - 6} ${398} H${x + 6} L${x + 9} 406 Z" fill="#c9a24a"/>${'<g class="glow">'}<circle cx="${x}" cy="${362}" r="12" fill="${DGL}" opacity=".18"/></g><rect x="${x - 2.2}" y="368" width="4.4" height="30" fill="#efe6d2"/><path d="M${x} 352 Q${x + 4} 360 ${x} 366 Q${x - 4} 360 ${x} 352 Z" fill="${DGL}"/>`).join('')}</g>
        ${pill(126, 494, 0, 0, DG_RICH, 'RICHARD', { d: .8, sm: 1 })}
        ${pill(234, 494, 0, 0, '#6b655c', 'REG', { d: 1.0, sm: 1 })}
        <g class="a pop box" style="--d:2.4s">${dgCard(180, 238, 168, 74, -2, `${T(0, 8, 17, 'KUBLA KHAN', { f: DG_INK, w: 800, ls: 2 })}${T(0, 26, 9, 'S. T. COLERIDGE', { f: '#6c7880', w: 800, ls: 2 })}`)}</g>`,
    },
    // 5 — Reg's trick: the salt cellar is simply gone
    {
      dur: 4.2, caps: [{ at: 0, text: 'His old professor, *Reg,*' }, { at: 2.0, text: 'does a trick that *can’t be done.*' }],
      svg: `
        ${T(180, 112, 12, 'AFTER DINNER', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 28, 'REG’S TRICK', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.3s">${person(96, 380, 1.6, DG_REG)}</g>
        <g class="a" style="--d:.3s"><rect x="24" y="410" width="312" height="8" fill="#f3f1ea" stroke="var(--ink-soft)" stroke-width="1"/><path d="M28 418 H332 V470 H28 Z" fill="#7a5a3c"/></g>
        <g class="a" style="--d:.5s"><g transform="translate(236 410)">${dgSalt(1.8, true)}</g></g>
        <g class="a" style="--d:.5s"><g class="fadeTo" style="animation-delay:1.5s;animation-duration:.5s"><g transform="translate(236 410)">${dgSalt(1.8)}</g></g></g>
        <g class="a" style="--d:1.9s">${[[-30, -40], [30, -40], [-36, -14], [36, -14], [0, -58]].map(([dx, dy]) => `<path d="M${236 + dx * .7} ${386 + dy * .7} L${236 + dx} ${386 + dy}" stroke="${DGD}" stroke-width="2" stroke-linecap="round"/>`).join('')}</g>
        ${pill(236, 320, 0, 0, DGD, 'GONE', { d: 2.1, pop: 1 })}
        <g class="a pop box" style="--d:2.6s">${T(180, 516, 26, 'IMPOSSIBLE', { f: 'var(--ink)', w: 800, ls: 3 })}</g>`,
    },
    // 6 — the signature: a sofa stuck on the stairs; Richard's simulations say it can't move and couldn't have got there
    {
      dur: 5.0, caps: [{ at: 0, text: 'A sofa is *stuck* on his stairs.' }, { at: 2.4, text: 'It *could never* have got there.' }],
      svg: (() => {
        // lower flight (40,500) → landing (208..336, 409); upper flight from the landing back up-left to the top landing (24..136, 318)
        let lo = 'M24 500 H40', up = 'M336 409 H304';
        for (let i = 0; i < 7; i++) lo += ` V${500 - (i + 1) * 13} H${40 + (i + 1) * 24}`;
        lo += ' H336 V500 Z';
        for (let i = 0; i < 7; i++) up += ` V${409 - (i + 1) * 13} H${304 - (i + 1) * 24}`;
        up += ' H24 V332 H136 L304 423 H336 Z';
        const X = (x, y) => `<path d="M${x - 6} ${y - 6} l12 12 m0 -12 l-12 12" stroke="var(--red)" stroke-width="3" stroke-linecap="round"/>`;
        return `
        ${T(180, 112, 12, 'ON RICHARD’S STAIRS', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        <g class="a pop box" style="--d:.2s">${T(180, 154, 36, 'STUCK', { f: 'var(--ink)', w: 800, ls: 4 })}</g>
        <g class="a" style="--d:.3s"><rect x="24" y="186" width="312" height="314" fill="#e9e2d2"/><path d="${up}" fill="#cfc6b4" stroke="${DG_INK}" stroke-width="1.6" stroke-linejoin="round"/><path d="${lo}" fill="#cfc6b4" stroke="${DG_INK}" stroke-width="1.6" stroke-linejoin="round"/><path d="M24 186 V500 M336 186 V500 M24 500 H336" stroke="${DG_INK}" stroke-width="2"/></g>
        <g class="a" style="--d:.6s"><g transform="translate(192 424) rotate(-30)">${dgSofa(1.5)}</g></g>
        <g class="a" style="--d:1.6s"><rect x="188" y="196" width="138" height="104" rx="5" fill="${DG_INK}"/>${T(257, 214, 9, 'SIMULATION', { f: DGL, w: 800, ls: 2 })}
          <path d="M200 290 L232 272 H262 L316 242" fill="none" stroke="#59606c" stroke-width="1.4"/>
          <g transform="translate(262 268) rotate(-20)">${dgSofa(.62, true, DGL)}</g></g>
        <g class="a" style="--d:2.1s"><path d="M244 256 L214 236" stroke="${DGL}" stroke-width="1.4" stroke-dasharray="3 3"/>${X(208, 232)}${T(236, 232, 8, 'UP', { f: '#c9cdd6', w: 800, ls: 1.5 })}</g>
        <g class="a" style="--d:2.6s"><path d="M246 280 L286 286" stroke="${DGL}" stroke-width="1.4" stroke-dasharray="3 3"/>${X(294, 287)}${T(302, 272, 8, 'DOWN', { f: '#c9cdd6', w: 800, ls: 1.5 })}</g>
        ${pill(180, 526, 0, 0, DG_SOFAD, 'CAN’T GO UP · CAN’T GO DOWN', { d: 3.2, pop: 1, sm: 1 })}`;
      })(),
    },
    // 7 — that night his boss Gordon Way is killed on a lonely road, and comes back as a ghost
    {
      dur: 5.0, dark: true, caps: [{ at: 0, text: 'That night his boss, *Gordon Way,* is killed…' }, { at: 2.4, text: '…and comes back as a *ghost.*' }],
      svg: `
        <defs>${DG_GHOST_GRAD}</defs>
        ${T(180, 112, 12, 'THAT NIGHT', { f: '#9aa4ad', w: 700, ls: 6, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 28, 'GORDON WAY', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.3s">
          ${[[40, 360, 1.2], [96, 372, .9], [318, 356, 1.3]].map(([x, y, s]) => `<path d="M${x} ${y - 70 * s} L${x + 22 * s} ${y} H${x - 22 * s} Z" fill="#1f262e"/><rect x="${x - 2.5}" y="${y}" width="5" height="${14 * s}" fill="#1f262e"/>`).join('')}
          <path d="M0 388 H360 V470 H0 Z" fill="#262c34"/><path d="M0 430 H360" stroke="#59606c" stroke-width="2" stroke-dasharray="14 12"/>
        </g>
        <g class="a" style="--d:.5s">
          <path d="M64 406 L8 390 V428 Z" fill="${DGL}" opacity=".16"/>
          <ellipse cx="158" cy="435" rx="100" ry="4" fill="#000" opacity=".35"/>
          <path d="M216 397 L232 361 L240 364 L225 398 Z" fill="#737c85" stroke="#10171a" stroke-width="1.4" stroke-linejoin="round"/>
          <path d="M62 422 V408 Q63 401 72 400 L118 396 L136 377 Q139 374 145 374 H194 Q200 374 204 378 L218 396 L248 398 Q254 399 254 406 V422 Z" fill="#8d969e" stroke="#10171a" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M219 397 L250 399 V404 L221 402 Z" fill="#10171a"/>
          <path d="M124 396 L139 380 H166 V396 Z M172 396 V380 H193 Q197 380 199 383 L209 396 Z" fill="#3b4a52"/>
          <path d="M66 407 H252" stroke="#d5dade" stroke-width="1" opacity=".7"/><path d="M169 380 V418" stroke="#10171a" stroke-width=".9" opacity=".6"/>
          <rect x="150" y="402" width="9" height="2.4" rx="1" fill="#10171a" opacity=".6"/><rect x="180" y="402" width="9" height="2.4" rx="1" fill="#10171a" opacity=".6"/>
          <rect x="58" y="414" width="18" height="6" rx="2" fill="#4a525a"/><rect x="242" y="414" width="15" height="6" rx="2" fill="#4a525a"/>
          <rect x="62" y="402" width="7" height="6" rx="1.5" fill="${DGL}"/><rect x="249" y="403" width="5" height="7" rx="1.5" fill="#e05a4a"/>
          ${[98, 218].map((x) => `<circle cx="${x}" cy="421" r="16" fill="#1b2026"/><circle cx="${x}" cy="421" r="13" fill="#10171a"/><circle cx="${x}" cy="421" r="6.5" fill="#8a939b"/><circle cx="${x}" cy="421" r="2" fill="#10171a"/>`).join('')}
        </g>
        <g class="a" style="--d:.7s"><g class="fadeTo" style="animation-delay:1.7s;animation-duration:.7s"><g transform="translate(294 434)">${fig(2.3, DG_GORDON)}<g transform="scale(2.3)"><path d="M0 -21 V-12" stroke="#c9cdd6" stroke-width=".9"/></g></g></g></g>
        <g class="a" style="--d:2.4s"><g class="squad" style="--tx:0px;--ty:-18px;animation-delay:2.4s;animation-duration:1.4s"><g transform="translate(294 434)"><circle cy="-36" r="30" fill="${DG_GHOST}" opacity=".1"/>${dgGhost('dg-gh7', 2.3)}</g></g></g>
        ${pill(294, 488, 0, 0, '#59606c', 'GHOST', { d: 3.0, pop: 1, sm: 1 })}`,
    },
    // 8 — there's a horse in Reg's bathroom, and Reg is not surprised
    {
      dur: 4.4, caps: [{ at: 0, text: 'There’s a *horse* in Reg’s bathroom.' }, { at: 2.2, text: 'Reg is *not* surprised.' }],
      svg: `
        ${T(180, 112, 12, 'IN REG’S BATHROOM', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        <g class="a pop box" style="--d:.2s">${T(180, 154, 36, 'A HORSE', { f: 'var(--ink)', w: 800, ls: 4 })}</g>
        <g class="a" style="--d:.3s">${dgTiles(24, 196, 336, 490, 456)}${dgTub(282, 458, 2.1)}</g>
        <g class="a pop box" style="--d:.7s"><g transform="translate(168 458)">${dgHorse(2.1)}</g></g>
        <g class="a" style="--d:1.4s"><g transform="translate(58 458)">${dgFig(2.1, DG_REG)}<g transform="scale(3.29)"><rect x="5.4" y="-12.6" width="3" height="2.6" rx=".6" fill="#fff" stroke="${DG_INK}" stroke-width=".35"/><path d="M8.4 -12 q1.3 .6 0 1.6" fill="none" stroke="${DG_INK}" stroke-width=".35"/></g></g></g>
        ${pill(58, 474, 0, 0, '#6b655c', 'REG', { d: 1.6, sm: 1 })}
        ${pill(110, 316, 0, 0, DGD, 'NOT SURPRISED', { d: 2.4, pop: 1 })}<path class="a" style="--d:2.5s" d="M64 329 L60 352" stroke="${DGD}" stroke-width="1.6" stroke-linecap="round"/>`,
    },
    // 9 — enter Dirk Gently, who mostly finds missing cats
    {
      dur: 4.4, caps: [{ at: 0, text: 'Enter *Dirk Gently,* private detective,' }, { at: 2.2, text: 'who mostly finds *missing cats.*' }],
      svg: `
        ${T(180, 112, 12, 'ENTER', { f: 'var(--ink-soft)', w: 700, ls: 6, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 28, 'THE DETECTIVE', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.3s">
          <rect x="20" y="184" width="320" height="330" fill="#d9cdb6"/><path d="M20 514 H340" stroke="${DG_INK}" stroke-width="1.6"/>
          <rect x="94" y="196" width="172" height="318" rx="3" fill="#6a4a30" stroke="#10171a" stroke-width="2"/>
          <rect x="110" y="212" width="140" height="120" rx="2" fill="#cfdbe0" stroke="#10171a" stroke-width="1.4"/>
          ${T(180, 252, 18, 'DIRK GENTLY', { f: DG_INK, w: 800, ls: 1.5 })}
          ${T(180, 274, 10, 'HOLISTIC', { f: DG_INK, w: 800, ls: 3 })}
          ${T(180, 290, 10, 'DETECTIVE AGENCY', { f: DG_INK, w: 800, ls: 2 })}
          <path d="M130 306 H230" stroke="${DG_INK}" stroke-width="1" opacity=".4"/>
          <circle cx="244" cy="388" r="6" fill="${DG}" stroke="#10171a" stroke-width="1.2"/>
        </g>
        <g class="a pop box" style="--d:2.3s">${dgCard(166, 412, 96, 108, -3, `${T(0, -22, 13, 'MISSING', { f: 'var(--red)', w: 800, ls: 2 })}<g transform="translate(-2 40)">${dgCat(1.6)}</g>`, '#e05a4a')}</g>`,
    },
    // 10 — the hero: his method, every oddity on one board, all connected by one thread
    {
      dur: 5.2, dark: true, caps: [{ at: 0, text: 'His method:' }, { at: 1.6, text: '*everything is connected.*' }],
      svg: (() => {
        const cards = [
          [96, 236, -4, 'MONK', `<g transform="translate(0 20)">${dgMonk(.74)}</g>`],
          [264, 228, 3, 'SOFA', `<g transform="translate(0 12) scale(.62)">${dgSofa(1)}</g>`],
          [96, 356, 2, 'POEM', `<rect x="-14" y="-12" width="28" height="30" rx="2" fill="#fff" stroke="${DG_INK}" stroke-width="1"/><path d="M-9 -5 H9 M-9 1 H9 M-9 7 H5" stroke="#9aa4ad" stroke-width="1.4"/>`],
          [264, 348, -3, 'TRICK', `<g transform="translate(0 18)">${dgSalt(1.1)}</g>`],
          [96, 476, 3, 'HORSE', `<g transform="translate(-6 20)">${dgHorse(.48)}</g>`],
          [264, 468, -2, 'GHOST', `<g transform="translate(0 18)"><rect x="-14" y="-34" width="28" height="36" fill="#3a414b"/>${dgGhost('dg-gh10', 1.1)}</g>`],
        ];
        const pins = cards.map(([x, y, r]) => [+(x + 32 * Math.sin(r * Math.PI / 180)).toFixed(1), +(y - 32 * Math.cos(r * Math.PI / 180)).toFixed(1)]);
        const links = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [0, 3], [2, 5], [1, 4]];
        return `
        <defs>${DG_GHOST_GRAD}</defs>
        ${T(180, 108, 12, 'DIRK’S METHOD', { f: '#9aa4ad', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 146, 24, 'ALL CONNECTED', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.2s"><rect x="24" y="174" width="312" height="350" rx="6" fill="#6b4f36"/><rect x="24" y="174" width="312" height="350" rx="6" fill="none" stroke="#3e2c1c" stroke-width="5"/></g>
        ${cards.map(([x, y, r, lab, ic], i) => `<g class="a pop box" style="--d:${(.4 + i * .15).toFixed(2)}s">${dgCard(x, y, 84, 78, r, `${ic}${T(0, 34, 9, lab, { f: DG_INK, w: 800, ls: 2 })}`)}</g>`).join('')}
        ${links.map(([a, b], k) => dgThread(pins[a][0], pins[a][1], pins[b][0], pins[b][1], (1.5 + k * .22).toFixed(2), .45, 10, DG, 2.2)).join('')}
        <g class="a" style="--d:1.5s">${pins.map(([x, y]) => dgPin(x, y)).join('')}</g>
        <g class="a" style="--d:3.6s"><g class="glow">${links.map(([a, b]) => `<path d="M${pins[a][0]} ${pins[a][1]} Q${(pins[a][0] + pins[b][0]) / 2} ${(pins[a][1] + pins[b][1]) / 2 + 10} ${pins[b][0]} ${pins[b][1]}" fill="none" stroke="${DGL}" stroke-width="4" opacity=".35" stroke-linecap="round"/>`).join('')}</g></g>`;
      })(),
    },
    // 11 — open question: who killed Gordon Way, and how does it all connect?
    {
      dur: 4.2, caps: [{ at: 0, text: '*Who* killed Gordon Way?' }, { at: 2.0, text: 'And how does it all *connect?*' }],
      svg: (() => {
        const ends = [[44, 214], [316, 206], [36, 470], [324, 478], [180, 196]];
        return `
        ${T(180, 112, 12, 'THE CASE', { f: 'var(--ink-soft)', w: 700, ls: 5, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 28, 'WHO DID IT?', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        ${ends.map(([x, y], k) => dgThread(x, y, 180, 296, (.6 + k * .2).toFixed(1), .5, 8, DGD, 2.2)).join('')}
        <g class="a" style="--d:.5s">${ends.map(([x, y]) => dgPin(x, y)).join('')}</g>
        <g class="a pop box" style="--d:.3s">${dgCard(180, 350, 136, 160, 0, `<path d="M-30 52 Q-30 14 0 14 Q30 14 30 52 M0 -2 m-17 0 a17 17 0 1 0 34 0 a17 17 0 1 0 -34 0" fill="none" stroke="${DG_INK}" stroke-width="1.8" stroke-dasharray="4 4"/><path d="M-30 52 H30" stroke="${DG_INK}" stroke-width="1.8" stroke-dasharray="4 4"/>`, 'var(--red)')}</g>
        ${pill(180, 466, 0, 0, 'var(--red)', 'SUSPECT: UNKNOWN', { d: 2.2, pop: 1 })}`;
      })(),
    },
    // 12 — wrap-up and closing question (Serkan's)
    {
      dur: 4.6, cap: 'Part whodunnit, part *ghost story.*',
      svg: `
        ${T(180, 124, 13, 'A HOLISTIC WHODUNNIT', { f: 'var(--accent)', ls: 4, w: 700, c: 'a' })}
        ${T(180, 170, 34, 'DIRK GENTLY', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        ${T(180, 198, 12, 'DOUGLAS ADAMS · 1987', { f: 'var(--ink-soft)', ls: 3, c: 'a', st: '--d:.45s' })}
        ${T(180, 270, 20, 'IF EVERYTHING', { f: 'var(--ink)', w: 800, ls: 1.5, c: 'a', st: '--d:1.0s' })}
        ${T(180, 300, 20, 'IS TRULY CONNECTED,', { f: 'var(--ink)', w: 800, ls: 1.5, c: 'a', st: '--d:1.3s' })}
        ${T(180, 346, 20, 'IS COINCIDENCE', { f: 'var(--ink)', w: 800, ls: 1.5, c: 'a', st: '--d:1.9s' })}
        ${T(180, 376, 20, 'JUST A PLAN', { f: 'var(--ink)', w: 800, ls: 1.5, c: 'a', st: '--d:2.2s' })}
        <g class="a pop box" style="--d:2.7s">${T(180, 414, 24, 'WE CAN’T SEE YET?', { f: 'var(--red)', w: 800, ls: 1.5 })}</g>
        <path class="draw" pathLength="100" style="--len:100;--d:3.0s;--t:.6s" d="M96 446 Q180 466 264 446" fill="none" stroke="${DG}" stroke-width="2.4" stroke-linecap="round"/>
        <g class="a" style="--d:3.0s">${dgPin(96, 446)}${dgPin(264, 446)}</g>`,
    },
  ];

  /* ---------- Project Hail Mary (Andy Weir, 2021) ---------- */

  const PH_A = '#e0663a', PH_L = '#ff9a6b', PH_D = '#a8401e', PH_SUN = '#ffb347', PH_HULL = '#e8e1d0', PH_INK = '#2b2f33', PH_CELL = '#15171c', PH_ICE = '#9fd3ff';
  // The Hail Mary: crew module and a ring at the nose, a fuel section with Astrophage hatches and two radiator panels, the drive at the stern.
  // Nose points right; origin is the middle; ~210 px long at s = 1.
  // o.fuel: true = hatches full (dark Astrophage, glowing core), a number = they fill one by one from that delay, falsy = empty. o.burn: exhaust glow (a number = its delay).
  const phShip = (x, y, s, o = {}) => {
    const hx = [-50, -26, -2];
    const hatch = (hxx) => `<circle cx="${hxx}" cy="0" r="6.5" fill="${PH_CELL}"/><circle cx="${hxx}" cy="0" r="2.6" fill="${PH_A}"/>`;
    const fuel = o.fuel === true ? hx.map(hatch).join('') : typeof o.fuel === 'number' ? hx.map((h, k) => `<g class="a pop box" style="--d:${(o.fuel + k * .25).toFixed(2)}s">${hatch(h)}</g>`).join('') : '';
    const flame = `<path class="glow" d="M-102 -8 L-130 0 L-102 8Z" fill="${PH_L}"/><path d="M-102 -4 L-116 0 L-102 4Z" fill="#fff3e6"/>`;
    const burn = o.burn === true ? flame : typeof o.burn === 'number' ? `<g class="a" style="--d:${o.burn}s">${flame}</g>` : '';
    const L = `stroke="${PH_INK}" stroke-width="1.6"`;
    const panel = (y0) => `<rect x="-58" y="${y0}" width="46" height="30" fill="#4f5d66" ${L}/><path d="M-43 ${y0} V${y0 + 30} M-28 ${y0} V${y0 + 30} M-58 ${y0 + 15} H-12" stroke="#8d9aa3" stroke-width="1"/>`;
    return `<g transform="translate(${x} ${y}) scale(${s})" stroke-linejoin="round">
      <defs><linearGradient id="ph-hull" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe4e8"/><stop offset=".55" stop-color="#b4bcc2"/><stop offset="1" stop-color="#7f8a92"/></linearGradient></defs>
      ${burn}
      ${panel(-46)}${panel(16)}
      <path d="M-86 -9 L-102 -15 V15 L-86 9Z" fill="${PH_INK}"/>
      <rect x="-88" y="-11" width="18" height="22" rx="2" fill="#6c7880" ${L}/>
      <rect x="-72" y="-15" width="100" height="30" rx="7" fill="url(#ph-hull)" ${L}/>
      <path d="M-66 -9 H22" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".45"/>
      ${hx.map((h) => `<circle cx="${h}" cy="0" r="6.5" fill="#8d979f" ${L}/>`).join('')}
      ${fuel}
      ${hx.map((h) => `<circle cx="${h}" cy="0" r="6.5" fill="none" ${L}/>`).join('')}
      <ellipse cx="44" cy="0" rx="9" ry="31" fill="none" stroke="${PH_INK}" stroke-width="8"/><ellipse cx="44" cy="0" rx="9" ry="31" fill="none" stroke="#c3cbd0" stroke-width="5"/>
      <rect x="26" y="-8" width="32" height="16" fill="#9aa4ab" ${L}/>
      <path d="M44 -31 A9 31 0 0 1 44 31" fill="none" stroke="${PH_INK}" stroke-width="8"/><path d="M44 -31 A9 31 0 0 1 44 31" fill="none" stroke="#c3cbd0" stroke-width="5"/>
      <path d="M56 -16 H84 Q106 -16 106 0 Q106 16 84 16 H56Z" fill="${PH_HULL}" ${L}/>
      <rect x="59" y="-16" width="6" height="32" fill="${PH_A}"/>
      ${[72, 82, 92].map((wx) => `<rect x="${wx}" y="-7" width="6" height="6" rx="1.2" fill="${PH_INK}"/>`).join('')}
      <path d="M56 -16 H84 Q106 -16 106 0 Q106 16 84 16 H56Z" fill="none" ${L}/>
    </g>`;
  };
  // The other ship: a long, pale, faceted xenonite crystal (after the film's concept art, minus the fins), with a pale blue drive. No windows.
  // Nose points right (flip with a negative s); ~270 px long at s = 1.
  const phBlip = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s} ${Math.abs(s)})" stroke-linejoin="round">
      <path class="glow" d="M-130 -6 L-152 0 L-130 6Z" fill="#bfe3ff"/>
      <path d="M-132 0 L-84 -26 L72 -26 L138 0Z" fill="#e4e0d6"/>
      <path d="M-132 0 L138 0 L72 26 L-84 26Z" fill="#a39d90"/>
      <path d="M-132 0 L-84 -10 L72 -10 L138 0 L72 10 L-84 10Z" fill="#c6c1b5"/>
      <path d="M-84 -26 V26 M72 -26 V26 M-84 -10 L72 -10 M-84 10 L72 10 M-30 -26 V26 M22 -26 V26" stroke="#3a3830" stroke-width="1" fill="none" opacity=".45"/>
      <path d="M-100 -15 L60 -21" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".5"/>
      <path d="M-132 0 L-84 -26 L72 -26 L138 0 L72 26 L-84 26Z" fill="none" stroke="#3a3830" stroke-width="1.8"/>
    </g>`;
  // Rocky as a plain silhouette: a big faceted stone carapace on five short, thick legs with rounded feet (three in front, two behind). No face. Feet at (0,0), ~66 px tall at s = 1.
  const phRocky = (s) => `<g transform="scale(${s})" stroke-linecap="round" stroke-linejoin="round" fill="none">
      <path d="M-18 -30 L-24 -6 M18 -30 L24 -6" stroke="#8a8076" stroke-width="10"/>
      <path d="M-36 -30 L-46 -6 M0 -28 L0 -6 M36 -30 L46 -6" stroke="#5a524a" stroke-width="12"/>
      ${[[-47, -5, '#5a524a'], [0, -5, '#5a524a'], [47, -5, '#5a524a']].map(([fx, fy, c]) => `<ellipse cx="${fx}" cy="${fy}" rx="9" ry="5" fill="${c}"/>`).join('')}
      <path d="M-48 -30 L-34 -58 L0 -68 L36 -58 L50 -30 Q0 -18 -48 -30Z" fill="#6e655c" stroke="${PH_INK}" stroke-width="1.8"/>
      <path d="M-34 -58 L-12 -40 L0 -68 M-12 -40 L36 -58 M-12 -40 L-6 -24 M36 -58 L20 -26" stroke="#8a8076" stroke-width="1.3"/>
      <path d="M-30 -54 L-4 -64" stroke="#fff" stroke-width="2.2" opacity=".28"/>
    </g>`;
  const phNote = (x, y, c, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><ellipse rx="5.4" ry="3.8" transform="rotate(-22)" fill="${c}"/><path d="M5 -1.5 V-20 L13 -15" stroke="${c}" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  const phCell = (x, y, r, op = .28) => `<circle cx="${x}" cy="${y}" r="${r + 4}" fill="${PH_A}" opacity="${op}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${PH_CELL}"/>`;
  // the Sun's output, falling 1 % in 9 years and 5 % in 20 (the book's projection): y = 220 at 100 %, 380 at 95 %
  const phOut = (t) => [50 + t * 13.6, 220 + 160 * (t / 20) ** 2];
  const PH_CURVE = 'M' + Array.from({ length: 21 }, (_, t) => phOut(t).map((v) => v.toFixed(1)).join(' ')).join(' L');
  const PH_STARS = [[200, 4.4], [40, 8.6], [125, 10.5], [250, 7.5], [80, 13], [165, 14], [10, 13.5], [215, 12]].map(([a, d]) => [180 + Math.cos(a * Math.PI / 180) * d * 10, 330 - Math.sin(a * Math.PI / 180) * d * 10]);
  const PH_CELLS = [[132, 262, 7], [170, 238, 6], [214, 258, 8], [252, 300, 6], [120, 322, 6], [162, 302, 8], [208, 322, 7], [240, 352, 6], [146, 364, 7], [190, 374, 6], [120, 384, 5], [184, 272, 5], [262, 262, 5]];

  const HAIL_MARY = [
    // 0 — hook (Serkan's pick B): the Sun is dying; Earth's last hope has amnesia
    {
      dur: 5.4, dark: true, caps: [{ at: 0, text: 'The Sun is *dying.*' }, { at: 2.2, text: 'Earth’s last hope…' }, { at: 3.6, text: '…has *amnesia.*' }],
      svg: `
        ${T(180, 132, 22, 'THE SUN IS DYING.', { f: '#fff', w: 800, ls: 1.5, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.4s"><g class="fadeTo"><circle cx="180" cy="240" r="72" fill="${PH_SUN}" opacity=".2"/></g></g>
        <circle class="a" style="--d:.4s" cx="180" cy="240" r="48" fill="${PH_SUN}"/>
        <g opacity=".6"><circle class="tint" cx="180" cy="240" r="49" fill="#1a1d24"/></g>
        ${T(180, 360, 18, 'EARTH’S LAST HOPE', { f: '#c9cdd6', w: 800, ls: 2, c: 'a', st: '--d:2.2s' })}
        <g class="a" style="--d:2.4s">${phShip(184, 422, .8, { fuel: true, burn: true })}</g>
        <g class="a pop box" style="--d:3.6s">${T(180, 500, 32, 'HAS AMNESIA.', { f: PH_L, w: 800, ls: 2 })}</g>`,
    },
    // 1 — cover
    {
      dur: 2.2, cap: 'Andy Weir’s *Project Hail Mary.*',
      svg: `
        <g class="a pop box" style="--d:.2s">
          <rect x="82" y="150" width="196" height="226" rx="7" fill="#fff" stroke="var(--border)" stroke-width="1.5"/>
          <rect x="93" y="161" width="174" height="204" rx="3" fill="#14161c"/>
          ${T(180, 194, 10, 'PROJECT', { f: PH_L, w: 800, ls: 4 })}
          ${T(180, 220, 22, 'HAIL MARY', { f: '#fff', w: 800, ls: 2 })}
          ${[[112, 252, 1.2], [246, 256, 1.6], [214, 318, 1], [120, 330, 1.1], [158, 248, .9]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".8"/>`).join('')}
          ${phShip(186, 288, .6, { fuel: true, burn: true })}
          ${T(180, 354, 8, 'ANDY WEIR', { f: PH_L, ls: 3, w: 700 })}
        </g>`,
    },
    // 2 — three sleep pods; only the middle one lights up
    {
      dur: 4.4, caps: [{ at: 0, text: 'Three crew went to sleep.' }, { at: 2.2, text: '*Only one* woke up.' }],
      svg: `
        ${T(180, 112, 12, 'DEEP SPACE', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 154, 30, 'WAKING UP', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        <path class="a" style="--d:.3s" d="M30 432 H330" stroke="var(--ink)" stroke-width="1.8"/>
        ${[90, 180, 270].map((cx, i) => `<g class="a" style="--d:${(.4 + i * .2).toFixed(1)}s">
          <rect x="${cx - 20}" y="420" width="40" height="12" fill="${PH_INK}"/>
          <rect x="${cx - 36}" y="238" width="72" height="184" rx="32" fill="${PH_HULL}" stroke="${PH_INK}" stroke-width="2"/>
          <rect x="${cx - 25}" y="266" width="50" height="124" rx="22" fill="#3e4f4d"/>
          <path d="M${cx - 17} 278 V306" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".18"/>
          <circle cx="${cx}" cy="252" r="5" fill="#a9b4bb" stroke="${PH_INK}" stroke-width="1.2"/>
        </g>`).join('')}
        <g class="a" style="--d:2.2s">
          <rect x="155" y="266" width="50" height="124" rx="22" fill="#ffe6d6"/>
          <g transform="translate(180 386)">${fig(3.8, PH_A)}</g>
          <circle class="glow" cx="180" cy="252" r="5" fill="${PH_A}" stroke="${PH_INK}" stroke-width="1.2"/>
        </g>
        ${pill(180, 474, 0, 0, PH_A, 'AWAKE', { d: 2.6, pop: 1 })}`,
    },
    // 3 — memories return: a name on a blank line, a chalkboard, a classroom
    {
      dur: 4.4, caps: [{ at: 0, text: 'Memories return *in pieces.*' }, { at: 2.2, text: 'He was a *science teacher.*' }],
      svg: `
        ${T(180, 112, 12, 'MEMORIES RETURN', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        <g class="a" style="--d:.2s"><rect x="40" y="136" width="280" height="186" rx="6" fill="#2f4a3f" stroke="#6b5a3e" stroke-width="6"/></g>
        ${T(62, 190, 15, 'NAME:', { f: '#eef2ea', w: 700, ls: 1, a: 'start', c: 'a', st: '--d:.4s' })}
        <path class="a" style="--d:.5s" d="M122 194 H300" stroke="#eef2ea" stroke-width="2" stroke-dasharray="6 6" opacity=".7"/>
        <g class="a pop box" style="--d:1.2s">${T(211, 187, 18, 'RYLAND GRACE', { f: '#fff', w: 800, ls: 1.5 })}</g>
        <g class="a" style="--d:2.2s" fill="none" stroke="#eef2ea" stroke-width="1.6">
          <ellipse cx="110" cy="264" rx="30" ry="10"/><ellipse cx="110" cy="264" rx="30" ry="10" transform="rotate(60 110 264)"/><ellipse cx="110" cy="264" rx="30" ry="10" transform="rotate(-60 110 264)"/>
          <circle cx="110" cy="264" r="3.5" fill="#eef2ea"/>
        </g>
        <g class="a" style="--d:2.4s">${T(240, 276, 26, 'H₂O', { f: '#eef2ea', w: 600 })}</g>
        <path class="a" style="--d:.3s" d="M30 460 H330" stroke="var(--ink-soft)" stroke-width="1.2"/>
        <g class="a" style="--d:2.2s"><g transform="translate(74 460)">${fig(2.8, PH_A)}</g></g>
        ${[170, 238, 306].map((x, i) => `<g class="a" style="--d:${(2.4 + i * .15).toFixed(2)}s"><g transform="translate(${x} 444)">${fig(1.7, 'var(--ink-soft)')}</g><rect x="${x - 24}" y="424" width="48" height="36" fill="#b08a5a"/><rect x="${x - 26}" y="420" width="52" height="6" rx="1.5" fill="#7a5a3c"/></g>`).join('')}
        ${pill(180, 500, 0, 0, PH_A, 'SCIENCE TEACHER', { d: 2.8, pop: 1 })}`,
    },
    // 4 — back home: the Sun's output curve bends down; an ice age follows
    {
      dur: 4.6, dark: true, caps: [{ at: 0, text: 'Back home, *the Sun is dimming.*' }, { at: 2.4, text: 'An *ice age* is coming.' }],
      svg: `
        ${T(180, 112, 12, 'BACK HOME', { f: '#9aa4ad', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 21, 'THE SUN IS DIMMING', { f: '#fff', w: 800, ls: 1.5, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.3s">
          <path d="M50 190 V396 H322" stroke="#6b7680" stroke-width="1.6" fill="none"/>
          <path d="M50 220 H322 M50 380 H322" stroke="#3a424b" stroke-width="1" stroke-dasharray="2 4"/>
          ${T(44, 224, 9, '100%', { f: '#9aa4ad', w: 800, a: 'end' })}${T(44, 384, 9, '95%', { f: '#9aa4ad', w: 800, a: 'end' })}
          ${T(58, 204, 9, 'SOLAR OUTPUT', { f: '#9aa4ad', w: 800, ls: 2, a: 'start' })}
          ${T(50, 414, 9, 'NOW', { f: '#9aa4ad', w: 800, ls: 2, a: 'start' })}${T(322, 414, 9, '+20 YEARS', { f: '#9aa4ad', w: 800, ls: 2, a: 'end' })}
        </g>
        <path class="draw" pathLength="100" style="--len:100;--d:.6s;--t:2s" d="${PH_CURVE}" fill="none" stroke="${PH_SUN}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <g class="a" style="--d:1.5s"><circle cx="172.4" cy="252.4" r="5" fill="${PH_SUN}"/><path d="M172.4 260 V294" stroke="${PH_SUN}" stroke-width="1.2" stroke-dasharray="2 3"/></g>
        ${pill(138, 310, 0, 0, PH_SUN, '−1% IN 9 YEARS', { d: 1.6, tf: '#2a1a06' })}
        <circle class="a" style="--d:2.6s" cx="322" cy="380" r="5" fill="${PH_SUN}"/>
        ${pill(206, 444, 0, 0, PH_SUN, '−5% IN 20 YEARS', { d: 2.7, tf: '#2a1a06' })}
        ${pill(180, 496, 0, 0, PH_ICE, 'ICE AGE', { d: 3.0, pop: 1, tf: '#1b2b38' })}`,
    },
    // 5 — the Petrova line (dark): a glowing infrared arc from the Sun's pole to Venus, with a stream of specks flowing along it
    {
      dur: 4.6, dark: true, caps: [{ at: 0, text: 'A faint *infrared line* appears,' }, { at: 2.3, text: 'running from *the Sun to Venus.*' }],
      svg: `
        <defs><linearGradient id="ph-pl" gradientUnits="userSpaceOnUse" x1="110" y1="374" x2="186" y2="300"><stop offset="0" stop-color="${PH_SUN}"/><stop offset="1" stop-color="${PH_A}"/></linearGradient></defs>
        ${T(180, 112, 12, 'A MYSTERY IN THE SKY', { f: '#9aa4ad', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 152, 24, 'THE PETROVA LINE', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.2s">${[[40, 210], [312, 200], [250, 470], [60, 520], [330, 430], [150, 220], [300, 520]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" fill="#fff" opacity=".5"/>`).join('')}</g>
        <g class="a" style="--d:.3s">
          <circle cx="110" cy="400" r="120" fill="none" stroke="#3a424b" stroke-width="1" stroke-dasharray="2 4"/>
          <path d="M175 221.5 A190 190 0 0 1 297.1 367" fill="none" stroke="#3a424b" stroke-width="1" stroke-dasharray="2 4"/>
          <circle cx="110" cy="400" r="46" fill="${PH_SUN}" opacity=".14"/><circle cx="110" cy="400" r="34" fill="${PH_SUN}" opacity=".22"/><circle cx="110" cy="400" r="26" fill="${PH_SUN}"/>
          <circle cx="282.2" cy="319.7" r="6" fill="#3f7f8c"/>
        </g>
        <g class="a" style="--d:.5s"><circle cx="190.3" cy="310.8" r="8" fill="#d9c48f"/></g>
        ${T(110, 452, 10, 'SUN', { f: PH_SUN, w: 800, ls: 2, c: 'a', st: '--d:.4s' })}
        ${T(206, 334, 10, 'VENUS', { f: '#d9c48f', w: 800, ls: 2, a: 'start', c: 'a', st: '--d:.6s' })}
        ${T(282, 344, 10, 'EARTH', { f: '#7fa9b2', w: 800, ls: 2, c: 'a', st: '--d:.4s' })}
        <g opacity=".22"><path class="draw" pathLength="100" style="--len:100;--d:.8s;--t:1.4s" d="M110 374 C98 286 166 246 186 302" fill="none" stroke="${PH_A}" stroke-width="14" stroke-linecap="round"/></g>
        <path class="draw" pathLength="100" style="--len:100;--d:.8s;--t:1.4s" d="M110 374 C98 286 166 246 186 302" fill="none" stroke="url(#ph-pl)" stroke-width="3" stroke-linecap="round"/>
        <path class="trailhead" pathLength="100" style="--d:2.1s;--t:2s" d="M110 374 C98 286 166 246 186 302" fill="none" stroke="#fff3e6" stroke-width="3.4" stroke-dasharray="1.2 7" stroke-linecap="round"/>
        ${T(160, 262, 10, 'INFRARED', { f: PH_L, w: 800, ls: 2, c: 'a', st: '--d:1.6s' })}
        <g class="a" style="--d:2.4s"><circle class="halo" cx="190.3" cy="310.8" r="10" fill="none" stroke="${PH_A}" stroke-width="2"/></g>`,
    },
    // 6 — Astrophage under the microscope: black cells with an infrared glow, jostling; it feeds on the Sun, so the Sun dims
    {
      dur: 4.4, caps: [{ at: 0, text: 'It’s alive: *Astrophage,*' }, { at: 2.2, text: 'a microbe that *feeds on the Sun.*' }],
      svg: `
        ${T(180, 112, 12, 'UNDER THE MICROSCOPE', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 154, 34, 'ASTROPHAGE', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.3s"><circle cx="180" cy="296" r="108" fill="#f6f1e4" stroke="var(--ink)" stroke-width="2.2"/><path d="M76 296 H284 M180 192 V400" stroke="var(--ink-soft)" stroke-width=".8" opacity=".45"/></g>
        ${PH_CELLS.map(([x, y, r], i) => `<g class="a" style="--d:${(.5 + i * .08).toFixed(2)}s"><g class="walk" style="--w:${(i * .37 % 2.2).toFixed(2)}s">${phCell(x, Math.round(296 + (y - 318) * .9), r)}</g></g>`).join('')}
        <g class="a" style="--d:.6s"><path d="M206 382 H236" stroke="var(--ink)" stroke-width="2"/>${T(221, 376, 8, '10 µm', { f: 'var(--ink-soft)', w: 800, ls: 1 })}</g>
        <g class="a" style="--d:2.2s"><circle cx="180" cy="790" r="330" fill="${PH_SUN}" opacity=".22"/><circle cx="180" cy="790" r="318" fill="${PH_SUN}"/></g>
        ${T(180, 506, 10, 'THE SUN’S SURFACE', { f: '#7a4a0e', w: 800, ls: 2, c: 'a', st: '--d:2.3s' })}
        ${Array.from({ length: 17 }, (_, k) => { const a = (-118 + k * 3.6) * Math.PI / 180, x = 180 + 318 * Math.cos(a), y = 790 + 318 * Math.sin(a) + 1; return `<g class="a" style="--d:${(2.4 + (k % 6) * .1 + Math.floor(k / 6) * .05).toFixed(2)}s">${phCell(x.toFixed(1), y.toFixed(1), 3.6, .35)}</g>`; }).join('')}
        ${pill(180, 432, 0, 0, PH_A, 'FEEDS ON THE SUN', { d: 2.9, pop: 1 })}`,
    },
    // 7 — star map: the nearby stars dim one after another; only Tau Ceti stays bright
    {
      dur: 4.6, dark: true, caps: [{ at: 0, text: 'Nearby stars are *dimming* too.' }, { at: 2.2, text: 'All but one: *Tau Ceti.*' }],
      svg: `
        ${T(180, 112, 12, 'OUR NEIGHBOURHOOD', { f: '#9aa4ad', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 26, 'NEARBY STARS', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.3s">
          ${[50, 100, 150].map((r) => `<circle cx="180" cy="330" r="${r}" fill="none" stroke="#3a424b" stroke-width="1" stroke-dasharray="2 4"/>`).join('')}
          ${[[50, '5 LY'], [100, '10 LY'], [150, '15 LY']].map(([r, t]) => `<text x="180" y="${330 - r + 3}" font-size="8" font-weight="800" letter-spacing="1.5" text-anchor="middle" fill="#6b7680" stroke="var(--dark)" stroke-width="4" paint-order="stroke">${t}</text>`).join('')}
          <circle cx="180" cy="330" r="6" fill="${PH_SUN}"/>${T(180, 350, 8, 'SUN', { f: PH_SUN, w: 800, ls: 2 })}
        </g>
        ${PH_STARS.map(([x, y], i) => `<g class="a" style="--d:${(.4 + i * .08).toFixed(2)}s"><g class="blink" style="--d:${(.6 + i * .08).toFixed(2)}s"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" fill="#fff"/></g></g>`).join('')}
        <g class="a" style="--d:.5s"><circle cx="283" cy="389.5" r="4.6" fill="#fff"/></g>
        <g class="a" style="--d:2.2s"><g opacity=".35"><circle class="glow" cx="283" cy="389.5" r="11" fill="${PH_L}"/></g><circle class="halo" cx="283" cy="389.5" r="8" fill="none" stroke="${PH_L}" stroke-width="2"/></g>
        ${pill(283, 424, 0, 0, PH_A, 'TAU CETI', { d: 2.4, pop: 1 })}
        ${T(283, 456, 9, '12 LIGHT-YEARS', { f: '#9aa4ad', w: 800, ls: 2, c: 'a', st: '--d:2.7s' })}`,
    },
    // 8 — the Hail Mary: its tanks fill with Astrophage; Sol to Tau Ceti, 12 light-years
    {
      dur: 4.6, caps: [{ at: 0, text: 'So Earth builds a ship' }, { at: 2.2, text: 'that *runs on Astrophage.*' }],
      svg: `
        ${T(180, 112, 12, 'THE SHIP', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 156, 38, 'HAIL MARY', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.4s">${phShip(176, 284, 1.4, { fuel: 2.2, burn: 3.0 })}</g>
        <g class="a" style="--d:2.7s"><path d="M173 296 V362" stroke="${PH_D}" stroke-width="1.4"/>${T(173, 378, 11, 'FUEL: ASTROPHAGE', { f: PH_D, w: 800, ls: 2 })}</g>
        <g class="a" style="--d:.8s">
          <path d="M56 440 H304" stroke="var(--ink-soft)" stroke-width="2.4" stroke-dasharray="1 7" stroke-linecap="round"/>
          <circle cx="48" cy="440" r="7" fill="${PH_SUN}"/><circle cx="312" cy="440" r="5" fill="${PH_SUN}" stroke="var(--ink)" stroke-width="1"/>
          ${T(48, 470, 9, 'SUN', { f: 'var(--ink)', w: 800, ls: 2 })}${T(312, 470, 9, 'TAU CETI', { f: 'var(--ink)', w: 800, ls: 2, a: 'end' })}
        </g>
        ${pill(180, 440, 0, 0, 'var(--ink)', '12 LIGHT-YEARS', { d: 3.0, pop: 1 })}`,
    },
    // 9 — the catch: fuel for one way only; four tiny probes will carry the answer home
    {
      dur: 4.6, dark: true, caps: [{ at: 0, text: 'Fuel for *one way* only.' }, { at: 2.3, text: 'Only *tiny probes* will fly back.' }],
      svg: `
        ${T(180, 112, 12, 'THE CATCH', { f: '#9aa4ad', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 152, 30, 'ONE WAY', { f: '#fff', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.2s">
          <circle cx="60" cy="330" r="18" fill="${PH_SUN}" opacity=".22"/><circle cx="60" cy="330" r="10" fill="${PH_SUN}"/>${T(60, 366, 9, 'HOME', { f: PH_SUN, w: 800, ls: 2 })}
          <circle cx="300" cy="330" r="14" fill="#fff2d6" opacity=".2"/><circle cx="300" cy="330" r="7" fill="#fff2d6"/>${T(300, 366, 9, 'TAU CETI', { f: '#fff2d6', w: 800, ls: 2 })}
        </g>
        <path class="draw" pathLength="100" style="--len:100;--d:.4s;--t:1.6s" d="M74 316 Q172 200 262 292" fill="none" stroke="${PH_L}" stroke-width="2.4" stroke-linecap="round"/>
        <g class="a" style="--d:.3s"><g class="sunpath" style="offset-path:path('M74 316 Q172 200 262 292');offset-rotate:auto;--t:1.6s;--d:.4s">${phShip(0, 0, .3, { fuel: true, burn: true })}</g></g>
        <g class="a" style="--d:1.2s"><path d="M286 344 Q180 452 74 344" fill="none" stroke="#6b7680" stroke-width="2" stroke-dasharray="3 6" stroke-linecap="round"/>${T(180, 366, 12, 'RETURN', { f: '#9aa4ad', w: 800, ls: 3 })}</g>
        <line class="strike" style="animation-delay:1.7s" x1="132" y1="362" x2="228" y2="362" stroke="var(--red)" stroke-width="4" stroke-linecap="round"/>
        ${[0, 1, 2, 3].map((k) => `<g class="a" style="--d:${(2.3 + k * .15).toFixed(2)}s"><g class="sunpath" style="offset-path:path('M286 344 Q180 452 74 344');offset-rotate:auto;--t:.9s;--d:${(2.3 + k * .15).toFixed(2)}s"><rect x="-8" y="-4" width="16" height="8" rx="4" fill="${PH_L}"/><circle cx="4" r="1.6" fill="#fff"/></g></g>`).join('')}
        ${pill(180, 482, 0, 0, PH_A, '4 PROBES HEAD HOME', { d: 2.6, pop: 1 })}`,
    },
    // 10 — arrival at Tau Ceti: another ship slides in
    {
      dur: 4.4, dark: true, caps: [{ at: 0, text: 'At Tau Ceti, he finds' }, { at: 2.0, text: '*another ship.*' }],
      svg: `
        ${T(180, 112, 12, 'TAU CETI', { f: '#9aa4ad', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 28, 'ARRIVAL', { f: '#fff', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.2s"><g opacity=".16"><circle class="glow" cx="66" cy="232" r="44" fill="#fff2d6"/></g><circle cx="66" cy="232" r="22" fill="#fff2d6"/></g>
        <path class="a" style="--d:.3s" d="M66 232 m-150 0 a150 150 0 0 0 300 0" fill="none" stroke="#3a424b" stroke-width="1" stroke-dasharray="2 4"/>
        <g class="a" style="--d:.4s">${phShip(126, 369, .7, { fuel: true })}</g>
        <g class="squad" style="--tx:-200px;--ty:0px;animation-delay:.5s;animation-duration:2s;animation-timing-function:ease-out">${phBlip(448, 446, -.72)}</g>
        ${pill(254, 524, 0, 0, '#8a857a', 'ANOTHER SHIP', { d: 2.2, pop: 1 })}`,
    },
    // 11 — first contact in the tunnel: a clear wall, two airs; Rocky speaks in music, Grace answers in words; open question
    {
      dur: 4.8, caps: [{ at: 0, text: 'No shared language. *Not even the same air.*' }, { at: 2.4, text: 'Can they *understand each other* in time?' }],
      svg: `
        ${T(180, 112, 12, 'A TUNNEL BETWEEN SHIPS', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 152, 28, 'FIRST CONTACT', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.3s">
          <path d="M70 188 H176 V442 H70 Q40 442 40 412 V218 Q40 188 70 188Z" fill="#e6ecef"/>
          <path d="M184 188 H290 Q320 188 320 218 V412 Q320 442 290 442 H184Z" fill="#efe2bf"/>
          <rect x="40" y="188" width="280" height="254" rx="30" fill="none" stroke="var(--ink)" stroke-width="1.8"/>
          <path d="M40 424 H320" stroke="var(--ink-soft)" stroke-width="1.2"/>
          ${T(108, 212, 9, 'HIS AIR', { f: 'var(--ink-soft)', w: 800, ls: 2 })}${T(252, 212, 9, 'AMMONIA', { f: 'var(--ink-soft)', w: 800, ls: 2 })}
        </g>
        <g class="a" style="--d:.5s"><rect x="175" y="188" width="10" height="254" fill="#bfe3ff" opacity=".85" stroke="#5a86a8" stroke-width="1.2"/></g>
        <g class="a" style="--d:.6s"><g transform="translate(110 424)">${fig(3, PH_A)}</g></g>
        <g class="a" style="--d:.8s"><g transform="translate(256 424)">${phRocky(.95)}</g></g>
        <g class="a pop box" style="--d:1.3s"><rect x="214" y="249" width="80" height="30" rx="15" fill="#5a524a"/>${phNote(240, 271, '#fff', .78)}${phNote(264, 268, '#fff', .78)}</g>
        ${pill(108, 264, 0, 0, PH_A, 'HELLO', { d: 2.5, pop: 1 })}
        ${T(180, 486, 14, 'MUSIC, MATHS AND A WALL', { f: 'var(--ink)', w: 800, ls: 1.5, c: 'a', st: '--d:2.9s' })}`,
    },
    // 12 — wrap-up and closing question (Serkan's, layout A)
    {
      dur: 4.8, cap: 'A funny, hopeful story of *science and friendship.*',
      svg: `
        ${T(180, 116, 11, 'HUGO AWARD FINALIST · 2022', { f: 'var(--accent)', ls: 2, w: 700, c: 'a' })}
        ${T(180, 146, 13, 'PROJECT', { f: 'var(--ink)', w: 800, ls: 4, c: 'a', st: '--d:.15s' })}
        ${T(180, 182, 34, 'HAIL MARY', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        ${T(180, 208, 12, 'ANDY WEIR · 2021', { f: 'var(--ink-soft)', ls: 3, c: 'a', st: '--d:.45s' })}
        ${T(180, 282, 19, 'IN THE DARKEST CORNER', { f: 'var(--ink)', w: 800, ls: 1.5, c: 'a', st: '--d:1.1s' })}
        ${T(180, 308, 19, 'OF THE UNIVERSE,', { f: 'var(--ink)', w: 800, ls: 1.5, c: 'a', st: '--d:1.4s' })}
        ${T(180, 352, 21, 'ARE CURIOSITY', { f: 'var(--ink)', w: 800, ls: 1.5, c: 'a', st: '--d:1.9s' })}
        ${T(180, 380, 21, 'AND FRIENDSHIP', { f: 'var(--ink)', w: 800, ls: 1.5, c: 'a', st: '--d:2.2s' })}
        <g class="a pop box" style="--d:2.7s">${T(180, 430, 32, 'ENOUGH?', { f: 'var(--red)', w: 800, ls: 2 })}</g>`,
    },
  ];

  /* ---------- Otherland: City of Golden Shadow (Tad Williams, 1996) ---------- */
  const OL_C = '#4fc3d9', OL_CD = '#2a8ea3', OL_G = '#e8b23a', OL_GL = '#ffd98a', OL_GD = '#a8741a',
    OL_R = '#c0603c', OL_X = '#a37a3c', OL_S = '#5a86a8', OL_P = '#6f7a4a', OL_O = '#7a5cc0', OL_N = '#141c2e';
  // the hero object: the golden city skyline (towers, stepped pyramid, domes), base centre at (x, y), ~210 × 120 at s = 1
  const olCity = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
    <g fill="${OL_GL}" opacity=".6">${[[-98, 16, 66], [-62, 14, 92], [-18, 10, 120], [30, 14, 108], [66, 16, 78], [88, 12, 56]].map(([tx, w, h]) => `<rect x="${tx}" y="${-h}" width="${w}" height="${h}"/><path d="M${tx} ${-h} L${tx + w / 2} ${-h - 12} L${tx + w} ${-h} Z"/>`).join('')}</g>
    <g fill="${OL_G}">
      ${[[60, 0], [48, 14], [36, 28], [24, 42]].map(([hw, yy]) => `<rect x="${-hw}" y="${-yy - 14}" width="${hw * 2}" height="14"/>`).join('')}
      <rect x="-12" y="-74" width="24" height="18"/>
      ${[-80, 78].map((cx) => `<rect x="${cx - 11}" y="-62" width="22" height="62"/><path d="M${cx - 11} -62 A11 11 0 0 1 ${cx + 11} -62 Z"/>`).join('')}
    </g>
    <path d="M-6 -74 V-62 M6 -74 V-62 M-24 -42 H24 M-36 -28 H36" stroke="${OL_GD}" stroke-width="1.4"/>
    <path d="M-105 0 V-12 H105 V0 Z" fill="${OL_GD}"/><path d="M-8 0 V-7 A8 8 0 0 1 8 -7 V0 Z" fill="#3a2a10"/>
  </g>`;
  // the Net: a perspective grid floor from the horizon (y0) to y1, vanishing at x = 180
  const olGrid = (y0, y1, c = OL_C, op = .55) => {
    let d = '';
    for (let i = -9; i <= 9; i++) d += `M180 ${y0} L${180 + i * 46} ${y1} `;
    [0.04, 0.1, 0.19, 0.31, 0.47, 0.68, 1].forEach((t) => { const yy = y0 + (y1 - y0) * t; d += `M0 ${yy.toFixed(1)} H360 `; });
    return `<path d="${d}" stroke="${c}" stroke-width="1" fill="none" opacity="${op}"/><path d="M0 ${y0} H360" stroke="${c}" stroke-width="1.6" opacity="${op + .2}"/>`;
  };
  // a pictogram person wearing a Net visor, feet at (x, y)
  const olUser = (x, y, s, c) => `<g transform="translate(${x} ${y})">${fig(s, c)}<rect x="${-5 * s}" y="${-28.2 * s}" width="${10 * s}" height="${3.8 * s}" rx="${1.8 * s}" fill="#1c2230"/><path d="M${-3.4 * s} ${-26.3 * s} H${3.4 * s}" stroke="${OL_C}" stroke-width="${0.9 * s}" stroke-linecap="round"/></g>`;
  // a patient asleep in a hospital bed (side view, head on the left, blanket up to the shoulders); origin at the floor under the headboard, ~170 wide at s = 1
  const olBed = (x, y, s, c, blanket) => { const w = (1.6 / s).toFixed(2); return `<g transform="translate(${x} ${y}) scale(${s})" stroke-linejoin="round">
    <path d="M6 0 V-66 M164 0 V-40" stroke="var(--ink)" stroke-width="${(4 / s).toFixed(2)}" stroke-linecap="round"/>
    <rect x="6" y="-44" width="158" height="12" rx="3" fill="#dfe6ea" stroke="var(--ink)" stroke-width="${w}"/>
    <ellipse cx="30" cy="-49" rx="19" ry="7" fill="#fff" stroke="var(--ink)" stroke-width="${w}"/>
    <circle cx="32" cy="-59" r="9" fill="${c}"/>
    <path d="M42 -44 V-55 Q42 -62 50 -62 H124 Q136 -62 142 -57 Q154 -62 160 -53 V-44 Z" fill="${blanket}" stroke="var(--ink)" stroke-width="${w}"/>
    <path d="M42 -55 Q42 -62 50 -62 H62 V-44 H42 Z" fill="#fff" stroke="var(--ink)" stroke-width="${w}"/>
  </g>`; };

  // a wireframe cube turning slowly about its vertical axis (tilted 25° towards the viewer), centre (cx, cy), half-size r
  const olCube = (cx, cy, r, c = OL_C) => {
    const V = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];
    const E = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
    const tl = 25 * Math.PI / 180, frames = [];
    for (let f = 0; f <= 36; f++) {
      const a = f / 36 * Math.PI * 2;
      const P = V.map(([x, y, z]) => { const x1 = x * Math.cos(a) + z * Math.sin(a), z1 = -x * Math.sin(a) + z * Math.cos(a); const y1 = y * Math.cos(tl) - z1 * Math.sin(tl); return [cx + x1 * r, cy + y1 * r]; });
      frames.push(E.map(([i, j]) => `M${P[i][0].toFixed(1)} ${P[i][1].toFixed(1)} L${P[j][0].toFixed(1)} ${P[j][1].toFixed(1)}`).join(' '));
    }
    return `<path d="${frames[0]}" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round"><animate attributeName="d" dur="7s" repeatCount="indefinite" values="${frames.join(';')}"/></path>`;
  };

  const OTHERLAND = [
    // 0 — hook (my pick B): the kids logged on, they never logged off; the golden city flickers up on the horizon
    {
      dur: 6.0, dark: true, caps: [{ at: 0, text: 'The kids *logged on.*' }, { at: 2.4, text: 'They *never logged off…*' }, { at: 4.2, text: '…and a *golden city* appears.' }],
      svg: `
        ${T(180, 122, 30, 'THE KIDS', { f: '#fff', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        <g class="a pop box" style="--d:.4s">${T(180, 160, 30, 'LOGGED ON.', { f: OL_C, w: 800, ls: 3 })}</g>
        <g class="a" style="--d:.4s">${olGrid(330, 470)}</g>
        <g style="animation:rr-spark .24s steps(2) 5 forwards;animation-delay:4.2s" class="spark">${olCity(180, 330, .9)}</g>
        ${[[110, .7], [180, .9], [250, 1.1]].map(([x, d]) => `<g class="a" style="--d:${d}s">${olUser(x, 452, 2, '#c9cdd6')}</g>`).join('')}
        ${[110, 180, 250].map((x, i) => `<path class="draw" pathLength="100" style="--len:100;--d:${(1.3 + i * .15).toFixed(2)}s;--t:.7s" d="M${x} 394 L180 334" stroke="${OL_C}" stroke-width="1.6" stroke-dasharray="2 4" fill="none"/>`).join('')}
        ${T(180, 508, 16, 'THEY NEVER', { f: '#c9cdd6', w: 800, ls: 2, c: 'a', st: '--d:2.4s' })}
        <g class="a pop box" style="--d:2.7s">${T(180, 540, 22, 'LOGGED OFF.', { f: OL_G, w: 800, ls: 2 })}</g>`,
    },
    // 1 — cover
    {
      dur: 2.2, cap: 'Tad Williams’s *City of Golden Shadow.*',
      svg: `
        <g class="a pop box" style="--d:.2s">
          <rect x="82" y="150" width="196" height="226" rx="7" fill="#fff" stroke="var(--border)" stroke-width="1.5"/>
          <rect x="93" y="161" width="174" height="204" rx="3" fill="${OL_N}"/>
          ${T(180, 200, 20, 'OTHERLAND', { f: '#fff', w: 800, ls: 2 })}
          ${T(180, 218, 8, 'CITY OF GOLDEN SHADOW', { f: OL_GL, w: 700, ls: 2 })}
          <svg x="93" y="161" width="174" height="204" viewBox="93 161 174 204">${olGrid(312, 365, OL_C, .45)}</svg>
          ${olCity(180, 312, .62)}
          ${T(180, 352, 8, 'TAD WILLIAMS', { f: OL_C, ls: 3, w: 700 })}
        </g>`,
    },
    // 2 — late 21st century: work, school and play all happen on the Net
    {
      dur: 4.2, caps: [{ at: 0, text: 'Late 21st century: *everyone* lives half online.' }, { at: 2.2, text: 'Work, school, play: *all on the Net.*' }],
      svg: `
        ${T(180, 112, 12, 'LATE 21ST CENTURY', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 30, 'LIFE ON THE NET', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.4s">
          <rect x="50" y="190" width="260" height="96" rx="12" fill="${OL_N}"/>
          <svg x="50" y="190" width="260" height="96" viewBox="50 190 260 96">${olGrid(222, 300, OL_C, .5)}</svg>
          ${T(180, 212, 10, 'THE NET', { f: OL_C, w: 800, ls: 4 })}
        </g>
        ${[[80, 'WORK', .7], [180, 'SCHOOL', .9], [280, 'PLAY', 1.1]].map(([x, lab, d]) => `
          <path class="draw" pathLength="100" style="--len:100;--d:${(d + .5).toFixed(1)}s;--t:.6s" d="M${x} 288 V384" stroke="${OL_CD}" stroke-width="1.8" stroke-dasharray="2 4" fill="none"/>
          <g class="a" style="--d:${d}s">${olUser(x, 470, 3, 'var(--ink)')}</g>
          ${pill(x, 500, 0, 0, OL_CD, lab, { d: 2.2 + (d - .7), pop: 1, sm: 1 })}`).join('')}
        <path class="a" style="--d:.5s" d="M30 470 H330" stroke="var(--ink-soft)" stroke-width="1.2"/>`,
    },
    // 3 — Renie Sulaweyo, a virtual-engineering teacher in Durban, raising her little brother Stephen
    {
      dur: 4.2, caps: [{ at: 0, text: '*Renie* teaches virtual engineering in Durban.' }, { at: 2.2, text: 'She’s raising her little brother, *Stephen.*' }],
      svg: `
        ${T(180, 112, 12, 'DURBAN, SOUTH AFRICA', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 28, 'RENIE SULAWEYO', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.4s">
          <rect x="34" y="196" width="170" height="112" rx="4" fill="#26322f" stroke="#10171a" stroke-width="2"/>
          ${olCube(119, 248, 22)}
          <path d="M60 296 H178" stroke="#6b8581" stroke-width="1"/>
        </g>
        ${T(119, 330, 9, 'VIRTUAL ENGINEERING', { f: 'var(--ink-soft)', w: 800, ls: 2, c: 'a', st: '--d:.6s' })}
        <path class="a" style="--d:.3s" d="M30 470 H330" stroke="var(--ink-soft)" stroke-width="1.2"/>
        <g class="a" style="--d:.6s"><g transform="translate(220 470)">${fig(3.6, OL_R)}</g></g>
        <g class="a" style="--d:2.2s"><g transform="translate(306 470)">${fig(2.3, OL_S)}</g></g>
        ${pill(214, 500, 0, 0, OL_R, 'RENIE', { d: .9, pop: 1, sm: 1 })}
        ${pill(310, 500, 0, 0, OL_S, 'STEPHEN', { d: 2.5, pop: 1, sm: 1 })}`,
    },
    // 4 — Stephen sneaks into Mister J's, a club on the Net that kids aren't allowed into
    {
      dur: 4.4, dark: true, caps: [{ at: 0, text: 'Stephen sneaks into *Mister J’s,*' }, { at: 2.2, text: 'a Net club *kids aren’t allowed in.*' }],
      svg: `
        ${T(180, 112, 12, 'A FORBIDDEN CORNER OF THE NET', { f: '#9aa4ad', w: 700, ls: 2.5, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 30, 'MISTER J’S', { f: '#fff', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.3s">${olGrid(440, 540, OL_C, .4)}</g>
        <g class="a" style="--d:.4s">
          <rect x="190" y="236" width="150" height="204" fill="#221a2e"/>
          <rect x="198" y="250" width="134" height="30" rx="4" fill="none" stroke="#d0507a" stroke-width="2"/>
          ${T(265, 271, 13, 'MISTER J’S', { f: '#f08aa8', w: 800, ls: 3 })}
          <rect x="236" y="336" width="58" height="104" fill="#0b0e15"/>
          <rect class="glow" x="236" y="336" width="58" height="104" fill="none" stroke="#d0507a" stroke-width="2.4"/>
        </g>
        <g class="squad" style="--tx:215px;--ty:0px;animation-duration:2.4s;animation-delay:.6s;animation-timing-function:ease-in-out"><g transform="translate(-30 0)">${olUser(80, 440, 2.4, OL_S)}</g></g>
        ${pill(110, 372, 0, 0, '#d0507a', 'NO KIDS ALLOWED', { d: 2.4, pop: 1, sm: 1 })}`,
    },
    // 5 — back in the real world he doesn't wake up; and other children are lying in comas too
    {
      dur: 4.4, caps: [{ at: 0, text: 'Stephen *doesn’t wake up.*' }, { at: 2.2, text: 'And he’s *not the only child.*' }],
      svg: `
        ${T(180, 112, 12, 'BACK IN THE REAL WORLD', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 28, 'A DEEP COMA', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.4s">
          ${olBed(52, 346, 1.15, OL_S, '#cfe0ea')}
        </g>
        <g class="a" style="--d:.6s">
          <rect x="254" y="216" width="76" height="58" rx="6" fill="#26322f" stroke="#10171a" stroke-width="2"/>
          <path d="M292 274 V346" stroke="var(--ink-soft)" stroke-width="2"/>
        </g>
        <path class="draw" pathLength="100" style="--len:100;--d:.9s;--t:1.4s" d="M260 248 H276 L281 236 L287 258 L292 248 H302 L307 236 L313 258 L318 248 H326" fill="none" stroke="#7fd39a" stroke-width="2" stroke-linejoin="round"/>
        <path class="a" style="--d:.3s" d="M30 346 H330" stroke="var(--ink-soft)" stroke-width="1.2"/>
        ${[0, 1, 2, 3, 4].map((i) => `<g class="a pop box" style="--d:${(2.3 + i * .18).toFixed(2)}s">${olBed(25 + i * 64, 458, .32, OL_S, '#cfe0ea')}</g>`).join('')}
        ${pill(180, 492, 0, 0, OL_CD, 'CHILDREN WHO NEVER WAKE', { d: 3.0, pop: 1, sm: 1 })}`,
    },
    // 6 — Renie teams up with her student !Xabbu; their only clue is one image recovered from Stephen's files
    {
      dur: 4.2, caps: [{ at: 0, text: 'Renie teams up with *!Xabbu,* her San student.' }, { at: 2.2, text: 'Their only clue: *one image* on Stephen’s files.' }],
      svg: `
        ${T(180, 112, 12, 'HER STUDENT', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 30, '!XABBU', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        <path class="a" style="--d:.3s" d="M30 470 H330" stroke="var(--ink-soft)" stroke-width="1.2"/>
        <g class="a" style="--d:.4s"><g transform="translate(60 470)">${fig(3.4, OL_R)}</g></g>
        <g class="a" style="--d:.7s"><g transform="translate(146 470)">${fig(3.2, OL_X)}</g></g>
        ${pill(58, 500, 0, 0, OL_R, 'RENIE', { d: .6, pop: 1, sm: 1 })}
        ${pill(150, 500, 0, 0, OL_X, '!XABBU', { d: .9, pop: 1, sm: 1 })}
        <g class="a" style="--d:1.6s">
          <rect x="190" y="276" width="140" height="110" rx="6" fill="#2b2f33"/><rect x="198" y="284" width="124" height="88" rx="2" fill="${OL_N}"/>
          <rect x="250" y="386" width="20" height="16" fill="#2b2f33"/><rect x="232" y="400" width="56" height="5" rx="2" fill="#2b2f33"/>
        </g>
        <g class="a" style="--d:2.3s"><svg x="198" y="284" width="124" height="88" viewBox="198 284 124 88">${olCity(260, 364, .52)}</svg></g>
        <g class="a" style="--d:2.3s">${T(260, 298, 8, 'FILE 1 OF 1', { f: OL_C, w: 800, ls: 2 })}</g>
        ${pill(260, 428, 0, 0, OL_GD, 'ONE CLUE', { d: 2.8, pop: 1, sm: 1 })}`,
    },
    // 7 — signature: the golden city, which no map of the Net shows
    {
      dur: 4.4, dark: true, caps: [{ at: 0, text: 'A *golden city* no one has seen,' }, { at: 2.2, text: 'and *no map of the Net* shows it.' }],
      svg: `
        ${T(180, 112, 12, 'THE ONLY CLUE', { f: '#9aa4ad', w: 700, ls: 5, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 30, 'A CITY OF GOLD', { f: OL_GL, w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.3s">${olGrid(420, 540, OL_C, .4)}</g>
        <g class="land" style="--d:.5s">${olCity(180, 420, 1.25)}</g>
        <g class="a" style="--d:1.6s" fill="none" stroke="${OL_C}" stroke-width="2.2" stroke-linecap="round">
          <path d="M30 220 V196 H54 M306 196 H330 V220 M30 416 V440 H54 M306 440 H330 V416"/>
        </g>
        ${pill(180, 476, 0, 0, OL_GD, 'NOT ON ANY MAP', { d: 2.4, pop: 1 })}`,
    },
    // 8 — meanwhile Paul, a soldier in a First World War trench, can't remember how he got there; a golden feather drifts down
    {
      dur: 4.6, dark: true, caps: [{ at: 0, text: 'Elsewhere, a soldier in *a war long over*' }, { at: 2.2, text: 'can’t remember *how he got there.*' }],
      svg: `
        ${T(180, 112, 12, 'MEANWHILE', { f: '#9aa4ad', w: 700, ls: 6, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 28, 'PAUL JONAS', { f: '#fff', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.3s">
          <path d="M-10 330 H112 L126 470 H236 L250 330 H370 V560 H-10 Z" fill="#3b3226"/>
          ${[0, 1, 2, 3, 4].map((i) => `<rect x="${-4 + i * 23}" y="${318}" width="24" height="13" rx="6" fill="#6b5e44" stroke="#2a2218" stroke-width="1"/>`).join('')}
          ${[0, 1, 2, 3, 4].map((i) => `<rect x="${252 + i * 23}" y="${318}" width="24" height="13" rx="6" fill="#6b5e44" stroke="#2a2218" stroke-width="1"/>`).join('')}
          <path d="M126 470 H236" stroke="#6b5e44" stroke-width="5"/>
          <path d="M20 318 V292 M90 318 V292 M276 318 V292 M346 318 V292" stroke="#59606c" stroke-width="2"/>
          <path d="M20 298 L34 290 L48 300 L62 290 L76 300 L90 294 M276 298 L290 290 L304 300 L318 290 L332 300 L346 294" fill="none" stroke="#8a919c" stroke-width="1.4"/>
        </g>
        <g class="a" style="--d:.6s"><g transform="translate(166 466)">${fig(3.2, OL_P)}<path d="M-9.5 -94 Q0 -110 9.5 -94 Z M-14 -94 H14" fill="#4c5434" stroke="#4c5434" stroke-width="2.4" stroke-linecap="round"/></g></g>
        <g class="squad" style="--tx:-80px;--ty:174px;animation-duration:2.4s;animation-delay:1.4s;animation-timing-function:linear"><g transform="translate(270 210)"><g class="sway" style="--d:1.4s">
          <g class="glow"><path d="M0 -20 Q9 -6 0 18 Q-9 -6 0 -20 Z" fill="${OL_GL}"/><path d="M0 -14 V24" stroke="${OL_GD}" stroke-width="1.2"/></g>
        </g></g></g>
        ${pill(180, 508, 0, 0, OL_P, 'WHERE AM I?', { d: 2.6, pop: 1 })}`,
    },
    // 9 — Orlando: too ill to leave his bed; online he is Thargor the barbarian
    {
      dur: 4.6, caps: [{ at: 0, text: '*Orlando* is too ill to leave his bed.' }, { at: 2.2, text: 'Online, he’s *Thargor the barbarian.*' }],
      svg: `
        ${T(180, 112, 12, 'ORLANDO GARDINER', { f: 'var(--ink-soft)', w: 700, ls: 4, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 30, 'TWO LIVES', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.4s">
          <rect x="20" y="186" width="154" height="300" rx="10" fill="#f0e6cc" stroke="var(--ink)" stroke-width="1.4"/>
          ${olBed(34, 420, .74, OL_O, '#d9cdee')}
          <path d="M28 420 H166" stroke="var(--ink-soft)" stroke-width="1.2"/>
          ${T(97, 466, 9, 'REAL WORLD', { f: 'var(--ink-soft)', w: 800, ls: 2 })}
        </g>
        <g class="a" style="--d:1.8s">
          <rect x="186" y="186" width="154" height="300" rx="10" fill="#1f2a24"/>
          <path d="M186 400 Q230 360 270 384 T340 372 V476 Q340 486 330 486 H196 Q186 486 186 476 Z" fill="#33452f"/>
          <path d="M226 230 l8 -14 l8 14 Z M262 236 l10 -18 l10 18 Z M300 228 l7 -12 l7 12 Z" fill="#3e5238"/>
          <g transform="translate(262 386)">
            <path d="M13.15 -80.03 L18.85 -75.97 L-19.15 -22.97 L-26.6 -18.5 L-24.85 -27.03 Z" fill="#e4e9ee" stroke="#10171a" stroke-width="1.4" stroke-linejoin="round"/>
            <path d="M16 -78 L24.1 -89.4" stroke="#5a3e1c" stroke-width="4.2" stroke-linecap="round"/><circle cx="25.4" cy="-91.2" r="3" fill="#c9a35a"/>
            <path d="M8.7 -83.2 L23.3 -72.8" stroke="#c9a35a" stroke-width="4.4" stroke-linecap="round"/>
            ${fig(3.6, OL_O)}<path d="M12 -70 L-12 -36" stroke="#5a3e1c" stroke-width="3.6" stroke-linecap="round"/><circle cx="28" cy="-44" r="20" fill="#7a5a3c" stroke="#c9a35a" stroke-width="3"/><circle cx="28" cy="-44" r="20" fill="none" stroke="#10171a" stroke-width="1.2"/><circle cx="28" cy="-44" r="5.5" fill="#cfd6dc" stroke="#10171a" stroke-width="1"/></g>
          ${T(263, 466, 9, 'MIDDLE COUNTRY', { f: '#c9cdd6', w: 800, ls: 2 })}
        </g>
        ${pill(97, 214, 0, 0, OL_O, 'ORLANDO', { d: .8, pop: 1, sm: 1 })}
        ${pill(263, 214, 0, 0, OL_O, 'THARGOR', { d: 2.4, pop: 1, sm: 1 })}`,
    },
    // 10 — who built the city: the Grail Brotherhood, the world's richest people, on a private network
    {
      dur: 4.4, dark: true, caps: [{ at: 0, text: 'The city lies in *Otherland,* a private Net' }, { at: 2.2, text: 'built by *the richest people on Earth.*' }],
      svg: `
        ${T(180, 112, 12, 'WHO BUILT IT?', { f: '#9aa4ad', w: 700, ls: 5, c: 'a', st: '--d:.1s' })}
        ${T(180, 146, 24, 'THE GRAIL', { f: '#fff', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        ${T(180, 176, 24, 'BROTHERHOOD', { f: '#fff', w: 800, ls: 3, c: 'a', st: '--d:.3s' })}
        <g class="a" style="--d:.4s"><circle cx="180" cy="328" r="104" fill="${OL_N}"/></g>
        <g class="a" style="--d:.6s">${olCity(180, 360, .78)}</g>
        <circle class="draw" pathLength="100" style="--len:100;--d:.8s;--t:1.2s" cx="180" cy="328" r="104" fill="none" stroke="${OL_G}" stroke-width="3" transform="rotate(-90 180 328)"/>
        <g class="a pop box" style="--d:1.9s"><g transform="translate(180 224)">
          <rect x="-15" y="-6" width="30" height="24" rx="4" fill="${OL_G}" stroke="#10171a" stroke-width="1.6"/>
          <path d="M-9 -6 V-13 A9 9 0 0 1 9 -13 V-6" fill="none" stroke="${OL_G}" stroke-width="4"/><circle cy="5" r="3" fill="#10171a"/></g></g>
        ${[40, 74, 286, 320].map((x, i) => `<g class="a" style="--d:${(1.2 + i * .1).toFixed(1)}s"><g transform="translate(${x} 456)">${fig(1.8, '#59606c')}</g></g>`).join('')}
        ${pill(180, 476, 0, 0, OL_GD, 'THE RICHEST PEOPLE ON EARTH', { d: 2.4, pop: 1, sm: 1 })}`,
    },
    // 11 — breaking in: they reach the golden city inside Otherland, and it is real; two tiny figures before its gate
    {
      dur: 4.6, dark: true, caps: [{ at: 0, text: 'Renie and !Xabbu break into *Otherland,*' }, { at: 2.2, text: 'and the golden city is *real.*' }],
      svg: `
        ${T(180, 112, 12, 'BREAKING IN', { f: '#9aa4ad', w: 700, ls: 5, c: 'a', st: '--d:.1s' })}
        ${T(180, 150, 30, 'OTHERLAND', { f: OL_GL, w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        <g class="a" style="--d:.3s">${olGrid(380, 520, OL_C, .35)}</g>
        <g class="land" style="--d:.4s">${olCity(180, 380, 1.4)}</g>
        <g class="a" style="--d:2.2s"><path d="M168 380 H192 L232 520 H128 Z" fill="${OL_G}" opacity=".28"/><path d="M168.8 380 V370.2 A11.2 11.2 0 0 1 191.2 370.2 V380 Z" fill="${OL_GL}"/></g>
        <g class="squad" style="--tx:0px;--ty:-34px;animation-duration:2.6s;animation-delay:.9s;animation-timing-function:ease-out"><g transform="translate(0 34)">
          <g class="a" style="--d:.9s"><g transform="translate(168 470)">${fig(1.5, OL_R)}</g><g transform="translate(192 470)">${fig(1.45, OL_X)}</g></g>
        </g></g>
        ${pill(180, 540, 0, 0, OL_GD, 'IT’S REAL', { d: 2.6, pop: 1, sm: 1 })}`,
    },
    // 12 — wrap-up and closing question (Serkan's, version A)
    {
      dur: 4.8, cap: 'A novel about *the worlds we build,* and who owns them.',
      svg: `
        ${T(180, 124, 11, 'OTHERLAND · BOOK ONE', { f: 'var(--accent)', ls: 3, w: 700, c: 'a' })}
        ${T(180, 160, 22, 'CITY OF', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.15s' })}
        ${T(180, 194, 28, 'GOLDEN SHADOW', { f: 'var(--ink)', w: 800, ls: 2, c: 'a', st: '--d:.2s' })}
        ${T(180, 220, 12, 'TAD WILLIAMS · 1996', { f: 'var(--ink-soft)', ls: 3, c: 'a', st: '--d:.45s' })}
        ${T(180, 280, 18, 'IF YOU COULD BUILD', { f: 'var(--ink)', w: 800, ls: 1.2, c: 'a', st: '--d:1.0s' })}
        ${T(180, 306, 18, 'ANYTHING IN AN', { f: 'var(--ink)', w: 800, ls: 1.2, c: 'a', st: '--d:1.25s' })}
        ${T(180, 332, 18, 'ENDLESS VIRTUAL WORLD,', { f: 'var(--ink)', w: 800, ls: 1.2, c: 'a', st: '--d:1.5s' })}
        ${T(180, 376, 18, 'WHAT WOULD BRING YOU', { f: 'var(--ink)', w: 800, ls: 1.2, c: 'a', st: '--d:2.0s' })}
        <g class="a pop box" style="--d:2.5s">${T(180, 412, 19, 'BACK TO THE REAL ONE?', { f: 'var(--red)', w: 800, ls: 1.2 })}</g>`,
    },
  ];

  /* ---------- engine ---------- */
  function initReel(root, SCENES) {
  const stage = root.querySelector('.stage');
  const progress = root.querySelector('.progress');
  const toggleBtn = root.querySelector('[data-reel-toggle]');
  const replayBtn = root.querySelector('[data-reel-replay]');
  const els = [];
  const bars = [];

  SCENES.forEach((s, i) => {
    const el = document.createElement('div');
    el.className = 'scene' + (s.dark ? ' dark' : '');
    const caps = s.caps || [{ at: 0, text: s.cap }];
    const capHtml = caps.map((c, ci) => {
      const end = ci + 1 < caps.length ? caps[ci + 1].at : s.dur;
      let hl = false, idx = 0;
      const words = c.text.split(/\s+/).map((w) => {
        if (w.startsWith('*')) hl = true;
        const clean = w.replace(/\*/g, '');
        const cls = hl ? ' class="hl"' : '';
        if (w.endsWith('*')) hl = false;
        return `<span${cls} style="--i:${idx++}">${clean}</span>`;
      }).join('');
      return `<div class="cap" style="--at:${c.at}s;--len:${(end - c.at).toFixed(2)}s" role="text" aria-label="${c.text.replace(/\*/g, '')}">${words}</div>`;
    }).join('');
    el.innerHTML = `<svg viewBox="0 0 360 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s.svg}</svg>${capHtml}`;
    stage.appendChild(el);
    els.push(el);

    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', `Scene ${i + 1}`);
    b.innerHTML = '<i></i>';
    b.addEventListener('click', () => seek(i));
    progress.appendChild(b);
    bars.push(b.firstChild);
  });

  const starts = [];
  let total = 0;
  SCENES.forEach((s) => { starts.push(total); total += s.dur; });

  let t = 0, current = -1, playing = false, visible = false, raf = 0, last = 0;

  function enter(i) {
    els.forEach((el, k) => { if (k !== i) el.classList.remove('active'); });
    const el = els[i];
    el.classList.remove('active');
    void el.offsetWidth;
    el.classList.add('active');
    current = i;
  }
  function seek(i) { t = starts[i]; enter(i); render(); }
  function setPlaying(p) {
    playing = p;
    stage.classList.toggle('paused', !p);
    toggleBtn.classList.toggle('is-paused', !p);
    toggleBtn.setAttribute('aria-label', p ? 'Pause' : 'Play');
  }
  function render() {
    let i = starts.length - 1;
    while (i > 0 && starts[i] > t) i--;
    if (i !== current) enter(i);
    bars.forEach((b, k) => {
      const p = k < i ? 1 : k > i ? 0 : (t - starts[k]) / SCENES[k].dur;
      b.style.transform = `scaleX(${Math.min(1, Math.max(0, p))})`;
    });
  }
  function frame(now) {
    // rAF's timestamp can be slightly older than the performance.now() taken in startLoop(), so clamp dt at 0:
    // a negative dt pushed t below 0, render() then looked up scene -1 and threw, freezing the reel.
    const dt = Math.max(0, Math.min(0.25, (now - last) / 1000));
    last = now;
    if (playing) {
      t += dt;
      if (t >= total) { t = 0; current = -1; }
    }
    render();
    raf = requestAnimationFrame(frame);
  }
  function startLoop() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function stopLoop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }

  // Play only while the reel is on screen and the tab is visible.
  let wantPlay = true;
  function sync() {
    const on = visible && !document.hidden;
    if (on) startLoop(); else stopLoop();
    setPlaying(on && wantPlay);
  }
  new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    sync();
  }, { threshold: 0 }).observe(stage);
  document.addEventListener('visibilitychange', sync);

  const userToggle = () => { wantPlay = !playing; sync(); };
  toggleBtn.addEventListener('click', userToggle);
  replayBtn.addEventListener('click', () => { wantPlay = true; seek(0); sync(); });
  // The Reading page's book picker restarts a reel when it is chosen.
  root.addEventListener('reel:restart', () => { wantPlay = true; seek(0); sync(); });
  root.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); seek(Math.min(SCENES.length - 1, current + 1)); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); seek(Math.max(0, current - 1)); }
    else if (e.key === ' ' && e.target === stage) { e.preventDefault(); userToggle(); }
  });

  setPlaying(false);
  seek(0);
  }

  const BOOKS = { 'red-rising': RED_RISING, 'status-civilization': STATUS_CIV, 'demolished-man': DEMOLISHED, 'tiger-tiger': TIGER, 'wizard-of-earthsea': EARTHSEA, neuromancer: NEUROMANCER, 'rendezvous-with-rama': RAMA, 'stainless-steel-rat': STEEL_RAT, mistborn: MISTBORN, ubik: UBIK, 'the-dispossessed': DISPOSSESSED, 'three-body-problem': THREEBODY, 'midnight-library': MIDNIGHT, neverwhere: NEVERWHERE, 'end-of-eternity': ETERNITY, wool: WOOL, 'dirk-gently': DIRK, 'project-hail-mary': HAIL_MARY, 'city-of-golden-shadow': OTHERLAND };
  document.querySelectorAll('.reel[data-reel]').forEach((root) => {
    if (BOOKS[root.dataset.reel]) initReel(root, BOOKS[root.dataset.reel]);
  });
})();
