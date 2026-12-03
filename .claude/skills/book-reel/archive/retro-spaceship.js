// Retired from reel.js on 2026-12-03 (kept on Serkan's request for possible reuse elsewhere).
// Retro-futurist ("Futurama-style") side-view spaceship: layered hull, two-tone panels, bridge with antennas,
// engine block with glowing vents. Nose points right; origin is the middle of the hull; ~280 px wide at s = 1.
// Was used by Status Civilization (the prison ship) and Tiger! Tiger! (the Vorga, via vorga()).
// Retired from the reels because illustration.md now bans detailed retro ships; the reels use a flat diagram ship.
// Needs the reel CSS class `glow` (pulsing opacity) for the engine flame, otherwise it is plain SVG.
// Spaceship in the retro-futurist style of the reference art: layered hull, two-tone panels, bridge with antennas,
// engine block with glowing vents. Nose points right; origin is the middle of the hull.
const spaceship = (x, y, s, o = {}) => {
  const hull = o.hull || '#e8e1d0', acc = o.accent || '#7b5cf0', dk = o.dark || '#2b393c', glow = o.glow || '#ffb347';
  const L = `stroke="${dk}" stroke-width="1.3" stroke-linejoin="round"`;
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path class="glow" d="M-120 -7 L-152 0 L-120 7Z" fill="${glow}" opacity=".85"/>
    <path d="M-20 24 L52 24 L24 40 L-6 38Z" fill="${dk}" ${L}/>
    <path d="M-98 12 L-30 28 L70 24 L124 10 L128 6 L-98 3Z" fill="${dk}" ${L}/>
    <rect x="-86" y="16" width="30" height="11" rx="5.5" fill="${dk}" ${L}/><rect x="-82" y="20" width="18" height="3" fill="${glow}"/>
    <path d="M-104 -8 L-34 -16 L60 -14 L118 2 L128 6 L112 13 L-98 13Z" fill="${hull}" ${L}/>
    <path d="M-90 -8 L-46 -13 L-30 -13 L-44 10 L-88 10Z" fill="${acc}"/>
    <path d="M26 -14 L64 -13 L100 0 L90 6 L26 7Z" fill="${acc}"/>
    <path d="M-62 -16 L-34 -27 L72 -23 L92 -12 L60 -13 L-34 -15Z" fill="${hull}" ${L}/>
    <path d="M-6 -27 L8 -38 L46 -38 L56 -24Z" fill="${hull}" ${L}/><rect x="12" y="-33" width="30" height="4" rx="2" fill="${glow}"/>
    ${[[16, -56], [27, -62], [38, -54]].map(([ax, ay]) => `<line x1="${ax}" y1="-38" x2="${ax}" y2="${ay}" stroke="${dk}" stroke-width="1.8" stroke-linecap="round"/>`).join('')}
    <rect x="-122" y="-15" width="34" height="28" rx="5" fill="${dk}" ${L}/><rect x="-118" y="-9" width="22" height="4" fill="${glow}"/><rect x="-118" y="0" width="22" height="4" fill="${glow}"/>
    ${Array.from({ length: 12 }, (_, k) => `<rect x="${-70 + k * 12}" y="5" width="6" height="2" fill="${glow}" opacity=".9"/>`).join('')}
    ${o.label ? `<text x="-4" y="1" font-size="11" font-weight="800" text-anchor="middle" letter-spacing="1.6" fill="${dk}">${o.label}</text>` : ''}
  </g>`;
};

// The Vorga: the same ship with its name painted on the hull
const vorga = (x, y, s, label = 'VORGA') => spaceship(x, y, s, { label, hull: '#e3dccb', accent: '#c25a3a', glow: '#ffb347' });
