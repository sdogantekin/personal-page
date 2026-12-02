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
  const pill = (x, y, w, h, fill, txt, o = {}) =>
    `<g class="a ${o.pop ? 'pop box' : ''}" style="--d:${o.d || 0}s"><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="${fill}"/>${T(x, y + 4.2, o.fs || 12, txt, { f: o.tf || '#fff', w: 700, ls: 1.4 })}</g>`;

  /* ---- scene helpers ---- */
  const MARS = 'oklch(84% .07 45)';

  // Mars surface city: a big planet arc with a skyline following the curve.
  function cityscape() {
    const CX = 180, CY = 580, R = 320;
    const sy = (x) => CY - Math.sqrt(R * R - (x - CX) ** 2);
    const blds = [[48, 26], [70, 44], [92, 30], [114, 58], [138, 36], [160, 70], [200, 70], [222, 36], [246, 58], [268, 30], [290, 44], [312, 26]];
    let out = '';
    blds.forEach(([x, h], i) => {
      const base = sy(x);
      const w = 15;
      const d = (0.5 + i * 0.1).toFixed(2);
      let win = '';
      for (let k = 0; k < Math.floor(h / 12); k++) win += `<rect x="${x - 3.5}" y="${base - h + 8 + k * 11}" width="2.6" height="3.4" fill="#fff6d6"/><rect x="${x + 1.5}" y="${base - h + 8 + k * 11}" width="2.6" height="3.4" fill="#fff6d6"/>`;
      out += `<g class="bld" style="--d:${d}s"><rect x="${x - w / 2}" y="${base - h}" width="${w}" height="${h + 3}" rx="2" fill="#e2b24a" stroke="#a97f22"/>${win}${i % 3 === 0 ? `<line x1="${x}" y1="${base - h}" x2="${x}" y2="${base - h - 12}" stroke="#a97f22" stroke-width="1.6"/>` : ''}</g>`;
    });
    // glass domes between towers
    [[104, 12], [180, 17], [256, 12]].forEach(([x, r], i) => {
      const base = sy(x);
      out += `<g class="bld" style="--d:${1.5 + i * .15}s"><path d="M${x - r} ${base + 2} A${r} ${r} 0 0 1 ${x + r} ${base + 2} Z" fill="oklch(98% .02 200 / .55)" stroke="#a97f22" stroke-width="1.4"/><circle cx="${x}" cy="${base - r * .35}" r="2.2" fill="#6fae6a"/></g>`;
    });
    // trees / parks
    [60, 128, 150, 210, 232, 300].forEach((x, i) => {
      const base = sy(x);
      out += `<circle class="bld" style="--d:${1.7 + i * .06}s" cx="${x}" cy="${base - 3}" r="3.4" fill="#6fae6a"/>`;
    });
    return `
      <rect class="a" x="0" y="0" width="360" height="330" fill="url(#sky)"/>
      <circle class="a" cx="290" cy="130" r="22" fill="#fbe6a2" style="--d:.2s"/>
      <circle class="a halo" cx="290" cy="130" r="22" fill="#fbe6a2" style="--d:.2s"/>
      <circle class="a" cx="${CX}" cy="${CY}" r="${R}" fill="${MARS}" stroke="var(--ink)" stroke-width="2" style="--d:.1s"/>
      ${out}
      <g class="drift" style="--d:0s"><ellipse class="a" cx="90" cy="176" rx="12" ry="4" fill="#fff" stroke="var(--ink-soft)" style="--d:2s"/></g>
      <g class="drift" style="--d:1.2s"><ellipse class="a" cx="250" cy="214" rx="10" ry="3.4" fill="#fff" stroke="var(--ink-soft)" style="--d:2.2s"/></g>`;
  }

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

  const SCENES = [
    // 0 — title card
    {
      dur: 3.4, cap: 'Pierce Brown’s *Red Rising.*',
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
        const planets = [[24, 200, 2.6, '#8f8a86'], [40, 40, 3.4, '#cdb98a'], [56, 335, 4.2, '#4f86b8'], [72, 215, 3.6, '#b8573a'], [112, 70, 8, '#c9a27a'], [134, 250, 7, '#d8c08a'], [152, 130, 5, '#8cc5c9'], [168, 300, 5, '#4a68c2']];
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
        // Earth's Moon: a small dashed orbit with a grey moon on it
        {
          const [x, y] = at(56, 335);
          out += `<circle class="a" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="18.4" fill="none" stroke="var(--ink-soft)" stroke-dasharray="1.5 2.5" style="--d:.9s"/><circle class="a pop box" style="--d:1s" cx="${(x + 13).toFixed(1)}" cy="${(y - 13).toFixed(1)}" r="3" fill="#b9b4ae"/>`;
        }
        // human settlements (accent pins with a pulse)
        const off = ([x, y], dx, dy) => [x + dx, y + dy];
        const pins = [
          off(at(24, 200), -7, 6),                 // Mercury (fan wiki)
          off(at(40, 40), 6, -6),                  // Venus (fan wiki)
          off(at(56, 335), 13, -13),               // Earth's moon Luna
          off(at(56, 335), -2, 8),                 // Earth
          off(at(72, 215), -7, 7),                 // Mars
          at(92, 160),                             // Ceres, asteroid belt
          off(at(112, 70), -11, 6), off(at(112, 70), 12, -2),   // Jovian moons
          off(at(134, 250), 10, 8),                // Saturn's moon (Titan)
          off(at(152, 130), 8, -8),                // Uranian moon
          off(at(168, 300), 9, 8),                 // Neptune's moon (Triton)
        ];
        pins.forEach(([x, y], i) => {
          out += `<g class="a" style="--d:${2.2 + i * .24}s"><circle class="halo" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" fill="var(--accent)"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" fill="var(--accent)" stroke="#fff" stroke-width="1.4"/></g>`;
        });
        const [ex, ey] = at(56, 335), [mx, my] = at(72, 215);
        out += T(ex + 20, ey - 10, 8.5, 'EARTH', { a: 'start', f: 'var(--ink)', ls: 1.6, c: 'a', st: '--d:1.2s', w: 700 });
        out += `<g class="a pop box" style="--d:1.5s"><rect x="${mx - 46}" y="${my + 6}" width="40" height="17" rx="8.5" fill="var(--accent)"/>${T(mx - 26, my + 17.6, 8.5, 'MARS', { f: '#fff', ls: 1.6, w: 700 })}</g>`;
        out += `<g class="a" style="--d:3.4s"><circle cx="82" cy="508" r="4" fill="var(--accent)" stroke="#fff" stroke-width="1.4"/>${T(94, 511.5, 9, 'HUMAN SETTLEMENTS', { a: 'start', f: 'var(--ink)', ls: 1.8, w: 700 })}</g>`;
        return out;
      })(),
    },
    // 1 — deep beneath Mars (shaft stays near the surface, far from the core)
    {
      dur: 3.6, cap: 'Deep beneath the surface of *Mars,*',
      svg: `
        ${T(46, 96, 11, 'MARS', { a: 'start', f: 'var(--ink-soft)', ls: 3, c: 'a' })}
        <circle class="a" cx="180" cy="300" r="132" fill="${MARS}" stroke="var(--ink)" stroke-width="2"/>
        <circle class="a" cx="180" cy="300" r="100" fill="none" stroke="oklch(30% .012 75 / .3)" stroke-dasharray="3 5" style="--d:.2s"/>
        <circle class="a" cx="180" cy="300" r="62" fill="none" stroke="oklch(30% .012 75 / .3)" stroke-dasharray="3 5" style="--d:.3s"/>
        <circle class="a" cx="180" cy="300" r="5" fill="var(--ink-soft)" style="--d:.5s"/>
        ${T(180, 322, 9, 'CORE', { f: 'var(--ink-soft)', ls: 3, c: 'a', st: '--d:.5s' })}
        <path class="draw" style="--len:50;--d:.5s;--t:.9s" d="M180 168 V218" stroke="var(--accent)" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path class="draw" style="--len:80;--d:1.3s;--t:.8s" d="M140 218 H220" stroke="var(--accent)" stroke-width="4" fill="none" stroke-linecap="round"/>
        ${[0, .7].map((d) => `<circle class="miner" style="--d:${d + 1.1}s;--dy:46px" cx="180" cy="172" r="4.5" fill="var(--accent)"/>`).join('')}
        <path class="draw" style="--len:80;--d:1.8s;--t:1.4s" d="M180 224 V292" stroke="oklch(30% .012 75 / .5)" stroke-width="1.6" stroke-dasharray="3 5" fill="none"/>
        ${pill(84, 168, 78, 22, 'oklch(55% .01 75)', 'SURFACE', { d: .9, fs: 10 })}
        ${pill(268, 218, 70, 24, 'var(--accent)', 'REDS', { d: 1.5, pop: 1, fs: 11 })}`,
    },
    // 2 — helium-3 mining
    {
      dur: 4.6, cap: 'the Reds mine *helium-3,*',
      svg: `
        ${pill(180, 96, 128, 28, 'var(--ink)', 'HELIUM-3', { d: .2, pop: 1, fs: 13 })}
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
    // 3 — terraforming: a scan line turns barren Mars into a green-blue world
    {
      dur: 4.6, caps: [{ at: 0, text: 'They’re told it will make' }, { at: 2, text: 'Mars *livable for humans.*' }],
      svg: `
        <defs>
          <clipPath id="pc"><circle cx="180" cy="254" r="96"/></clipPath>
          <clipPath id="rv"><rect class="grow" x="84" y="150" width="192" height="210" style="--t:2.6s;--d:.9s"/></clipPath>
        </defs>
        <circle class="a" cx="180" cy="254" r="116" fill="none" stroke="var(--ink-soft)" stroke-dasharray="2 5" opacity=".7" style="--d:.2s"/>
        <circle class="a" cx="180" cy="254" r="96" fill="${MARS}" style="--d:.1s"/>
        <g clip-path="url(#pc)" class="a" style="--d:.3s" fill="none" stroke="oklch(35% .04 45 / .45)" stroke-width="1.4">
          <circle cx="140" cy="210" r="13"/><circle cx="214" cy="236" r="9"/><circle cx="168" cy="300" r="16"/><circle cx="232" cy="290" r="7"/><circle cx="120" cy="268" r="6"/>
        </g>
        <g clip-path="url(#pc)">
          <g clip-path="url(#rv)">
            <rect x="80" y="150" width="200" height="210" fill="#6fb0d8"/>
            <path d="M106 214 C124 186 168 182 186 206 C198 224 182 246 156 246 C128 248 98 236 106 214Z" fill="#6fae6a" stroke="#3f7d45" stroke-width="1.4"/>
            <path d="M206 258 C228 246 262 258 266 282 C268 304 238 316 216 304 C198 294 194 270 206 258Z" fill="#6fae6a" stroke="#3f7d45" stroke-width="1.4"/>
            <path d="M120 296 C140 286 170 292 168 312 C166 328 140 332 126 322 C114 314 112 302 120 296Z" fill="#6fae6a" stroke="#3f7d45" stroke-width="1.4"/>
            <path d="M138 196 Q160 188 182 194 M216 244 Q238 240 258 248 M130 312 Q146 306 164 310" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".9"/>
          </g>
        </g>
        <circle class="a" cx="180" cy="254" r="96" fill="none" stroke="var(--ink)" stroke-width="2.2" style="--d:.1s"/>
        <line style="animation:none" x1="84" y1="148" x2="84" y2="360" stroke="var(--accent)" stroke-width="2.4" stroke-linecap="round" class="scan"/>
        ${pill(70, 410, 100, 26, 'oklch(55% .01 75)', 'BARREN', { d: .3, fs: 11 })}
                ${pill(290, 410, 100, 26, '#4f9a5b', 'LIVABLE', { d: 3.2, pop: 1, fs: 11 })}
        <rect class="a" x="70" y="452" width="220" height="9" rx="4.5" fill="oklch(30% .012 75 / .15)" style="--d:.3s"/>
        <rect class="grow" x="70" y="452" width="220" height="9" rx="4.5" fill="#4f9a5b" style="--t:2.6s;--d:.9s"/>
        ${T(180, 486, 10, 'TERRAFORMING', { f: 'var(--ink-soft)', ls: 3, c: 'a', st: '--d:.4s', w: 700 })}`,
    },
    // 4 — the surface is already full of cities; the Reds are working underneath
    {
      dur: 5, caps: [{ at: 0, text: 'Except the surface' }, { at: 1.7, text: 'is *already inhabited.*' }],
      svg: (() => {
        const person = (x, y, d) => `<g class="a" style="--d:${d}s"><g class="walk" style="--w:${d}s"><g transform="translate(${x} ${y}) scale(1.15)"><circle cy="-6.2" r="3" fill="var(--red)"/><path d="M-3.6 -6.8 A3.6 3.6 0 0 1 3.6 -6.8 Z" fill="var(--gold)" stroke="#a97f22" stroke-width=".6"/><path d="M-4.4 5 V0.6 Q-4.4 -2.4 0 -2.4 Q4.4 -2.4 4.4 0.6 V5 Z" fill="var(--red)"/><path d="M5.2 2.4 L9.2 -5.4 M7.2 -6.2 L11.2 -4.6" stroke="#2a2a32" stroke-width="1.3" stroke-linecap="round" fill="none"/></g></g></g>`;
        let tunnels = '';
        [[346, 70, 290], [398, 50, 310]].forEach(([y, x1, x2], r) => {
          tunnels += `<rect class="a" x="${x1}" y="${y - 15}" width="${x2 - x1}" height="30" rx="15" fill="oklch(96% .01 75)" stroke="var(--ink-soft)" style="--d:${1.9 + r * .2}s"/>`;
          for (let k = 0; k < 6; k++) tunnels += person(x1 + 26 + k * ((x2 - x1 - 52) / 5), y + 4, 2.3 + r * .2 + k * .12);
        });
        return `
        <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="oklch(92% .05 80)"/><stop offset="1" stop-color="oklch(95% .02 80 / 0)"/></linearGradient></defs>
        ${cityscape()}
        <path class="a" d="M180 268 V400" stroke="var(--ink-soft)" stroke-width="10" stroke-linecap="round" opacity=".5" style="--d:1.8s"/>
        <path class="a" d="M180 268 V400" stroke="oklch(96% .01 75)" stroke-width="6" stroke-linecap="round" style="--d:1.8s"/>
        ${tunnels}
        ${T(180, 446, 9.5, 'REDS WORK BELOW', { f: 'var(--ink)', ls: 2.5, c: 'a', st: '--d:2.8s', w: 700 })}
        ${pill(104, 482, 130, 26, 'oklch(55% .01 75)', 'PIONEERS', { d: 3.1, fs: 12 })}
        <rect class="strike" x="40" y="480" width="128" height="3" fill="var(--red)" style="animation-delay:4s"/>
        ${pill(256, 482, 120, 28, 'var(--red)', 'SLAVES', { d: 4, pop: 1, fs: 13 })}`;
      })(),
    },
    // 5 — society split by colour
    {
      dur: 4, cap: 'Society is split into *colors.*',
      svg: `
        ${T(180, 96, 11, 'SOCIETY', { f: 'var(--ink-soft)', ls: 4, c: 'a', w: 700 })}
        ${pyramid({ build: true })}`,
    },
    // 6 — gold on top, red at the bottom
    {
      dur: 4.4, caps: [{ at: 0, text: '*Golds* rule at the top,' }, { at: 2.2, text: '*Reds* labor at the bottom.' }],
      svg: `
        ${pyramid({ dim: allBut([0, 13]) })}
        <line class="draw" style="--len:60;--d:.4s;--t:.5s" x1="214" y1="${f1(GOLD_Y)}" x2="262" y2="${f1(GOLD_Y)}" stroke="var(--ink)" stroke-width="1.5"/>
        ${pill(300, GOLD_Y, 78, 26, 'var(--gold)', 'GOLD', { d: .8, pop: 1, tf: '#4a3406', fs: 12 })}
        ${T(300, GOLD_Y + 30, 9.5, 'RULERS', { f: 'var(--ink-soft)', c: 'a', st: '--d:1s', w: 700, ls: 2 })}
        <line class="draw" style="--len:20;--d:2.3s;--t:.4s" x1="180" y1="${f1(PY_BOTTOM + 4)}" x2="180" y2="${f1(PY_BOTTOM + 22)}" stroke="var(--ink)" stroke-width="1.5"/>
        ${pill(180, PY_BOTTOM + 36, 76, 26, 'var(--red)', 'RED', { d: 2.6, pop: 1, fs: 12 })}
        ${T(180, PY_BOTTOM + 66, 9.5, 'LABORERS', { f: 'var(--ink-soft)', c: 'a', st: '--d:2.8s', w: 700, ls: 2 })}`,
    },
    // 7 — Darrow
    {
      dur: 3.2, cap: 'Darrow is a *Red.*',
      svg: `
        ${pyramid({ dim: allBut([13]) })}
        <circle class="halo" cx="180" cy="${f1(RED_Y)}" r="9" fill="var(--red)"/>
        <circle class="a pop box" style="--d:.4s" cx="180" cy="${f1(RED_Y)}" r="9" fill="var(--red)" stroke="#fff" stroke-width="2.5"/>
        ${pill(180, PY_BOTTOM + 36, 100, 26, 'var(--ink)', 'DARROW', { d: .9, pop: 1, fs: 12 })}`,
    },
    // 8 — the offer
    {
      dur: 4, caps: [{ at: 0, text: 'After a devastating loss,' }, { at: 1.8, text: 'he’s offered *a deal:*' }],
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
      dur: 4, cap: 'become a *Gold* and infiltrate them.',
      svg: `
        ${pyramid({ dim: [] })}
        <path class="draw" style="--len:260;--d:.35s;--t:2.5s" d="M180 ${f1(RED_Y)} V${f1(GOLD_Y)}" stroke="var(--ink)" stroke-width="2" fill="none" opacity=".5"/>
        <g class="climb" style="--dy:${f1(GOLD_Y - RED_Y)}px"><circle class="recolor" cx="180" cy="${f1(RED_Y)}" r="10" fill="var(--red)" stroke="#fff" stroke-width="2.5"/></g>
        ${pill(180, PY_BOTTOM + 36, 170, 26, 'var(--ink)', 'DARROW · UNDERCOVER', { d: .5, fs: 11 })}`,
    },
    // 10 — bringing it down from inside
    {
      dur: 3.8, cap: 'to take the system down *from within.*',
      svg: `
        <g class="shake">${pyramid({ dim: [] })}</g>
        <path class="draw" style="--len:440;--d:.5s;--t:1.4s" d="M180 ${PY0} L170 ${PY0 + 42} L192 ${PY0 + 80} L166 ${PY0 + 120} L194 ${PY0 + 160} L168 ${PY0 + 200} L192 ${PY0 + 240} L170 ${PY0 + 276} L190 ${PY0 + 298} L180 ${f1(PY_BOTTOM)}" fill="none" stroke="var(--red)" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>
        <path class="draw" style="--len:60;--d:1.2s;--t:.6s" d="M192 ${PY0 + 80} L232 ${PY0 + 92} M166 ${PY0 + 120} L124 ${PY0 + 134} M194 ${PY0 + 160} L240 ${PY0 + 168}" fill="none" stroke="var(--red)" stroke-width="2.5" stroke-linecap="round"/>
        ${pill(180, PY_BOTTOM + 36, 120, 26, 'var(--red)', 'FROM WITHIN', { d: 1.4, pop: 1, fs: 12 })}`,
    },
    // 11 — the proving ground (dark, like the Rama interior)
    {
      dur: 4.4, dark: true, caps: [{ at: 0, text: 'First, he must survive' }, { at: 2, text: 'a *deadly* proving ground.' }],
      svg: `
        ${contours()}
        <line class="a" x1="180" y1="120" x2="180" y2="450" stroke="oklch(66% .05 200 / .25)" style="--d:.6s"/>
        <line class="a" x1="40" y1="285" x2="320" y2="285" stroke="oklch(66% .05 200 / .25)" style="--d:.6s"/>
        <circle class="a" cx="180" cy="285" r="9" fill="none" stroke="var(--gold)" stroke-width="2" style="--d:.8s"/>
        ${squads()}
        ${pill(180, 92, 150, 26, 'var(--red)', 'THE INSTITUTE', { d: .8, pop: 1, fs: 11 })}`,
    },
    // 12 — wrap-up
    {
      dur: 4.6, cap: 'If you like dystopias, *don’t miss it.*',
      svg: `
        ${T(180, 150, 15, 'FROM RED TO GOLD', { f: 'var(--accent)', ls: 4, w: 700, c: 'a' })}
        ${T(180, 214, 46, 'RED', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.2s' })}
        ${T(180, 262, 46, 'RISING', { f: 'var(--ink)', w: 800, ls: 3, c: 'a', st: '--d:.35s' })}
        ${T(180, 296, 12, 'PIERCE BROWN · 2014', { f: 'var(--ink-soft)', ls: 3, c: 'a', st: '--d:.5s' })}
        ${pill(180, 356, 120, 28, 'var(--ink)', 'DYSTOPIA', { d: .8, pop: 1, fs: 11 })}
        ${pill(180, 396, 150, 28, 'var(--accent)', 'CLASS WAR', { d: 1, pop: 1, fs: 11 })}
        ${pill(180, 436, 156, 28, 'oklch(55% .01 75)', 'SURVIVAL', { d: 1.2, pop: 1, fs: 11 })}
        <circle class="a" cx="180" cy="490" r="10" fill="var(--gold)" style="--d:1.5s"/>`,
    },
  ];
  /* ---------- engine ---------- */
  const root = document.querySelector('.reel[data-reel="red-rising"]');
  if (!root) return;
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
    while (starts[i] > t) i--;
    if (i !== current) enter(i);
    bars.forEach((b, k) => {
      const p = k < i ? 1 : k > i ? 0 : (t - starts[k]) / SCENES[k].dur;
      b.style.transform = `scaleX(${Math.min(1, Math.max(0, p))})`;
    });
  }
  function frame(now) {
    const dt = Math.min(0.25, (now - last) / 1000);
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
  root.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); seek(Math.min(SCENES.length - 1, current + 1)); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); seek(Math.max(0, current - 1)); }
    else if (e.key === ' ' && e.target === stage) { e.preventDefault(); userToggle(); }
  });

  setPlaying(false);
  seek(0);
})();
