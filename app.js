(() => {
  'use strict';

  /* ---------- Data ---------- */

  const timelineData = [
    { role: 'Lead Product Manager', org: 'Distribusion Technologies, Berlin', period: 'Sep 2025 — Aug 2026', desc: 'Led global payments strategy and execution for a B2B transportation platform processing €140M/year across 15+ markets.', metrics: [{ value: '€140M', label: 'annual volume' }, { value: '15+', label: 'markets' }, { value: '3', label: 'new markets' }, { value: '22%', label: 'Mexico acceptance rate ↑' }, { value: '60%', label: 'expected volume growth' }] },
    { role: 'Product Mentoring and Project Support', org: 'Berlin', period: 'Oct 2024 — Aug 2025', desc: "After Getir refocused its operations on Türkiye and closed its Berlin office, I mentored product managers on a pro bono basis and supported early-stage product initiatives.", metrics: [{ value: '3', label: 'product managers mentored' }, { value: '2', label: 'early-stage initiatives supported' }] },
    { role: 'Head of Product', org: 'Getir, Berlin', period: 'Aug 2021 — Oct 2024', desc: 'Led payments and cross-domain product strategy across 9 countries, processing 500K daily transactions.', metrics: [{ value: '9', label: 'countries' }, { value: '500K', label: 'daily transactions' }, { value: '40%', label: 'chargeback reduction' }, { value: '€600K', label: 'fraud savings/yr' }, { value: '80%', label: 'marketing conversion lift' }, { value: '€900K', label: 'opex savings/yr' }] },
    { role: 'Senior Product Manager', org: 'Delivery Hero, Berlin', period: 'Jul 2020 — Aug 2021', desc: "Built reusable fintech products across Delivery Hero's platform countries for users, riders, and merchants.", metrics: [{ value: 'YemekPay', label: 'foundation for Turkey e-money license' }] },
    { role: 'Senior Product Manager', org: 'Finleap, Berlin', period: 'Aug 2018 — Jul 2020', desc: 'Built PSD2-based open finance API platforms: account aggregation, financial timelines, payment initiation.', metrics: null },
    { role: 'Product Architect / Product Owner', org: 'Softtech Garage (İşbank), Istanbul', period: 'Dec 2016 — May 2018', desc: "Transformed İşbank's delivery cycles from quarterly to bi-weekly, grew Maximum Mobil's active users 150%+, and built Maximum İşyerim for SMEs from 0-to-1 in 6 months.", metrics: [{ value: '150%+', label: 'Maximum Mobil user growth' }, { value: '50,000+', label: 'Maximum İşyerim merchants in 4 months' }] },
    { role: 'Earlier: engineering & product leadership', org: 'BKM · Vodafone Turkey · Turkcell · Cybersoft', period: '2002 — 2016', desc: "As Digital Channels & Payments Development Manager at Interbank Card Center (BKM, 2014–2016), I led product engineering of BKM Express, Turkey's leading digital wallet, and founded BKMLab for new payment experiences. Earlier: Technical Product Manager at Vodafone Turkey (2010–2014), designing mobile wallet and payment solutions; Senior Software Engineer at Turkcell Technology (2007–2010), building Java-based VAS services; and Software Engineer at Cybersoft (2002–2006), lead backend developer on the Aurora core banking platform.", metrics: [{ value: '1.2M', label: 'BKM Express customers' }, { value: '20K', label: 'merchant acceptance points' }] },
  ];

  const skillGroups = [
    { group: 'Strategic Product Leadership', skills: ['Platform Strategy & Roadmapping', '0-to-1 Product Development', 'Growth & Optimization', 'Cross-Functional Leadership', 'Global Market Operations', 'Regulatory Compliance', 'Team Building & Management', 'Stakeholder Engagement'] },
    { group: 'Domain Expertise', skills: ['Payment Systems & Orchestration', 'Fraud Prevention & Risk Management', 'Marketing Automation', 'API Product Design', 'PSD2', 'PCI-DSS Compliance', 'Agentic Commerce (MCP/UCP)'] },
    { group: 'Tools & Technologies', skills: ['Analytics Platforms', 'Collaboration Tools', 'AI/ML Integration', 'API Design & Development'] },
  ];

  const educationData = [
    { degree: 'Executive MBA', org: 'Boğaziçi University' },
    { degree: 'MSc, Information Technologies', org: 'Middle East Technical University' },
    { degree: 'BSc, Computer Engineering', org: 'Middle East Technical University' },
  ];

  /* ---------- Analytics ---------- */

  const PAGE_TITLES = {
    about: 'About', experience: 'Experience', projects: 'Side Projects', writing: 'Writing', reading: 'Reading', contact: 'Contact',
  };

  function gaEvent(name, params) {
    if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
  }

  function trackSectionView(page) {
    gaEvent('page_view', {
      page_title: `${PAGE_TITLES[page]} — Serkan Dogantekin`,
      page_location: window.location.href,
      page_path: `/#${page}`,
    });
  }

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-ga]');
    if (el) gaEvent(el.dataset.ga);
  });

  /* ---------- Screenshot lightbox ---------- */

  let lightbox = null;
  let lightboxImgs = [];
  let lightboxIndex = 0;

  function closeLightbox() {
    if (lightbox) lightbox.hidden = true;
    document.body.classList.remove('lightbox-open');
  }

  function showLightboxImage(i) {
    lightboxIndex = (i + lightboxImgs.length) % lightboxImgs.length;
    const src = lightboxImgs[lightboxIndex];
    const img = lightbox.querySelector('img');
    img.src = src.currentSrc || src.src;
    img.alt = src.alt;
  }

  function buildLightbox() {
    lightbox = document.createElement('div');
    lightbox.className = 'lightbox';
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.innerHTML =
      '<button class="lightbox-close" type="button" aria-label="Close">×</button>' +
      '<button class="lightbox-nav lightbox-prev" type="button" aria-label="Previous image">‹</button>' +
      '<img alt="">' +
      '<button class="lightbox-nav lightbox-next" type="button" aria-label="Next image">›</button>';
    lightbox.addEventListener('click', (e) => {
      const nav = e.target.closest('.lightbox-nav');
      if (nav) {
        showLightboxImage(lightboxIndex + (nav.classList.contains('lightbox-next') ? 1 : -1));
      } else {
        closeLightbox();
      }
    });
    let touchX = null;
    lightbox.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
    lightbox.addEventListener('touchend', (e) => {
      if (touchX === null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      touchX = null;
      if (Math.abs(dx) > 50) {
        showLightboxImage(lightboxIndex + (dx < 0 ? 1 : -1));
        e.preventDefault();
      }
    });
    document.body.appendChild(lightbox);
  }

  function openLightbox(img) {
    if (!lightbox) buildLightbox();
    lightboxImgs = [...img.closest('.screenshot-stack, .screenshot-zoom').querySelectorAll('img')];
    lightbox.classList.toggle('lightbox-single', lightboxImgs.length < 2);
    showLightboxImage(lightboxImgs.indexOf(img));
    lightbox.hidden = false;
    document.body.classList.add('lightbox-open');
  }

  document.addEventListener('click', (e) => {
    const img = e.target.closest('.screenshot-stack img, .screenshot-zoom img');
    if (img) openLightbox(img);
  });
  document.addEventListener('keydown', (e) => {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowRight') showLightboxImage(lightboxIndex + 1);
    else if (e.key === 'ArrowLeft') showLightboxImage(lightboxIndex - 1);
  });
  window.addEventListener('hashchange', closeLightbox);

  /* ---------- Router ---------- */

  const VALID_PAGES = ['about', 'experience', 'projects', 'writing', 'reading', 'contact'];
  let routeTrackingReady = false;

  function applyRoute() {
    const raw = (window.location.hash || '#about').replace('#', '');
    const [hash, anchor] = raw.split('/');
    const page = VALID_PAGES.includes(hash) ? hash : 'about';
    document.querySelectorAll('.page').forEach((el) => {
      el.classList.toggle('active', el.id === `page-${page}`);
    });
    document.querySelectorAll('.nav-link').forEach((el) => {
      el.classList.toggle('active', el.dataset.nav === page);
    });
    if (game.playing || game.showing) closeGame();
    if (routeTrackingReady) trackSectionView(page);
    routeTrackingReady = true;
    if (anchor) {
      requestAnimationFrame(() => {
        const target = document.getElementById(anchor);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }

  window.addEventListener('hashchange', applyRoute);

  /* ---------- Reading: one book at a time, with ← list → and a counter ---------- */

  (function initBookPicker() {
    const page = document.getElementById('page-reading');
    const picker = page && page.querySelector('.book-picker');
    if (!picker) return;
    const menuBtn = picker.querySelector('.book-menu-btn');
    const list = picker.querySelector('.book-menu-list');
    const count = picker.querySelector('.book-count');
    const books = [...page.querySelectorAll('.book')].map((el) => ({
      el,
      key: el.querySelector('.reel[data-reel]')?.dataset.reel,
      title: el.querySelector('h2')?.textContent.trim() || '',
      genre: el.querySelector('.badge')?.textContent.trim() || '',
    })).filter((b) => b.key).sort((a, b) => a.title.localeCompare(b.title));
    if (!books.length) return;

    books.forEach((b) => {
      const li = document.createElement('li');
      li.id = `book-opt-${b.key}`;
      li.setAttribute('role', 'option');
      li.dataset.book = b.key;
      li.innerHTML = '<span class="book-opt-title"></span><span class="book-opt-genre"></span>';
      li.firstChild.textContent = b.title;
      li.lastChild.textContent = b.genre;
      list.appendChild(li);
    });
    const options = [...list.children];

    let currentKey = null;
    let active = -1;

    function show(key, restart) {
      currentKey = key;
      const i = books.findIndex((b) => b.key === key);
      books.forEach((b) => { b.el.hidden = b.key !== key; });
      menuBtn.textContent = books[i].title;
      count.textContent = `${i + 1} / ${books.length}`;
      options.forEach((o) => o.setAttribute('aria-selected', String(o.dataset.book === key)));
      if (restart) books[i].el.querySelector('.reel').dispatchEvent(new Event('reel:restart'));
    }

    function choose(key, via) {
      if (key !== currentKey) {
        show(key, true);
        gaEvent('book_select', { book: key, via });
      }
    }

    function setActive(i) {
      active = (i + options.length) % options.length;
      options.forEach((o, j) => o.classList.toggle('is-active', j === active));
      list.setAttribute('aria-activedescendant', options[active].id);
      options[active].scrollIntoView({ block: 'nearest' });
    }

    function open() {
      list.hidden = false;
      menuBtn.setAttribute('aria-expanded', 'true');
      setActive(books.findIndex((b) => b.key === currentKey));
      list.focus({ preventScroll: true });
    }

    function close(focusBtn) {
      if (list.hidden) return;
      list.hidden = true;
      menuBtn.setAttribute('aria-expanded', 'false');
      if (focusBtn) menuBtn.focus({ preventScroll: true });
    }

    menuBtn.addEventListener('click', () => (list.hidden ? open() : close(true)));
    menuBtn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(); }
    });

    list.addEventListener('click', (e) => {
      const li = e.target.closest('[role="option"]');
      if (!li) return;
      choose(li.dataset.book, 'list');
      close(true);
    });
    list.addEventListener('mousemove', (e) => {
      const li = e.target.closest('[role="option"]');
      if (li && options.indexOf(li) !== active) setActive(options.indexOf(li));
    });
    list.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
      else if (e.key === 'Home') { e.preventDefault(); setActive(0); }
      else if (e.key === 'End') { e.preventDefault(); setActive(options.length - 1); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(options[active].dataset.book, 'list'); close(true); }
      else if (e.key === 'Escape') { e.preventDefault(); close(true); }
      else if (e.key === 'Tab') { close(false); }
      else if (e.key.length === 1 && /\S/.test(e.key)) {
        // Type-ahead: jump to the next title starting with that letter.
        const ch = e.key.toLowerCase();
        for (let k = 1; k <= options.length; k++) {
          const j = (active + k) % options.length;
          if (books[j].title.toLowerCase().startsWith(ch)) { setActive(j); break; }
        }
      }
    });
    document.addEventListener('pointerdown', (e) => {
      if (!list.hidden && !(e.target instanceof Element && e.target.closest('.book-menu'))) close(false);
    });

    picker.querySelectorAll('.book-step').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = books.findIndex((b) => b.key === currentKey);
        const next = books[(i + Number(btn.dataset.step) + books.length) % books.length].key;
        choose(next, btn.dataset.step === '1' ? 'next' : 'previous');
      });
    });

    page.classList.add('book-single');
    picker.hidden = false;
    show(books[Math.floor(Math.random() * books.length)].key, false);
  })();

  /* ---------- Experience: timeline & skills ---------- */

  function renderTimeline() {
    const root = document.getElementById('timeline');
    const expandAllBtn = document.getElementById('resume-expand-all');
    const expanded = new Set([0]);

    function updateExpandAllLabel() {
      if (!expandAllBtn) return;
      expandAllBtn.textContent = expanded.size === timelineData.length ? 'Collapse all' : 'Expand all';
    }

    const items = timelineData.map((item, i) => {
      const wrap = document.createElement('div');
      wrap.className = 'timeline-item';

      const rail = document.createElement('div');
      rail.className = 'timeline-rail';
      const dot = document.createElement('div');
      dot.className = 'timeline-dot';
      const line = document.createElement('div');
      line.className = 'timeline-line';
      rail.append(dot, line);

      const body = document.createElement('button');
      body.type = 'button';
      body.className = 'timeline-body';

      const row = document.createElement('div');
      row.className = 'timeline-row';
      const meta = document.createElement('div');
      meta.className = 'timeline-meta';
      meta.innerHTML = `
        <div class="timeline-period">${item.period}</div>
        <div class="timeline-role">${item.role}</div>
        <div class="timeline-org">${item.org}</div>
      `;
      const chevron = document.createElement('span');
      chevron.className = 'timeline-chevron';
      chevron.textContent = '▸';
      row.append(meta, chevron);

      const desc = document.createElement('div');
      desc.className = 'timeline-desc';
      desc.textContent = item.desc;

      body.append(row, desc);

      if (item.metrics && item.metrics.length) {
        const metrics = document.createElement('div');
        metrics.className = 'timeline-metrics';
        item.metrics.forEach((m) => {
          const cell = document.createElement('div');
          cell.innerHTML = `<div class="metric-value">${m.value}</div><div class="metric-label">${m.label}</div>`;
          metrics.appendChild(cell);
        });
        body.appendChild(metrics);
      }

      if (expanded.has(i)) wrap.classList.add('selected');

      body.addEventListener('click', () => {
        if (expanded.has(i)) expanded.delete(i); else expanded.add(i);
        wrap.classList.toggle('selected', expanded.has(i));
        updateExpandAllLabel();
      });

      wrap.append(rail, body);
      root.appendChild(wrap);
      return wrap;
    });

    updateExpandAllLabel();

    if (expandAllBtn) {
      expandAllBtn.addEventListener('click', () => {
        const expandAll = expanded.size !== timelineData.length;
        items.forEach((el, i) => {
          if (expandAll) expanded.add(i); else expanded.delete(i);
          el.classList.toggle('selected', expandAll);
        });
        updateExpandAllLabel();
      });
    }
  }

  function renderSkillGroups() {
    const root = document.getElementById('skill-groups');
    skillGroups.forEach((grp) => {
      const wrap = document.createElement('div');
      wrap.className = 'skill-group';
      const title = document.createElement('div');
      title.className = 'skill-group-title';
      title.textContent = grp.group;
      const pills = document.createElement('div');
      pills.className = 'skill-pills';
      grp.skills.forEach((skill) => {
        const pill = document.createElement('span');
        pill.className = 'skill-pill';
        pill.textContent = skill;
        pills.appendChild(pill);
      });
      wrap.append(title, pills);
      root.appendChild(wrap);
    });
  }

  function renderEducation() {
    const root = document.getElementById('education-list');
    educationData.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'education-item';
      row.innerHTML = `
        <div class="education-degree">${item.degree}</div>
        <div class="education-org">${item.org}</div>
      `;
      root.appendChild(row);
    });
  }

  /* ---------- Footer game ---------- */

  // The simulation runs in fixed 1/120 s substeps, driven by requestAnimationFrame
  // timestamps, so it plays the same at 60, 120 or 144 Hz.
  // Speeds are px/s, accelerations px/s², times ms unless noted.
  const AREA_H = 140, GROUND_H = 12, BALL_D = 26, BALL_R = BALL_D / 2, BALL_LEFT = 22;
  const GROUND_Y = AREA_H - GROUND_H;
  const STEP_MS = 1000 / 120, MAX_FRAME_MS = 100;
  const BASE_SPEED = 93, SPEED_PER_POINT = 0.018, MAX_SPEED_MULT = 1.75, ARROW_SPEED_MULT = 1.8;
  const GRAVITY_UP = 830, GRAVITY_DOWN = 1050, HOLD_GRAVITY_MULT = 0.5;
  const JUMP_VEL = 367, MAX_HOLD = 130; // a full hold peaks just under the top edge
  const HIT_FORGIVE = 2, ARM_FORGIVE = 1.5; // px of slack: ball radius / each side of an arm
  const CLOUD1_SPEED = 11.7, CLOUD2_SPEED = 7.3;
  const MESA_FAR_SPEED = 4, MESA_FAR_TILE = 360, MESA_NEAR_SPEED = 10, MESA_NEAR_TILE = 420, GROUND_TILE = 22;
  const ARROW_HEAD_W = 10, ARROW_TAIL_W = 20, ARROW_W = ARROW_HEAD_W + ARROW_TAIL_W, ARROW_H = 10;
  const ARROW_LOW_LIFT = 52, ARROW_HIGH_LIFT = 92;
  const CACTUS_SIZES = [{ w: 12, h: 22 }, { w: 14, h: 30 }, { w: 18, h: 40 }];
  const MAX_OBS = 3, MIN_GAP = 130, GAP_JITTER = 90;
  const DUSK_FULL_SCORE = 60, LAND_SQUASH_MS = 120, SQUASH_RATE = 14;
  const DUST_POOL = 8, DUST_LIFE = 450;

  const gameEls = {
    wrap: document.getElementById('game-wrap'),
    toggle: document.getElementById('game-toggle'),
    area: document.getElementById('game-area'),
    dusk: document.getElementById('game-dusk'),
    sun: document.getElementById('game-sun'),
    obstacles: document.getElementById('game-obstacles'),
    ground: document.getElementById('game-ground'),
    ballShadow: document.getElementById('ball-shadow'),
    ball: document.getElementById('ball'),
    ballSpin: document.getElementById('ball-spin'),
    dust: document.getElementById('game-dust'),
    score: document.getElementById('game-score'),
    best: document.getElementById('game-best'),
    overlay: document.getElementById('game-overlay'),
    cloud1: document.getElementById('cloud1'),
    cloud2: document.getElementById('cloud2'),
    mesaFar: document.getElementById('mesa-far'),
    mesaNear: document.getElementById('mesa-near'),
    hint: document.getElementById('game-hint'),
  };

  const HIGH_SCORE_KEY = 'serkandogantekin_game_highscore';

  function loadHighScore() {
    try {
      const stored = parseInt(window.localStorage.getItem(HIGH_SCORE_KEY), 10);
      return Number.isFinite(stored) && stored > 0 ? stored : 0;
    } catch (e) {
      return 0;
    }
  }

  function saveHighScore(value) {
    try {
      window.localStorage.setItem(HIGH_SCORE_KEY, String(value));
    } catch (e) {
      /* localStorage unavailable (private mode, disabled storage, etc.): ignore */
    }
  }

  const dustEls = Array.from({ length: DUST_POOL }, () => {
    const el = document.createElement('div');
    el.className = 'dust';
    gameEls.dust.appendChild(el);
    return el;
  });

  const game = {
    showing: false, playing: false, gameOver: false, charging: false,
    raf: 0, lastTs: null, acc: 0, time: 0, chargeStart: 0, areaW: 320,
    lift: 0, liftVel: 0, score: 0, landTimer: 0,
    highScore: loadHighScore(), isNewHighScore: false,
    cloud1X: 40, cloud2X: 200, groundOffset: 0, mesaFarX: 0, mesaNearX: 0,
    squashX: 1, squashY: 1, spin: 0,
    obstacles: [], dust: [],
  };

  function speedMult() {
    return Math.min(MAX_SPEED_MULT, 1 + game.score * SPEED_PER_POINT);
  }

  function randomBranches() {
    const sides = Math.random() < 0.5 ? ['left', 'right'] : ['right', 'left'];
    const yFrac1 = 0.18 + Math.random() * 0.2;
    const yFrac2 = 0.5 + Math.random() * 0.2;
    return [{ side: sides[0], yFrac: yFrac1 }, { side: sides[1], yFrac: yFrac2 }];
  }

  /* A saguaro: rounded trunk with ribs, and arms that bend up with a curved
     elbow and a domed tip. The arms reach outside the element's box; their
     hit boxes (relative to o.x, y measured up from the ground) are stored on
     the obstacle so drawing and collisions use the same geometry. */
  function cactusSvg(o) {
    const w = o.w, h = o.h;
    const t = Math.max(5, Math.round(w * 0.45));
    const reach = Math.round(w * 0.2) + t;
    const vw = w + reach * 2;
    const cx = reach + w / 2;
    const armUp = Math.round(h * 0.3);
    const s = ARM_FORGIVE;
    o.armBoxes = [];
    const arms = o.branches.map((b) => {
      const dir = b.side === 'left' ? -1 : 1;
      const yb = Math.min(h - t, Math.round(h * b.yFrac + armUp * 0.9));
      const ytop = Math.max(t / 2 + 1, yb - armUp);
      const xo = cx + dir * (w / 2 + reach - t / 2 - 1);
      const r = Math.min(t * 0.9, (yb - ytop) * 0.6);
      const d = `M${cx} ${yb}H${xo - dir * r}Q${xo} ${yb} ${xo} ${yb - r}V${ytop}`;
      // svg x -> obstacle x: subtract reach; svg y -> lift: h - y
      const outer = xo + dir * t / 2 - reach;
      const inner = xo - dir * t / 2 - reach;
      const edge = dir < 0 ? 0 : w;
      o.armBoxes.push(
        // upright part, domed tip included
        { l: Math.min(inner, outer) + s, r: Math.max(inner, outer) - s, b: h - yb + s, t: h - ytop + t / 2 - s },
        // elbow / horizontal part out from the trunk
        { l: Math.min(edge, outer) + s, r: Math.max(edge, outer) - s, b: h - yb - t / 2 + s, t: h - yb + t / 2 - s },
      );
      return `<path class="ca" d="${d}" stroke-width="${t}"/><path class="cr" d="${d}"/>`;
    }).join('');
    const ribX = w * 0.22;
    return `<svg class="cactus-svg" width="${vw}" height="${h}" viewBox="0 0 ${vw} ${h}" style="left:${-reach}px" aria-hidden="true">`
      + arms
      + `<rect class="ct" x="${reach}" y="${w / 2}" width="${w}" height="${h - w / 2}"/>`
      + `<circle class="ct" cx="${cx}" cy="${w / 2}" r="${w / 2}"/>`
      + `<path class="cr" d="M${cx - ribX} ${w * 0.55}V${h}M${cx + ribX} ${w * 0.55}V${h}"/>`
      + `<path class="ch" d="M${reach + 2} ${w * 0.7}V${h}"/>`
      + '</svg>';
  }

  function buildObstacleEl(o) {
    const el = document.createElement('div');
    if (o.type === 'cactus') {
      el.className = 'cactus';
      el.style.width = o.w + 'px';
      el.style.height = o.h + 'px';
      el.style.top = (GROUND_Y - o.h) + 'px';
      el.innerHTML = cactusSvg(o);
    } else {
      el.className = 'arrow';
      el.style.top = (GROUND_Y - o.lift - ARROW_H) + 'px';
      el.innerHTML = '<span class="arrow-head"></span><span class="arrow-tail"></span>';
    }
    gameEls.obstacles.appendChild(el);
    return el;
  }

  function spawnObstacle(x) {
    const type = Math.random() < 0.3 ? 'arrow' : 'cactus';
    const size = CACTUS_SIZES[Math.floor(Math.random() * CACTUS_SIZES.length)];
    const o = {
      x, type,
      w: type === 'arrow' ? ARROW_W : size.w,
      h: type === 'arrow' ? ARROW_H : size.h,
      branches: type === 'cactus' ? randomBranches() : [],
      lift: type === 'arrow' ? (Math.random() < 0.5 ? ARROW_LOW_LIFT : ARROW_HIGH_LIFT) : 0,
      phase: Math.random() * Math.PI * 2,
    };
    o.el = buildObstacleEl(o);
    return o;
  }

  function clearObstacles() {
    game.obstacles.forEach((o) => o.el.remove());
    game.obstacles = [];
  }

  function resetGameState() {
    game.playing = false;
    game.gameOver = false;
    game.charging = false;
    game.score = 0;
    game.isNewHighScore = false;
    game.lift = 0;
    game.liftVel = 0;
    game.landTimer = 0;
    game.squashX = 1;
    game.squashY = 1;
    game.time = 0;
    game.acc = 0;
    game.lastTs = null;
    game.dust = [];
    clearObstacles();
    // Always open with one mid-size cactus so the first jump is a gentle one.
    const first = { x: 300, type: 'cactus', w: 14, h: 30, branches: randomBranches(), lift: 0, phase: 0 };
    first.el = buildObstacleEl(first);
    game.obstacles.push(first);
  }

  function measureArea() {
    game.areaW = gameEls.area.clientWidth || 320;
  }

  function spawnDust() {
    const baseX = BALL_LEFT + BALL_R;
    for (let i = 0; i < 4; i += 1) {
      const dir = i < 2 ? -1 : 1;
      game.dust.push({
        x: baseX + dir * (10 + Math.random() * 4),
        y: 0,
        vx: dir * (18 + Math.random() * 22) - BASE_SPEED * speedMult() * 0.35,
        vy: 14 + Math.random() * 18,
        age: 0,
      });
    }
    if (game.dust.length > DUST_POOL) game.dust.splice(0, game.dust.length - DUST_POOL);
  }

  /* Distance from the ball's centre to the obstacle box, in "lift" coordinates
     (y measured up from the ground). Ball counts as hit when closer than its radius. */
  function ballHits(left, right, bottom, top) {
    const cx = BALL_LEFT + BALL_R;
    const cy = game.lift + BALL_R;
    const nx = Math.max(left, Math.min(cx, right));
    const ny = Math.max(bottom, Math.min(cy, top));
    const dx = cx - nx, dy = cy - ny;
    const r = BALL_R - HIT_FORGIVE;
    return dx * dx + dy * dy < r * r;
  }

  function step(dt) {
    const ms = dt * 1000;
    game.time += ms;
    const speed = BASE_SPEED * speedMult();

    const wasGrounded = game.lift === 0;
    const charging = game.charging && (game.time - game.chargeStart) < MAX_HOLD;
    const gravity = game.liftVel > 0 ? GRAVITY_UP * (charging ? HOLD_GRAVITY_MULT : 1) : GRAVITY_DOWN;
    game.liftVel -= gravity * dt;
    game.lift = Math.max(0, game.lift + game.liftVel * dt);
    if (game.lift === 0) game.liftVel = 0;
    if (!wasGrounded && game.lift === 0) {
      game.landTimer = LAND_SQUASH_MS;
      spawnDust();
    }

    const areaW = game.areaW;
    game.cloud1X -= CLOUD1_SPEED * dt; if (game.cloud1X < -50) game.cloud1X = areaW + 20;
    game.cloud2X -= CLOUD2_SPEED * dt; if (game.cloud2X < -50) game.cloud2X = areaW + 50;
    game.groundOffset = (game.groundOffset - speed * dt) % GROUND_TILE;
    game.mesaFarX = (game.mesaFarX - MESA_FAR_SPEED * speedMult() * dt) % MESA_FAR_TILE;
    game.mesaNearX = (game.mesaNearX - MESA_NEAR_SPEED * speedMult() * dt) % MESA_NEAR_TILE;
    // Roll without slipping: the ball turns by the distance the ground moves.
    game.spin = (game.spin + (speed * dt) / (Math.PI * BALL_D) * 360) % 360;

    let targetSX = 1, targetSY = 1;
    if (game.landTimer > 0) { game.landTimer -= ms; targetSX = 1.28; targetSY = 0.76; }
    else if (game.liftVel > 150) { targetSX = 0.9; targetSY = 1.12; }
    else if (game.liftVel < -150) { targetSX = 0.94; targetSY = 1.07; }
    const k = 1 - Math.exp(-SQUASH_RATE * (game.landTimer > 0 ? 2 : 1) * dt);
    game.squashX += (targetSX - game.squashX) * k;
    game.squashY += (targetSY - game.squashY) * k;

    game.dust.forEach((p) => {
      p.age += ms;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy -= 30 * dt;
    });
    game.dust = game.dust.filter((p) => p.age < DUST_LIFE);

    let passedCount = 0;
    game.obstacles.forEach((o) => { o.x -= (o.type === 'arrow' ? speed * ARROW_SPEED_MULT : speed) * dt; });
    game.obstacles = game.obstacles.filter((o) => {
      if (o.x < -o.w - 30) { passedCount += 1; o.el.remove(); return false; }
      return true;
    });
    const last = game.obstacles[game.obstacles.length - 1];
    // Wider gaps at higher speed keep every gap jumpable.
    const gap = MIN_GAP * speedMult();
    if (game.obstacles.length < MAX_OBS && (!last || last.x < areaW - gap - Math.random() * GAP_JITTER)) {
      game.obstacles.push(spawnObstacle(areaW + 10));
    }
    if (passedCount) {
      game.score += passedCount;
      renderHud();
    }

    const hit = game.obstacles.some((o) => (o.type === 'arrow'
      ? ballHits(o.x, o.x + o.w, o.lift, o.lift + o.h)
      : ballHits(o.x, o.x + o.w, 0, o.h)
        || o.armBoxes.some((a) => ballHits(o.x + a.l, o.x + a.r, a.b, a.t))));
    if (hit) endGame();
  }

  function endGame() {
    stopLoop();
    game.playing = false;
    game.gameOver = true;
    game.charging = false;
    if (game.score > game.highScore) {
      game.highScore = game.score;
      game.isNewHighScore = true;
      saveHighScore(game.highScore);
      gaEvent('footer_game_high_score', { value: game.highScore });
    }
    renderHud();
    renderFrame();
  }

  /* HUD, overlay, hint and sky tint: only when the state or score changes. */
  function renderHud() {
    gameEls.score.textContent = game.score;
    gameEls.best.textContent = game.highScore > 0 ? `best ${game.highScore}` : '';
    gameEls.overlay.hidden = !game.gameOver;
    if (game.gameOver) {
      const status = game.isNewHighScore ? 'new high score!' : (game.highScore > 0 ? `best ${game.highScore}` : '');
      gameEls.overlay.textContent = [`Score ${game.score}`, status, 'tap to retry'].filter(Boolean).join(' · ');
    } else {
      gameEls.overlay.textContent = '';
    }

    gameEls.hint.innerHTML = '';
    if (game.playing) {
      gameEls.hint.textContent = 'tap or press space to jump, hold to jump higher';
    } else if (game.gameOver) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'link-button';
      btn.textContent = 'Play again';
      btn.addEventListener('click', startGame);
      gameEls.hint.appendChild(btn);
    } else {
      gameEls.hint.textContent = 'tap or press space to start';
    }

    const dusk = Math.min(1, game.score / DUSK_FULL_SCORE);
    gameEls.dusk.style.opacity = (dusk * 0.9).toFixed(3);
    gameEls.sun.style.transform = `translate3d(0, ${(dusk * 22).toFixed(1)}px, 0)`;
    gameEls.sun.classList.toggle('game-sun-low', dusk > 0.5);
  }

  /* Everything that moves: every animation frame while playing. */
  function renderFrame() {
    gameEls.cloud1.style.transform = `translate3d(${game.cloud1X.toFixed(1)}px, 0, 0)`;
    gameEls.cloud2.style.transform = `translate3d(${game.cloud2X.toFixed(1)}px, 0, 0)`;
    gameEls.mesaFar.style.backgroundPositionX = game.mesaFarX.toFixed(1) + 'px';
    gameEls.mesaNear.style.backgroundPositionX = game.mesaNearX.toFixed(1) + 'px';
    gameEls.ground.style.backgroundPositionX = game.groundOffset.toFixed(1) + 'px';

    const ballY = GROUND_Y - BALL_D - game.lift;
    gameEls.ball.style.transform =
      `translate3d(${BALL_LEFT}px, ${ballY.toFixed(1)}px, 0) scale(${game.squashX.toFixed(3)}, ${game.squashY.toFixed(3)})`;
    gameEls.ballSpin.style.transform = `rotate(${game.spin.toFixed(1)}deg)`;

    const h = Math.min(1, game.lift / 110);
    gameEls.ballShadow.style.transform = `scaleX(${(1 - h * 0.55).toFixed(3)})`;
    gameEls.ballShadow.style.opacity = (1 - h * 0.6).toFixed(3);

    const bobT = game.time / 1000;
    game.obstacles.forEach((o) => {
      const bob = o.type === 'arrow' ? Math.sin(bobT * 14 + o.phase) * 1.5 : 0;
      o.el.style.transform = `translate3d(${o.x.toFixed(1)}px, ${bob.toFixed(1)}px, 0)`;
    });

    dustEls.forEach((el, i) => {
      const p = game.dust[i];
      if (!p) { el.style.opacity = '0'; return; }
      const t = p.age / DUST_LIFE;
      el.style.opacity = (0.9 * (1 - t * t)).toFixed(3);
      el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${(GROUND_Y - 4 - p.y).toFixed(1)}px, 0) scale(${(0.6 + t * 0.9).toFixed(3)})`;
    });
  }

  function frame(ts) {
    game.raf = 0;
    if (!game.playing) return;
    if (game.lastTs === null) game.lastTs = ts;
    game.acc += Math.min(MAX_FRAME_MS, Math.max(0, ts - game.lastTs));
    game.lastTs = ts;
    while (game.acc >= STEP_MS && game.playing) {
      step(STEP_MS / 1000);
      game.acc -= STEP_MS;
    }
    renderFrame();
    if (game.playing) game.raf = requestAnimationFrame(frame);
  }

  function stopLoop() {
    if (game.raf) { cancelAnimationFrame(game.raf); game.raf = 0; }
  }

  function startGame() {
    stopLoop();
    resetGameState();
    measureArea();
    game.playing = true;
    renderHud();
    renderFrame();
    game.raf = requestAnimationFrame(frame);
    gaEvent('footer_game_start');
  }

  function pressJump() {
    if (game.playing && game.lift === 0 && !game.charging) {
      game.charging = true;
      game.chargeStart = game.time;
      game.liftVel = JUMP_VEL;
      game.landTimer = 0;
      game.squashX = 0.86;
      game.squashY = 1.16;
    }
  }

  function releaseJump() {
    game.charging = false;
  }

  function closeGame() {
    stopLoop();
    game.showing = false;
    resetGameState();
    gameEls.wrap.hidden = true;
    renderHud();
    renderFrame();
  }

  function openGame() {
    game.showing = true;
    resetGameState();
    gameEls.wrap.hidden = false;
    measureArea();
    renderHud();
    renderFrame();
    gaEvent('footer_game_open');
  }

  gameEls.toggle.addEventListener('click', () => {
    if (game.showing) closeGame();
    else openGame();
  });

  // Pointer events cover mouse, touch and pen without the duplicate
  // touch-then-mouse events that used to make the ball jump on start.
  gameEls.area.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    e.preventDefault();
    if (game.playing) pressJump();
    else startGame();
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((type) => {
    gameEls.area.addEventListener(type, releaseJump);
  });

  const isJumpKey = (e) => e.code === 'Space' || e.key === ' ';
  window.addEventListener('keydown', (e) => {
    if (!game.showing || !isJumpKey(e)) return;
    e.preventDefault();
    if (e.repeat) return;
    if (game.playing) pressJump();
    else startGame();
  });
  window.addEventListener('keyup', (e) => {
    if (!game.showing || !isJumpKey(e)) return;
    e.preventDefault();
    releaseJump();
  });

  window.addEventListener('resize', () => { if (game.showing) measureArea(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && (game.playing || game.showing)) closeGame();
  });
  window.addEventListener('blur', () => {
    if (game.playing || game.showing) closeGame();
  });

  /* ---------- Init ---------- */

  renderTimeline();
  renderSkillGroups();
  renderEducation();
  resetGameState();
  renderHud();
  renderFrame();
  applyRoute();
})();
