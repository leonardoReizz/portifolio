/* =========================================================
   Leonardo Reis — Noir
   Motion (motion.dev) para toda a animação, Matter.js para a
   física dos elementos que caem na home.
   ========================================================= */
(() => {
  'use strict';

  const P = window.PROFILE || {};
  const PROJECTS = window.PROJECTS || [];
  const M = window.Motion;
  const MJ = window.Matter;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const MOTION = !!(M && M.animate) && !reduce;

  const EASE = [0.16, 1, 0.3, 1];
  const EASE_IO = [0.76, 0, 0.24, 1];
  const root = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const pad = (n, l = 2) => String(n).padStart(l, '0');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const C = P.contact || {};
  const EMAIL = C.email || 'amarantee.reis@gmail.com';
  const LABELS = { home: 'Início', projetos: 'Projetos', experiencia: 'Experiência', contato: 'Contato' };

  /* ---------- motion helpers ---------- */
  const toArr = (els) => (Array.isArray(els) ? els : [els]);
  const clearStyle = (el) => { el.style.removeProperty('transform'); el.style.removeProperty('opacity'); el.style.removeProperty('filter'); };
  // anima e devolve o controle do estilo ao CSS (hovers continuam funcionando)
  function play(els, kf, opts) {
    const a = M.animate(els, kf, opts);
    a.then(() => toArr(els).forEach(clearStyle), () => {});
    return a;
  }
  const hide = (els, y = 36) => toArr(els).forEach((el) => { el.style.opacity = '0'; el.style.transform = `translateY(${typeof y === 'number' ? y + 'px' : y})`; });

  /* ---------- ticker global ---------- */
  const tickers = new Set();
  let lastFrame = performance.now();
  (function loop(t) {
    const dt = Math.min((t - lastFrame) / 1000, 0.05);
    lastFrame = t;
    tickers.forEach((f) => f(t, dt));
    requestAnimationFrame(loop);
  })(lastFrame);

  /* ---------- divisão de texto ---------- */
  function split(el) {
    if (el._chars) return el._chars;
    const label = el.textContent.replace(/\s+/g, ' ').trim();
    const chars = [];
    const visual = document.createElement('span');
    visual.setAttribute('aria-hidden', 'true');
    while (el.firstChild) visual.appendChild(el.firstChild);
    const walk = (node) => {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span');
            w.className = 'w';
            Array.from(part).forEach((ch) => {
              const c = document.createElement('span');
              c.className = 'c';
              c.textContent = ch;
              w.appendChild(c);
              chars.push(c);
            });
            frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(visual);
    const sr = document.createElement('span');
    sr.className = 'sr-only';
    sr.textContent = label;
    el.append(sr, visual);
    el._chars = chars;
    return chars;
  }
  function splitWords(el) {
    if (el._words) return el._words;
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    el._words = words.map((w, i) => {
      const s = document.createElement('span');
      s.className = 'mw';
      s.textContent = w;
      el.appendChild(s);
      if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
      return s;
    });
    return el._words;
  }

  /* =========================================================
     Conteúdo a partir de data.js
     ========================================================= */
  const initials = (t) => { const p = t.split(/\s+/); return p.length > 1 ? p[0][0] + p[1][0] : t.slice(0, 2); };

  $$('[data-email-link]').forEach((a) => {
    a.href = 'mailto:' + EMAIL;
    if (!a.hasAttribute('data-keep-text')) a.textContent = EMAIL;
  });
  $$('[data-linkedin]').forEach((a) => (a.href = C.linkedin || '#'));
  $$('[data-github]').forEach((a) => (a.href = C.github || '#'));
  $$('[data-total]').forEach((e) => {
    if (e.hasAttribute('data-num')) e.dataset.num = PROJECTS.length;
    e.textContent = PROJECTS.length;
  });

  $('.principles').innerHTML = (P.principles || []).map(([t, d], i) =>
    `<li class="principle"><span>${pad(i + 1)}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('');

  const rowsHTML = (list) => list.map((p) => {
    const i = PROJECTS.indexOf(p);
    return `<a class="row" href="#/projetos/${esc(p.slug)}" data-i="${i}" data-year="${esc(p.year)}" data-cursor="Abrir">
      <span class="row-num">${pad(i + 1)}</span><span class="row-title">${esc(p.title)}</span>
      <span class="row-kind">${esc(p.kind)}</span><span class="row-year">${esc(p.year)}</span>
      <span class="row-arrow" aria-hidden="true"><i>→</i></span></a>`;
  }).join('');
  const featured = (P.featured || []).map((s) => PROJECTS.find((p) => p.slug === s)).filter(Boolean);
  $('[data-rows="featured"]').innerHTML = rowsHTML(featured.length ? featured : PROJECTS.slice(0, 4));
  const allRows = $('[data-rows="all"]');
  allRows.innerHTML = rowsHTML(PROJECTS);

  if (!fine) { const lead = $('[data-view="projetos"] .lead'); if (lead) lead.textContent = 'Produtos reais, construídos de ponta a ponta. Toque para abrir o estudo de caso.'; }
  if (!fine) { const hint = $('.hero-hint'); if (hint) hint.lastChild.textContent = ' Toque e arraste os elementos'; }

  // filtros por ano
  const filters = $('.filters');
  const years = [...new Set(PROJECTS.map((p) => p.year))].sort((a, b) => b - a);
  filters.insertAdjacentHTML('beforeend', [['all', 'Todos', PROJECTS.length], ...years.map((y) => [y, y, PROJECTS.filter((p) => p.year === y).length])]
    .map(([v, l, n]) => `<button type="button" data-filter="${esc(v)}" aria-pressed="${v === 'all'}">${esc(l)}<sup>${n}</sup></button>`).join(''));

  // timeline
  const tlItem = (e) => `<li class="tl-item"><span class="tl-dot" aria-hidden="true"></span>
    <p class="tl-when">${esc(e.when)}</p><h3>${esc(e.org)}</h3><p class="tl-role">${esc(e.role)}</p><p class="tl-desc">${esc(e.desc)}</p>${(e.links || []).length ? `<p class="tl-links">${e.links.map(([l, u]) =>
      `<a href="${esc(u)}" target="_blank" rel="noopener" data-cursor="Abrir"><span class="roll" data-text="${esc(l)}"><span>${esc(l)}</span></span> <i aria-hidden="true">↗</i></a>`).join('')}</p>` : ''}${(e.jobs || []).length ? `<ul class="tl-jobs">${e.jobs.map((j) =>
      `<li><a href="${esc(j.url)}" target="_blank" rel="noopener" data-cursor="Abrir"><span class="tl-jobs-when">${esc(j.when)}</span><span class="tl-jobs-name">${esc(j.name)} <i aria-hidden="true">↗</i></span><span class="tl-jobs-url">${esc(j.label)}</span><span class="tl-jobs-desc">${esc(j.desc)}</span></a></li>`).join('')}</ul>` : ''}</li>`;
  const exp = P.experience || [];
  $('[data-tl="work"] ol').innerHTML = exp.filter((e) => !e.edu).map(tlItem).join('');
  $('[data-tl="edu"] ol').innerHTML = exp.filter((e) => e.edu).map(tlItem).join('');
  $('.tools-list').innerHTML = (P.tools || []).map((t) => `<li>${esc(t)}</li>`).join('');

  // links de contato
  const linkDefs = [
    ['LinkedIn', C.linkedin, 'in/leonardoreiss', true],
    ['GitHub', C.github, 'github.com/leonardoReizz', true],
    ['Telefone', C.phoneHref, C.phone, false],
  ].filter((l) => l[1]);
  $('[data-links]').innerHTML = linkDefs.map(([t, href, v, ext], i) =>
    `<li><a href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ''} data-cursor="${ext ? 'Abrir' : 'Ligar'}">
      <span class="l-n">${pad(i + 1)}</span><span class="l-t">${esc(t)}</span><span class="l-v">${esc(v)}</span><span class="l-a" aria-hidden="true"><i>→</i></span></a></li>`).join('');

  // relógio (Santa Catarina)
  const fmt = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });
  const clock = () => $$('[data-clock]').forEach((t) => (t.textContent = fmt.format(new Date())));
  clock();
  setInterval(clock, 15000);

  /* =========================================================
     Cursor + preview flutuante
     ========================================================= */
  const pointer = { x: -200, y: -200 };
  addEventListener('pointermove', (e) => { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });

  if (fine && MOTION) {
    root.classList.add('has-cursor');
    const cur = $('.cursor'), dot = $('.cursor-dot'), ring = $('.cursor-ring'), lab = $('.cursor-label');
    let rx = -200, ry = -200;
    tickers.add(() => {
      rx += (pointer.x - rx) * 0.2;
      ry += (pointer.y - ry) * 0.2;
      dot.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
    });
    document.addEventListener('pointerover', (e) => {
      const t = e.target.closest('[data-cursor], a, button');
      cur.classList.toggle('is-label', !!(t && t.dataset.cursor));
      cur.classList.toggle('is-link', !!(t && !t.dataset.cursor));
      if (t && t.dataset.cursor) lab.textContent = t.dataset.cursor;
    });
    document.addEventListener('pointerdown', () => cur.classList.add('is-down'));
    document.addEventListener('pointerup', () => cur.classList.remove('is-down'));
    document.documentElement.addEventListener('pointerleave', () => cur.classList.add('is-hidden'));
    document.documentElement.addEventListener('pointerenter', () => cur.classList.remove('is-hidden'));

    // preview de projeto que segue o mouse
    const pv = $('.preview'), pvIn = $('.preview-in'), pvArt = $('.preview-art'), pvMark = $('.art-mark', pvArt);
    const pvTitle = $('.preview-title'), pvKind = $('.preview-kind');
    let px = 0, py = 0, rot = 0, shown = false, activeRow = null;
    tickers.add(() => {
      const nx = px + (pointer.x - px) * 0.14, ny = py + (pointer.y - py) * 0.14;
      rot += (clamp((nx - px) * 0.9, -14, 14) - rot) * 0.12;
      px = nx; py = ny;
      pv.style.transform = `translate3d(${px - pv.offsetWidth / 2}px, ${py - pv.offsetHeight / 2}px, 0) rotate(${rot}deg)`;
    });
    document.addEventListener('pointerover', (e) => {
      const row = e.target.closest('.row');
      if (row === activeRow) return;
      activeRow = row;
      if (row) {
        const i = +row.dataset.i, p = PROJECTS[i];
        pvArt.className = `preview-art art art-${i % 5}`;
        pvMark.textContent = initials(p.title);
        pvTitle.textContent = p.title;
        pvKind.textContent = p.year;
        if (!shown) { px = pointer.x; py = pointer.y; }
        shown = true;
        M.animate(pvIn, { scale: 1, opacity: 1 }, { type: 'spring', stiffness: 260, damping: 24 });
        M.animate(pvMark, { y: ['40%', '0%'], opacity: [0, 1] }, { duration: 0.6, ease: EASE });
      } else if (shown) {
        shown = false;
        M.animate(pvIn, { scale: 0, opacity: 0 }, { duration: 0.35, ease: EASE_IO });
      }
    });
  }

  /* ---------- botões: fill a partir do ponteiro + magnetismo ---------- */
  $$('.btn').forEach((el) => {
    const setXY = (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
      return r;
    };
    el.addEventListener('pointerenter', setXY);
    el.addEventListener('pointerleave', (e) => {
      setXY(e);
      if (MOTION && fine && el.classList.contains('magnetic')) M.animate(el, { x: 0, y: 0 }, { type: 'spring', stiffness: 180, damping: 12, mass: 0.7 });
    });
    if (MOTION && fine && el.classList.contains('magnetic')) {
      el.addEventListener('pointermove', (e) => {
        const r = setXY(e);
        M.animate(el, { x: (e.clientX - r.left - r.width / 2) * 0.22, y: (e.clientY - r.top - r.height / 2) * 0.35 }, { type: 'spring', stiffness: 260, damping: 20, mass: 0.6 });
      });
    }
  });

  /* =========================================================
     HERO — elementos que caem (Matter.js)
     ========================================================= */
  const Hero = (() => {
    const hero = $('[data-hero]'), drop = $('[data-drop]');
    const small = innerWidth < 640;
    const chips = small ? ['React', 'Go', 'Kubernetes'] : ['TypeScript', 'React', 'Node.js', 'Go', 'Kubernetes', 'PostgreSQL'];
    const defs = [
      ...chips.map((t) => ({ cls: 'b-chip', text: t })),
      { cls: 'b-sq' },
      { cls: 'b-ring', round: true },
      ...(small ? [] : [{ cls: 'b-star', round: true, text: '✦' }, { cls: 'b-dot', round: true }]),
      ...(small ? [] : [{ cls: 'b-chip', text: (P.base || 'Santa Catarina, BR').replace(', ', ' — ') }]),
      { cls: 'b-time', html: 'Criando software há <b>5+ anos</b>' },
      { cls: 'b-role', text: P.role || 'Engenheiro de Software Full-stack' },
      { cls: 'b-mail', tag: 'a', text: EMAIL, key: 'mail', cursor: 'E-mail' },
      { cls: 'b-name', text: P.name || 'Leonardo Reis', key: 'name', heavy: true },
    ];
    const items = defs.map((d) => {
      const el = document.createElement(d.tag || 'span');
      el.className = `b ${d.cls}`;
      el.dataset.cursor = d.cursor || 'Arraste';
      if (d.tag === 'a') { el.href = 'mailto:' + EMAIL; el.tabIndex = -1; el.draggable = false; }
      if (d.html) el.innerHTML = d.html; else if (d.text) el.textContent = d.text;
      drop.appendChild(el);
      return { ...d, el, body: null, w: 0, h: 0 };
    });

    const physics = MOTION && !!MJ;
    if (!physics) {
      drop.classList.add('static');
      hero.classList.add('is-static');
      return { drop() {}, pause() {} };
    }

    const { Engine, Bodies, Body, Composite, Constraint, Sleeping, Query } = MJ;
    const STEP = 1000 / 60;
    let engine = null, floor = null, W = 0, H = 0, timers = [], active = false, visible = true, drag = null, acc = 0;
    const running = () => active && visible && !document.hidden;

    const local = (e) => { const r = drop.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

    function render() {
      for (const it of items) {
        if (!it.body) continue;
        const { x, y } = it.body.position;
        it.el.style.transform = `translate3d(${x - it.w / 2}px, ${y - it.h / 2}px, 0) rotate(${it.body.angle}rad)`;
      }
    }

    // reserva altura para a pilha a partir da área real dos elementos
    function reserve() {
      const w = drop.clientWidth || innerWidth;
      const area = items.reduce((a, it) => a + it.el.offsetWidth * it.el.offsetHeight, 0);
      hero.style.setProperty('--drop-h', `${Math.round(clamp((area * 2.3) / w, 220, 640))}px`);
    }

    function makeWorld() {
      reserve();
      W = drop.clientWidth;
      H = drop.clientHeight;
      engine = Engine.create({ enableSleeping: true, positionIterations: 8, velocityIterations: 6 });
      engine.gravity.y = 1.05;
      const o = { isStatic: true, friction: 0.6, restitution: 0.2 };
      floor = Bodies.rectangle(W / 2, H + 100, W * 3, 200, o);
      Composite.add(engine.world, [
        floor,
        Bodies.rectangle(-100, H / 2 - 1500, 200, H + 3400, o),
        Bodies.rectangle(W + 100, H / 2 - 1500, 200, H + 3400, o),
      ]);
    }

    function spawn(it) {
      it.w = it.el.offsetWidth;
      it.h = it.el.offsetHeight;
      const half = it.w / 2;
      const x = it.key === 'name'
        ? clamp(W * rand(0.38, 0.62), half + 8, Math.max(half + 8, W - half - 8))
        : (W > it.w + 20 ? rand(half + 10, W - half - 10) : W / 2);
      const y = -it.h / 2 - rand(20, 90);
      const opts = { restitution: 0.32, friction: 0.45, frictionStatic: 0.6, frictionAir: 0.014, density: it.heavy ? 0.003 : 0.0016, sleepThreshold: 50 };
      const radius = Math.min(parseFloat(getComputedStyle(it.el).borderTopLeftRadius) || 0, it.h / 2, it.w / 2) - 0.5;
      const b = it.round
        ? Bodies.circle(x, y, half, opts, 28)
        : Bodies.rectangle(x, y, it.w, it.h, radius > 1 ? { ...opts, chamfer: { radius } } : opts);
      const tilt = it.key ? (W < 700 ? 0.06 : 0.14) : 0.3;
      Body.setAngle(b, rand(-tilt, tilt));
      Body.setAngularVelocity(b, it.key ? rand(-0.008, 0.008) : rand(-0.03, 0.03));
      Body.setVelocity(b, { x: rand(-2, 2), y: rand(3, 6) });
      it.body = b;
      b.plugin.it = it;
      Composite.add(engine.world, b);
      it.el.classList.add('on');
    }

    function dropAll(delay = 0) {
      clearTimers();
      release();
      items.forEach((it) => { it.body = null; it.el.classList.remove('on'); });
      makeWorld();
      let t = delay;
      items.forEach((it) => {
        t += it.key === 'name' ? 380 : it.key ? 220 : 95;
        timers.push(setTimeout(() => active && spawn(it), t));
      });
      active = true;
    }

    // "soltar de novo": o chão some, tudo cai pra fora, e tudo cai de novo
    function redrop() {
      if (!engine) return dropAll(0);
      release();
      Composite.remove(engine.world, floor);
      items.forEach((it) => it.body && Sleeping.set(it.body, false));
      clearTimers();
      timers.push(setTimeout(() => dropAll(0), 900));
    }

    tickers.add((t, dt) => {
      if (!engine || !running()) return;
      acc += dt * 1000;
      let n = 0;
      while (acc >= STEP && n < 4) {
        for (const it of items) {
          const b = it.body;
          if (!b) continue;
          const v = b.velocity, s = Math.hypot(v.x, v.y);
          if (s > 42) Body.setVelocity(b, { x: (v.x / s) * 42, y: (v.y / s) * 42 });
          if (b.position.y > H + 600 && engine.world.bodies.includes(floor)) Body.setPosition(b, { x: W / 2, y: -200 });
        }
        Engine.update(engine, STEP);
        acc -= STEP;
        n++;
      }
      if (n === 4) acc = 0;
      render();
    });

    // arrastar e arremessar
    function release() {
      if (!drag) return;
      Composite.remove(engine.world, drag.c);
      drag.it.el.classList.remove('grab');
      drag.it.el._dragged = drag.moved;
      drag = null;
    }
    items.forEach((it) => {
      const el = it.el;
      el.addEventListener('pointerdown', (e) => {
        if (!it.body || !engine) return;
        e.preventDefault();
        el.setPointerCapture(e.pointerId);
        const pt = local(e), b = it.body;
        Sleeping.set(b, false);
        drag = {
          it, id: e.pointerId, sx: e.clientX, sy: e.clientY, moved: false,
          c: Constraint.create({ pointA: { ...pt }, bodyB: b, pointB: { x: pt.x - b.position.x, y: pt.y - b.position.y }, stiffness: 0.16, damping: 0.08, length: 0 }),
        };
        Composite.add(engine.world, drag.c);
        el.classList.add('grab');
      });
      el.addEventListener('pointermove', (e) => {
        if (!drag || drag.id !== e.pointerId) return;
        const pt = local(e);
        drag.c.pointA.x = pt.x;
        drag.c.pointA.y = pt.y;
        if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) drag.moved = true;
        Sleeping.set(it.body, false);
      });
      el.addEventListener('pointerup', release);
      el.addEventListener('pointercancel', release);
      el.addEventListener('click', (e) => { if (el._dragged) e.preventDefault(); el._dragged = false; });
    });

    // passar o mouse empurra os elementos
    if (fine) {
      let lx = 0, ly = 0;
      hero.addEventListener('pointermove', (e) => {
        const dx = e.clientX - lx, dy = e.clientY - ly;
        lx = e.clientX; ly = e.clientY;
        if (drag || !engine || !running()) return;
        const bodies = items.filter((it) => it.body).map((it) => it.body);
        Query.point(bodies, local(e)).forEach((b) => {
          Sleeping.set(b, false);
          Body.setVelocity(b, { x: b.velocity.x + clamp(dx * 0.07, -5, 5), y: b.velocity.y + clamp(dy * 0.07, -5, 5) });
        });
      });
    }

    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(hero);
    let lastW = 0;
    new ResizeObserver(() => {
      if (!active || !engine) return;
      const w = drop.clientWidth, h = drop.clientHeight;
      if (!lastW) { lastW = w; return; }
      if (Math.abs(w - lastW) > 40) {
        lastW = w;
        clearTimeout(Hero._rt);
        Hero._rt = setTimeout(() => dropAll(0), 220);
      } else if (h !== H) {
        H = h;
        Body.setPosition(floor, { x: W / 2, y: H + 100 });
        items.forEach((it) => it.body && Sleeping.set(it.body, false));
      }
    }).observe(drop);

    $('[data-redrop]').addEventListener('click', redrop);

    return {
      drop: (ms) => { lastW = drop.clientWidth; dropAll(ms); },
      pause: () => { active = false; clearTimers(); release(); },
    };
  })();

  /* =========================================================
     Marquee guiado pela velocidade do scroll
     ========================================================= */
  const Marquee = (() => {
    const track = $('.marquee-track');
    track.innerHTML += track.innerHTML;
    let x = 0, dir = -1, boost = 0, on = false, lastY = scrollY;
    addEventListener('scroll', () => {
      const dy = scrollY - lastY;
      lastY = scrollY;
      if (!dy) return;
      dir = dy > 0 ? -1 : 1;
      boost = Math.min(boost + Math.abs(dy) * 9, 1600);
    }, { passive: true });
    if (MOTION) tickers.add((t, dt) => {
      if (!on) return;
      boost *= 0.92;
      x += dir * (70 + boost) * dt;
      const half = track.scrollWidth / 2;
      if (half) { if (x <= -half) x += half; if (x > 0) x -= half; }
      track.style.transform = `translate3d(${x}px, 0, 0)`;
    });
    return { start: () => (on = true), stop: () => (on = false) };
  })();

  /* =========================================================
     Header: indicador, glass ao rolar, esconder ao descer
     ========================================================= */
  const hdr = $('.hdr'), ind = $('.hdr-ind');
  let navActive = null;
  function placeInd(animate) {
    if (!navActive) {
      if (MOTION && animate) M.animate(ind, { opacity: 0 }, { duration: 0.3 }); else ind.style.opacity = '0';
      return;
    }
    const to = { x: navActive.offsetLeft, width: navActive.offsetWidth, opacity: 1 };
    if (MOTION && animate && ind.style.opacity !== '0' && ind.style.opacity !== '') {
      M.animate(ind, to, { type: 'spring', stiffness: 380, damping: 32 });
    } else if (MOTION) {
      M.animate(ind, { x: to.x, width: to.width }, { duration: 0 });
      M.animate(ind, { opacity: 1 }, { duration: 0.4 });
    } else {
      ind.style.transform = `translateX(${to.x}px)`; ind.style.width = to.width + 'px'; ind.style.opacity = '1';
    }
  }
  function setNav(view, animate) {
    const key = view === 'projeto' ? 'projetos' : view;
    navActive = null;
    $$('[data-nav]').forEach((a) => {
      if (a.dataset.nav === key) { a.setAttribute('aria-current', 'page'); navActive = a; } else a.removeAttribute('aria-current');
    });
    placeInd(animate);
  }
  addEventListener('resize', () => placeInd(false));

  let lastScroll = scrollY, hdrHidden = false, menuOpen = false;
  addEventListener('scroll', () => {
    const y = scrollY, dy = y - lastScroll;
    hdr.classList.toggle('is-solid', y > 24);
    if (MOTION && Math.abs(dy) > 4) {
      if (dy > 0 && y > 240 && !hdrHidden && !menuOpen) { hdrHidden = true; M.animate(hdr, { y: '-110%' }, { duration: 0.6, ease: EASE_IO }); }
      else if (dy < 0 && hdrHidden) { hdrHidden = false; M.animate(hdr, { y: '0%' }, { duration: 0.7, ease: EASE }); }
    }
    lastScroll = y;
  }, { passive: true });
  const showHeader = () => { if (hdrHidden) { hdrHidden = false; M.animate(hdr, { y: '0%' }, { duration: 0 }); } };

  // barra de progresso do scroll
  const bar = $('.progress');
  if (MOTION) M.scroll((p) => { bar.style.transform = `scaleX(${p})`; });

  /* ---------- menu mobile ---------- */
  const menuBtn = $('.hdr-menu'), menu = $('#menu');
  function openMenu() {
    menuOpen = true;
    menu.hidden = false;
    menuBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    if (MOTION) {
      M.animate(menu, { clipPath: ['circle(0% at 100% 0%)', 'circle(150% at 100% 0%)'] }, { duration: 0.9, ease: EASE_IO });
      play($$('nav a', menu), { y: [90, 0], opacity: [0, 1] }, { duration: 1, ease: EASE, delay: M.stagger(0.06, { startDelay: 0.25 }) });
    }
  }
  async function closeMenu(animate = true) {
    if (!menuOpen) return;
    menuOpen = false;
    menuBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    if (MOTION && animate) await M.animate(menu, { clipPath: 'circle(0% at 100% 0%)' }, { duration: 0.6, ease: EASE_IO });
    menu.hidden = true;
  }
  menuBtn.addEventListener('click', () => (menuOpen ? closeMenu() : openMenu()));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen) { closeMenu(); menuBtn.focus(); } });

  /* =========================================================
     Animações por view
     ========================================================= */
  let cleanup = [];
  const onInView = (el, fn, amount = 0.15) => cleanup.push(M.inView(el, () => { fn(); }, { amount }));

  function setupView(container, base) {
    const vh = innerHeight;
    const delayOf = (el) => (+(el.dataset.delay || 0)) + (el.getBoundingClientRect().top < vh ? base : 0);

    $$('[data-split]', container).forEach((el) => {
      const chars = split(el);
      if (!MOTION) return;
      chars.forEach((c) => (c.style.transform = 'translateY(110%) rotate(6deg)'));
      const d = delayOf(el);
      onInView(el, () => play(chars, { y: ['110%', '0%'], rotate: [6, 0] }, { duration: 1.15, ease: EASE, delay: M.stagger(0.024, { startDelay: d }) }), 0.1);
    });

    if (!MOTION) {
      $$('[data-num]', container).forEach((el) => (el.textContent = el.dataset.num));
      $$('.tl-line', container).forEach((l) => (l.style.transform = 'scaleY(1)'));
      $$('.tl-item', container).forEach((i) => i.classList.add('lit'));
      return;
    }

    $$('[data-reveal]', container).forEach((el) => {
      hide(el, 36);
      const d = delayOf(el);
      onInView(el, () => play(el, { opacity: [0, 1], y: [36, 0] }, { duration: 1.1, ease: EASE, delay: d }));
    });

    $$('[data-stagger]', container).forEach((g) => {
      const kids = Array.from(g.children);
      if (!kids.length) return;
      hide(kids, 44);
      const d = delayOf(g);
      onInView(g, () => play(kids, { opacity: [0, 1], y: [44, 0] }, { duration: 1.1, ease: EASE, delay: M.stagger(0.07, { startDelay: d }) }), 0.1);
    });

    $$('.row:not([hidden]), .links a', container).forEach((row) => {
      const parts = Array.from(row.children);
      hide(parts, '70%');
      const d = delayOf(row);
      onInView(row, () => play(parts, { opacity: [0, 1], y: ['70%', '0%'] }, { duration: 1, ease: EASE, delay: M.stagger(0.05, { startDelay: d }) }), 0.35);
    });

    $$('[data-num]', container).forEach((el) => {
      const to = +el.dataset.num;
      el.textContent = '0';
      const d = delayOf(el);
      onInView(el, () => M.animate(0, to, { duration: 1.9, ease: EASE, delay: d, onUpdate: (v) => (el.textContent = Math.round(v)) }), 0.5);
    });

    $$('[data-words]', container).forEach((el) => {
      const words = splitWords(el);
      cleanup.push(M.scroll((p) => {
        const n = words.length;
        words.forEach((w, i) => { w.style.opacity = 0.14 + clamp(p * n * 1.12 - i, 0, 1) * 0.86; });
      }, { target: el, offset: ['start 88%', 'end 52%'] }));
    });

    $$('.tl-list', container).forEach((list) => {
      const line = $('.tl-line', list), lis = $$('.tl-item', list);
      cleanup.push(M.scroll((p) => {
        line.style.transform = `scaleY(${p})`;
        const hgt = list.offsetHeight || 1;
        lis.forEach((li) => li.classList.toggle('lit', p * hgt >= li.offsetTop + 6));
      }, { target: list, offset: ['start 72%', 'end 55%'] }));
    });
  }

  const enter = {
    home(view, base) {
      const hs = $$('[data-h]', view);
      if (MOTION) {
        hide(hs, 30);
        play(hs, { opacity: [0, 1], y: [30, 0] }, { duration: 1.2, ease: EASE, delay: M.stagger(0.07, { startDelay: base + 0.15 }) });
      }
      Hero.drop(base * 1000 + 200);
      Marquee.start();
      cleanup.push(() => { Hero.pause(); Marquee.stop(); });
    },
    projetos() {
      requestAnimationFrame(() => moveFilter(false));
    },
    projeto(view, base) {
      const cover = $('[data-cover]', view);
      if (!MOTION || !cover) return;
      const mark = $('.art-mark', cover);
      cover.style.clipPath = 'inset(22% 12% 22% 12% round 28px)';
      M.animate(cover, { clipPath: ['inset(22% 12% 22% 12% round 28px)', 'inset(0% 0% 0% 0% round 28px)'] }, { duration: 1.5, ease: EASE, delay: base + 0.35 });
      mark.style.opacity = '0';
      play(mark, { opacity: [0, 1], y: ['40%', '0%'] }, { duration: 1.2, ease: EASE, delay: base + 0.8 });
      cleanup.push(M.scroll((p) => cover.style.setProperty('--art-y', `${(p - 0.5) * 160}px`), { target: cover, offset: ['start end', 'end start'] }));
    },
    experiencia() {},
    contato(view, base) {
      const mail = $('[data-mail]', view);
      const chars = split(mail);
      if (!MOTION) return;
      hide(chars, 50);
      chars.forEach((c) => (c.style.filter = 'blur(10px)'));
      play(chars, { opacity: [0, 1], y: [50, 0], filter: ['blur(10px)', 'blur(0px)'] }, { duration: 1.1, ease: EASE, delay: M.stagger(0.018, { startDelay: base + 0.35 }) });
    },
  };

  /* ---------- e-mail com onda magnética ---------- */
  (() => {
    const mail = $('[data-mail]');
    if (!fine || !MOTION) return;
    let hovering = false, mx = 0, my = 0, live = false;
    const state = new Map();
    mail.addEventListener('pointerenter', () => { hovering = true; live = true; });
    mail.addEventListener('pointerleave', () => { hovering = false; });
    mail.addEventListener('pointermove', (e) => { const r = mail.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    tickers.add(() => {
      if (!live || !mail._chars) return;
      let moving = false;
      mail._chars.forEach((c) => {
        const s = state.get(c) || { y: 0, o: 1 };
        let ty = 0, to = 1;
        if (hovering) {
          const cx = c.offsetLeft + c.offsetWidth / 2, cy = c.offsetTop + c.offsetHeight / 2;
          const d = Math.hypot(mx - cx, (my - cy) * 1.6);
          const f = Math.exp(-(d * d) / (2 * 70 * 70));
          ty = -f * 26; to = 0.38 + f * 0.62;
        }
        s.y += (ty - s.y) * 0.16; s.o += (to - s.o) * 0.16;
        if (Math.abs(ty - s.y) > 0.05 || Math.abs(to - s.o) > 0.005) moving = true;
        c.style.transform = `translateY(${s.y}%)`;
        c.style.opacity = s.o;
        state.set(c, s);
      });
      if (!hovering && !moving) { live = false; mail._chars.forEach(clearStyle); state.clear(); }
    });
  })();

  /* ---------- copiar e-mail + toast ---------- */
  const toastEl = $('.toast');
  let toastT = 0;
  function toast(msg) {
    toastEl.textContent = msg;
    clearTimeout(toastT);
    if (MOTION) M.animate(toastEl, { x: '-50%', y: ['260%', '0%'], opacity: 1 }, { type: 'spring', stiffness: 320, damping: 26, opacity: { duration: 0.2 } });
    else { toastEl.style.transform = 'translate(-50%, 0)'; toastEl.style.opacity = '1'; }
    toastT = setTimeout(() => {
      if (MOTION) M.animate(toastEl, { x: '-50%', y: '260%', opacity: 0 }, { duration: 0.5, ease: EASE_IO });
      else { toastEl.style.transform = ''; toastEl.style.opacity = ''; }
    }, 2200);
  }
  $('[data-copy]').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(EMAIL); toast('E-mail copiado ✓'); }
    catch { location.href = 'mailto:' + EMAIL; }
  });

  /* ---------- filtros (FLIP) ---------- */
  const filterInd = $('.filters-ind');
  function moveFilter(animate) {
    const btn = $('[aria-pressed="true"]', filters);
    if (!btn || !btn.offsetWidth) return;
    if (MOTION && animate) M.animate(filterInd, { x: btn.offsetLeft - 5, width: btn.offsetWidth }, { type: 'spring', stiffness: 380, damping: 32 });
    else { filterInd.style.transform = `translateX(${btn.offsetLeft - 5}px)`; filterInd.style.width = btn.offsetWidth + 'px'; }
  }
  filterInd.style.left = '5px';
  let filtering = false;
  filters.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-filter]');
    if (!btn || btn.getAttribute('aria-pressed') === 'true' || filtering) return;
    $$('[data-filter]', filters).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    moveFilter(true);
    const val = btn.dataset.filter;
    const rows = $$('.row', allRows);
    const match = (r) => val === 'all' || r.dataset.year === val;
    if (!MOTION) { rows.forEach((r) => (r.hidden = !match(r))); return; }
    filtering = true;
    const leaving = rows.filter((r) => !r.hidden && !match(r));
    const entering = rows.filter((r) => r.hidden && match(r));
    const staying = rows.filter((r) => !r.hidden && match(r));
    if (leaving.length) await M.animate(leaving, { opacity: 0, x: -50 }, { duration: 0.35, ease: EASE_IO, delay: M.stagger(0.03) });
    const first = new Map(staying.map((r) => [r, r.getBoundingClientRect().top]));
    leaving.forEach((r) => { r.hidden = true; clearStyle(r); });
    entering.forEach((r) => { r.hidden = false; Array.from(r.children).forEach(clearStyle); });
    staying.forEach((r) => {
      const dy = first.get(r) - r.getBoundingClientRect().top;
      if (dy) play(r, { y: [dy, 0] }, { type: 'spring', stiffness: 170, damping: 24 });
    });
    if (entering.length) await play(entering, { opacity: [0, 1], x: [60, 0] }, { duration: 0.8, ease: EASE, delay: M.stagger(0.05, { startDelay: 0.05 }) });
    filtering = false;
  });

  /* =========================================================
     Detalhe de projeto
     ========================================================= */
  const pdView = $('[data-view="projeto"]');
  function renderProject(slug) {
    const i = PROJECTS.findIndex((p) => p.slug === slug);
    const p = PROJECTS[i], next = PROJECTS[(i + 1) % PROJECTS.length];
    const tags = (p.tags || []).map((t) => `<span class="chip">${esc(t)}</span>`).join('');
    const layers = (p.layers || []).map((l, j) => `
      <div class="layer" data-reveal>
        <span class="layer-n">${pad(j + 1)}</span>
        <h3>${esc(l.name)}</h3>
        <div><p>${esc(l.desc)}</p><div class="chips">${(l.tech || []).map((t) => `<span class="chip">${esc(t)}</span>`).join('')}</div></div>
      </div>`).join('');
    const actions = [
      p.demo && `<a class="btn btn-solid" href="${esc(p.demo)}" target="_blank" rel="noopener"><span class="roll" data-text="${esc(p.demoLabel || 'Visitar produto')}"><span>${esc(p.demoLabel || 'Visitar produto')}</span></span><span class="btn-ico" aria-hidden="true">↗</span></a>`,
      p.repo && `<a class="btn" href="${esc(p.repo)}" target="_blank" rel="noopener"><span class="roll" data-text="Repositório"><span>Repositório</span></span><span class="btn-ico" aria-hidden="true">↗</span></a>`,
    ].filter(Boolean).join('');

    pdView.innerHTML = `
      <article class="pd">
        <div class="wrap">
          <div class="pd-top" data-reveal>
            <a class="pd-back" href="#/projetos"><span aria-hidden="true">←</span> Todos os projetos</a>
            <p class="pd-status"><span class="pulse" aria-hidden="true"></span>${esc(p.status)}</p>
          </div>
          <h1 id="pd-title" class="display" data-split tabindex="-1">${esc(p.title)}</h1>
          <div class="pd-cover art art-${i % 5}" data-cover aria-hidden="true">
            <span class="art-mark">${esc(initials(p.title))}</span>
            <span class="pd-cover-tag">${pad(i + 1)} / ${pad(PROJECTS.length)}<br>${esc(p.kind)}</span>
          </div>
          <dl class="pd-meta" data-stagger>
            <div><dt>Tipo</dt><dd>${esc(p.kind)}</dd></div>
            <div><dt>Ano</dt><dd>${esc(p.year)}</dd></div>
            <div><dt>Status</dt><dd>${esc(p.status)}</dd></div>
            <div><dt>Stack</dt><dd>${(p.tags || []).length} tecnologias</dd></div>
          </dl>
          <section class="pd-body" aria-label="Visão geral">
            <p class="label" data-reveal>(Visão geral)</p>
            <div>
              <p class="pd-overview" data-words>${esc(p.overview)}</p>
              <div class="pd-stack" data-stagger style="margin-top:44px">${tags}</div>
              ${actions ? `<div class="pd-actions" data-reveal>${actions}</div>` : ''}
            </div>
          </section>
          ${layers ? `<section class="pd-layers" aria-label="Arquitetura">
            <p class="label" data-reveal>(Arquitetura) — ${p.layers.length} camadas</p>
            <div>${layers}</div>
          </section>` : ''}
        </div>
        <a class="pd-next wrap" href="#/projetos/${esc(next.slug)}" data-cursor="Próximo">
          <span class="label">Próximo projeto — ${pad(PROJECTS.indexOf(next) + 1)}</span>
          <span class="pd-next-title" data-split>${esc(next.title)}</span>
        </a>
      </article>`;
    $$('.btn', pdView).forEach((el) => {
      el.addEventListener('pointerenter', (e) => { const r = el.getBoundingClientRect(); el.style.setProperty('--mx', `${e.clientX - r.left}px`); el.style.setProperty('--my', `${e.clientY - r.top}px`); });
    });
  }

  /* =========================================================
     Roteador + transições
     ========================================================= */
  const views = {};
  $$('[data-view]').forEach((v) => (views[v.dataset.view] = v));
  const cta = $('[data-cta]');
  const curtain = $('.curtain'), cLabel = $('.curtain-label');
  let current = null, currentKey = '', busy = false, queued = false;

  function parse() {
    const [a = '', b = ''] = location.hash.replace(/^#\/?/, '').split('/');
    if (a === 'projetos' && b && PROJECTS.some((p) => p.slug === b)) return { view: 'projeto', slug: b };
    return { view: LABELS[a] && a !== 'home' ? a : 'home' };
  }

  async function curtainIn(text) {
    cLabel.textContent = text;
    cLabel._chars = null;
    const chars = split(cLabel);
    chars.forEach((c) => (c.style.transform = 'translateY(110%)'));
    curtain.style.visibility = 'visible';
    if (current) M.animate(current, { y: [0, -70], opacity: [1, 0.35] }, { duration: 0.75, ease: EASE_IO });
    M.animate(chars, { y: ['110%', '0%'] }, { duration: 0.85, ease: EASE, delay: M.stagger(0.03, { startDelay: 0.3 }) });
    await M.animate(curtain, { clipPath: ['inset(100% 0% 0% 0%)', 'inset(0% 0% 0% 0%)'] }, { duration: 0.75, ease: EASE_IO });
    await sleep(360);
  }
  async function curtainOut() {
    M.animate(cLabel._chars || [], { y: '-110%' }, { duration: 0.5, ease: EASE_IO, delay: M.stagger(0.015) });
    await sleep(140);
    await M.animate(curtain, { clipPath: ['inset(0% 0% 0% 0%)', 'inset(0% 0% 100% 0%)'] }, { duration: 0.85, ease: EASE_IO });
    curtain.style.visibility = 'hidden';
  }

  async function route(first = false) {
    const r = parse();
    const key = r.view + ':' + (r.slug || '');
    if (key === currentKey) return;
    if (busy) { queued = true; return; }
    busy = true;
    const project = r.slug && PROJECTS.find((p) => p.slug === r.slug);
    const animated = MOTION && !first;

    if (animated) await curtainIn(project ? project.title : LABELS[r.view]);

    cleanup.forEach((f) => { try { typeof f === 'function' && f(); } catch (e) { /* noop */ } });
    cleanup = [];
    if (current) { current.hidden = true; current.style.removeProperty('transform'); current.style.removeProperty('opacity'); }
    if (r.view === 'projeto') renderProject(r.slug);

    const view = views[r.view];
    Object.values(views).forEach((v) => (v.hidden = v !== view));
    current = view;
    currentKey = key;
    cta.hidden = r.view === 'contato';
    closeMenu(false);
    window.scrollTo(0, 0);
    showHeader();
    document.title = r.view === 'home' ? 'Leonardo Reis — Engenheiro de Software' : `${project ? project.title : LABELS[r.view]} — Leonardo Reis`;
    setNav(r.view, !first);

    const base = first ? 0.5 : 0.55;
    setupView(view, base);
    setupView(cta, 0);
    setupView($('.foot'), 0);
    enter[r.view](view, base);

    if (animated) {
      await curtainOut();
      const h1 = $('h1', view);
      if (h1) h1.focus({ preventScroll: true });
    }
    busy = false;
    if (queued) { queued = false; route(); }
  }
  addEventListener('hashchange', () => route());

  $('[data-skip]').addEventListener('click', (e) => { e.preventDefault(); const h1 = current && $('h1', current); if (h1) h1.focus(); });
  $('[data-top]').addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* =========================================================
     Boot: preloader → primeira rota
     ========================================================= */
  async function boot() {
    const loader = $('.loader');
    const fonts = document.fonts
      ? Promise.all([
        document.fonts.load('500 100px "Geist"'),
        document.fonts.load('400 20px "Geist Mono"'),
        document.fonts.load('italic 40px "Instrument Serif"'),
      ]).then(() => document.fonts.ready).catch(() => {})
      : Promise.resolve();
    const fontsOrTimeout = Promise.race([fonts, sleep(2500)]);

    if (!MOTION) {
      await fontsOrTimeout;
      loader.classList.add('done');
      route(true);
      return;
    }

    const name = $('.loader-name');
    const chars = split(name);
    chars.forEach((c) => (c.style.transform = 'translateY(110%)'));
    M.animate(chars, { y: ['110%', '0%'] }, { duration: 1.1, ease: EASE, delay: M.stagger(0.04, { startDelay: 0.1 }) });
    const count = $('.loader-count');
    await Promise.all([
      M.animate(0, 100, { duration: 1.7, ease: [0.65, 0, 0.35, 1], onUpdate: (v) => (count.textContent = pad(Math.round(v), 3)) }),
      M.animate($('.loader-bar i'), { scaleX: [0, 1] }, { duration: 1.7, ease: [0.65, 0, 0.35, 1] }),
      fontsOrTimeout,
    ]);
    M.animate(chars, { y: '-110%' }, { duration: 0.6, ease: EASE_IO, delay: M.stagger(0.02) });
    await sleep(300);
    route(true);
    await M.animate(loader, { clipPath: ['inset(0% 0% 0% 0%)', 'inset(0% 0% 100% 0%)'] }, { duration: 1.05, ease: EASE_IO });
    loader.classList.add('done');
  }
  boot();
})();
