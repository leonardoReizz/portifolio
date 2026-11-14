// LeoOS — núcleo: janelas, área de trabalho, barra de tarefas, menus, boot.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const isSmall = () => matchMedia("(max-width: 720px)").matches;
  const coarse = matchMedia("(pointer: coarse)").matches;
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sem storage */ } },
  };

  // ---------- Som (bipes 8-bit) ----------
  const Sound = {
    on: store.get("leoos.sound", true),
    ctx: null,
    beep(freq = 440, dur = 0.06, type = "square", vol = 0.035) {
      if (!this.on) return;
      try {
        this.ctx ||= new (window.AudioContext || window.webkitAudioContext)();
        const t = this.ctx.currentTime;
        const o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.type = type; o.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(vol, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g).connect(this.ctx.destination);
        o.start(t); o.stop(t + dur + 0.02);
      } catch { /* sem áudio */ }
    },
    seq(notes, step = 70) { notes.forEach((f, i) => setTimeout(() => this.beep(f, 0.08), i * step)); },
  };

  // ---------- Registro de apps ----------
  const APPS = {};
  const WM = { z: 20, seq: 0, wins: new Map(), active: null };

  function desktopRect() { return $("#windows").getBoundingClientRect(); }

  function open(id, opts = {}) {
    const app = APPS[id];
    if (!app) return null;
    closeMenus();
    if (app.single) {
      for (const w of WM.wins.values()) {
        if (w.appId === id) { restore(w); focus(w); app.reopen?.(w, opts); return w; }
      }
    }
    return createWindow(id, app, opts);
  }

  function createWindow(appId, app, opts) {
    const id = "w" + ++WM.seq;
    const node = document.createElement("section");
    node.className = "win win-open";
    node.id = id;
    node.setAttribute("role", "dialog");
    node.innerHTML = `
      <header class="win-bar">
        <img class="win-ico" alt="" src="${Sprites.url(opts.icon || app.icon)}">
        <span class="win-title"></span>
        <div class="win-btns">
          <button class="wbtn" data-act="min" aria-label="Minimizar" title="Minimizar">_</button>
          <button class="wbtn" data-act="max" aria-label="Maximizar" title="Maximizar">□</button>
          <button class="wbtn wbtn-x" data-act="close" aria-label="Fechar" title="Fechar">×</button>
        </div>
      </header>
      <div class="win-body"></div>
      <div class="win-grip" aria-hidden="true"></div>`;

    const task = document.createElement("button");
    task.className = "task";
    task.innerHTML = `<img alt="" src="${Sprites.url(opts.icon || app.icon)}"><span></span>`;

    const win = {
      id, appId, app, node, task,
      body: node.querySelector(".win-body"),
      min: false, max: false, onClose: [],
      setTitle(t) {
        node.querySelector(".win-title").textContent = t;
        node.setAttribute("aria-label", t);
        task.querySelector("span").textContent = t;
        task.title = t;
      },
      close: () => close(win),
    };
    win.setTitle(opts.title || app.title);

    // Tamanho e posição (cascata)
    const D = desktopRect();
    const w = Math.min(opts.w || app.w || 640, D.width - 16);
    const h = Math.min(opts.h || app.h || 440, D.height - 16);
    const n = WM.wins.size % 6;
    const x = Math.max(8, Math.round((D.width - w) / 2 + n * 26 - 40));
    const y = Math.max(8, Math.round((D.height - h) / 2 + n * 22 - 30));
    Object.assign(node.style, { left: x + "px", top: y + "px", width: w + "px", height: h + "px" });

    $("#windows").append(node);
    $("#tasks").append(task);
    WM.wins.set(id, win);

    wireWindow(win);
    task.addEventListener("click", () => {
      if (WM.active === win && !win.min) minimize(win);
      else { restore(win); focus(win); }
    });

    app.create(win, opts);
    if (isSmall() || opts.max) maximize(win, true);
    focus(win);
    node.addEventListener("animationend", () => node.classList.remove("win-open"), { once: true });
    Sound.beep(660, 0.05);
    return win;
  }

  function wireWindow(win) {
    const { node } = win;
    const bar = node.querySelector(".win-bar");

    node.addEventListener("pointerdown", () => focus(win), true);

    node.querySelector(".win-btns").addEventListener("click", (e) => {
      const act = e.target.closest("[data-act]")?.dataset.act;
      if (act === "min") minimize(win);
      if (act === "max") maximize(win, !win.max);
      if (act === "close") close(win);
    });

    bar.addEventListener("dblclick", (e) => {
      if (!e.target.closest(".wbtn")) maximize(win, !win.max);
    });

    // Arrastar
    bar.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || e.target.closest(".wbtn") || win.max || isSmall()) return;
      const D = desktopRect();
      const start = { x: e.clientX, y: e.clientY, l: node.offsetLeft, t: node.offsetTop };
      bar.setPointerCapture(e.pointerId);
      node.classList.add("dragging");
      const move = (ev) => {
        const l = start.l + ev.clientX - start.x;
        const t = start.t + ev.clientY - start.y;
        node.style.left = Math.min(Math.max(l, 80 - node.offsetWidth), D.width - 80) + "px";
        node.style.top = Math.min(Math.max(t, 0), D.height - 34) + "px";
      };
      const up = () => {
        node.classList.remove("dragging");
        bar.removeEventListener("pointermove", move);
        bar.removeEventListener("pointerup", up);
        bar.removeEventListener("pointercancel", up);
      };
      bar.addEventListener("pointermove", move);
      bar.addEventListener("pointerup", up);
      bar.addEventListener("pointercancel", up);
    });

    // Redimensionar
    const grip = node.querySelector(".win-grip");
    grip.addEventListener("pointerdown", (e) => {
      if (win.max) return;
      e.preventDefault();
      const start = { x: e.clientX, y: e.clientY, w: node.offsetWidth, h: node.offsetHeight };
      grip.setPointerCapture(e.pointerId);
      const move = (ev) => {
        node.style.width = Math.max(280, start.w + ev.clientX - start.x) + "px";
        node.style.height = Math.max(180, start.h + ev.clientY - start.y) + "px";
        win.app.resize?.(win);
      };
      const up = () => { grip.removeEventListener("pointermove", move); grip.removeEventListener("pointerup", up); };
      grip.addEventListener("pointermove", move);
      grip.addEventListener("pointerup", up);
    });
  }

  function focus(win) {
    if (!win) return;
    WM.active = win;
    win.node.style.zIndex = ++WM.z;
    for (const w of WM.wins.values()) {
      const on = w === win;
      w.node.classList.toggle("active", on);
      w.task.classList.toggle("active", on);
      w.task.setAttribute("aria-pressed", on);
    }
    win.app.focus?.(win);
  }

  function focusTopmost() {
    let top = null;
    for (const w of WM.wins.values()) {
      if (!w.min && (!top || +w.node.style.zIndex > +top.node.style.zIndex)) top = w;
    }
    if (top) focus(top);
    else {
      WM.active = null;
      for (const w of WM.wins.values()) { w.node.classList.remove("active"); w.task.classList.remove("active"); }
    }
  }

  function minimize(win) {
    win.min = true;
    win.node.classList.add("min");
    Sound.beep(330, 0.05);
    focusTopmost();
  }

  function restore(win) {
    if (!win.min) return;
    win.min = false;
    win.node.classList.remove("min");
  }

  function maximize(win, on) {
    win.max = on;
    win.node.classList.toggle("max", on);
    win.node.querySelector('[data-act="max"]').textContent = on ? "❐" : "□";
    win.app.resize?.(win);
  }

  function close(win) {
    win.onClose.forEach((fn) => { try { fn(); } catch { /* ignora */ } });
    win.node.remove();
    win.task.remove();
    WM.wins.delete(win.id);
    Sound.beep(220, 0.06);
    if (WM.active === win) focusTopmost();
  }

  const isActive = (win) => WM.active === win && !win.min && WM.wins.has(win.id);

  // ---------- Diálogo simples ----------
  function alert(title, html, icon = "info") {
    return open("dialog", { title, html, icon });
  }

  // ---------- Área de trabalho ----------
  const DESKTOP = [
    { label: "Sobre mim", icon: "avatar", run: () => open("browser", { url: "leo://inicio" }) },
    { label: "Projetos", icon: "folder", run: () => open("explorer", { path: "projetos" }) },
    { label: "LeoNet", icon: "globe", run: () => open("browser") },
    { label: "Bug Runner", icon: "gamepad", run: () => open("game") },
    { label: "Terminal", icon: "terminal", run: () => open("terminal") },
    { label: "leia-me.txt", icon: "note", run: () => open("notepad", { file: "leia-me.txt" }) },
    { label: "Lixeira", icon: "trash", run: () => open("explorer", { path: "lixeira" }) },
  ];

  function renderIcons() {
    const ul = $("#icons");
    ul.innerHTML = "";
    DESKTOP.forEach((it) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.className = "icon";
      btn.innerHTML = `<img alt="" src="${Sprites.url(it.icon)}"><span>${it.label}</span>`;
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        selectIcon(btn);
        if (coarse) it.run();
      });
      btn.addEventListener("dblclick", () => it.run());
      btn.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); it.run(); } });
      li.append(btn);
      ul.append(li);
    });
  }

  function selectIcon(btn) {
    document.querySelectorAll(".icon.sel").forEach((b) => b.classList.remove("sel"));
    btn?.classList.add("sel");
  }

  // ---------- Papel de parede (pixel art gerado) ----------
  const WALLS = [
    { name: "Pôr do sol", sky: ["#2b1b54", "#4b2470", "#7a2f7a", "#c2416e", "#ff5c35", "#ff9a4d", "#ffd27a"], sun: "#fff1a8", far: "#5a2a72", near: "#2a1645", ground: "#1b1630", stars: false },
    { name: "Madrugada", sky: ["#0b0a1f", "#121236", "#1b1d52", "#24306e", "#2f4790", "#3a62b0"], sun: "#e8ecff", far: "#1d2150", near: "#11122e", ground: "#0b0a1f", stars: true },
    { name: "Neon", sky: ["#0d1a12", "#12301e", "#1b4a2a", "#2a6b35", "#4f9a3a", "#a6d64a", "#dfff55"], sun: "#f6ffd0", far: "#163b24", near: "#0c2216", ground: "#08140d", stars: true },
  ];
  let wallIdx = store.get("leoos.wall", 0) % WALLS.length;

  function paintWallpaper() {
    const P = WALLS[wallIdx];
    const cv = $("#wallpaper");
    const W = 320, H = 180;
    cv.width = W; cv.height = H;
    const ctx = cv.getContext("2d");
    const img = ctx.createImageData(W, H);
    const hex = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
    const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
    const sky = P.sky.map(hex);
    let seed = 7 + wallIdx * 13;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const ridge = (amp, base, f1, f2, ph) => Array.from({ length: W }, (_, x) =>
      Math.round(base - amp * (0.55 * Math.sin(x * f1 + ph) + 0.3 * Math.sin(x * f2 + ph * 2) + 0.15 * Math.sin(x * f1 * 5.3))));
    const far = ridge(16, 118, 0.021, 0.057, 1.3);
    const near = ridge(11, 140, 0.033, 0.081, 4.1);
    const horizon = 150;
    const sunX = 236, sunY = 96, sunR = 30;
    const stars = new Set();
    if (P.stars) for (let i = 0; i < 70; i++) stars.add(Math.floor(rnd() * W) + Math.floor(rnd() * 90) * W);

    const put = (i, c) => { img.data[i * 4] = c[0]; img.data[i * 4 + 1] = c[1]; img.data[i * 4 + 2] = c[2]; img.data[i * 4 + 3] = 255; };
    const cFar = hex(P.far), cNear = hex(P.near), cGround = hex(P.ground), cSun = hex(P.sun), cStar = [255, 250, 240];
    const cLine = hex(P.sky[P.sky.length - 3]);
    const rows = new Set([0, 2, 5, 9, 14, 20, 27]);

    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (y >= horizon) {
          // chão com grade em perspectiva
          const d = y - horizon;
          const gridY = rows.has(d);
          const X = ((x - W / 2) * 8) / (d + 8); // projeção em perspectiva
          const m = ((X % 24) + 24) % 24;
          const tol = 6.5 / (d + 8);
          const gridX = d > 0 && (m < tol || m > 24 - tol);
          put(i, gridY || gridX ? cLine : cGround);
          continue;
        }
        if (y >= near[x]) { put(i, cNear); continue; }
        if (y >= far[x]) { put(i, cFar); continue; }
        const dx = x - sunX, dy = y - sunY;
        if (dx * dx + dy * dy < sunR * sunR) {
          const stripe = y > sunY && (y - sunY) % 6 < (y - sunY) / 8;
          if (!stripe) { put(i, cSun); continue; }
        }
        if (stars.has(i)) { put(i, cStar); continue; }
        const t = (y / horizon) * (sky.length - 1);
        const band = Math.floor(t);
        const frac = t - band;
        const pick = frac * 16 > bayer[y % 4][x % 4] ? Math.min(band + 1, sky.length - 1) : band;
        put(i, sky[pick]);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function nextWallpaper() {
    wallIdx = (wallIdx + 1) % WALLS.length;
    store.set("leoos.wall", wallIdx);
    paintWallpaper();
    Sound.beep(880, 0.05);
  }

  // ---------- Menus ----------
  function closeMenus() {
    $("#start-menu").hidden = true;
    $("#ctx").hidden = true;
    $("#start-btn").setAttribute("aria-expanded", "false");
  }

  function buildStartMenu() {
    const m = $("#start-menu");
    const items = [
      ["avatar", "Sobre mim", () => open("browser", { url: "leo://inicio" })],
      ["folder", "Projetos", () => open("explorer", { path: "projetos" })],
      ["globe", "LeoNet", () => open("browser")],
      ["gamepad", "Bug Runner", () => open("game")],
      ["terminal", "Terminal", () => open("terminal")],
      ["note", "leia-me.txt", () => open("notepad", { file: "leia-me.txt" })],
    ];
    m.innerHTML = `
      <div class="start-side" aria-hidden="true">LeoOS</div>
      <div class="start-main">
        <div class="start-head">
          <img alt="" src="${Sprites.url("avatar")}">
          <div><b>${PROFILE.name}</b><small>${PROFILE.role}</small></div>
        </div>
        <div class="start-items" role="menu"></div>
      </div>`;
    const list = m.querySelector(".start-items");
    items.forEach(([icon, label, fn]) => {
      const b = document.createElement("button");
      b.setAttribute("role", "menuitem");
      b.innerHTML = `<img alt="" src="${Sprites.url(icon)}"><span>${label}</span>`;
      b.addEventListener("click", () => { closeMenus(); fn(); });
      list.append(b);
    });
    list.insertAdjacentHTML("beforeend", `<hr>
      <a role="menuitem" href="Portfolio.html"><img alt="" src="${Sprites.url("info")}"><span>Portfólio clássico</span></a>
      <button role="menuitem" data-shutdown><span class="pw" aria-hidden="true">⏻</span><span>Desligar</span></button>`);
    list.querySelector("[data-shutdown]").addEventListener("click", shutdown);
  }

  function toggleStart() {
    const m = $("#start-menu");
    const willOpen = m.hidden;
    closeMenus();
    m.hidden = !willOpen;
    $("#start-btn").setAttribute("aria-expanded", String(willOpen));
    if (willOpen) { Sound.beep(520, 0.04); m.querySelector("button")?.focus(); }
  }

  function showContext(x, y) {
    const m = $("#ctx");
    m.innerHTML = "";
    const items = [
      ["Abrir Terminal", () => open("terminal")],
      ["Trocar papel de parede", nextWallpaper],
      ["Organizar ícones", () => selectIcon(null)],
      null,
      ["Sobre o LeoOS", () => alert("Sobre o LeoOS", `
        <p><b>LeoOS v4.0</b> — o portfólio interativo de ${PROFILE.name}.</p>
        <p>Feito à mão com HTML, CSS e JavaScript puro. Sem frameworks, sem build — só pixels.</p>`)],
    ];
    items.forEach((it) => {
      if (!it) { m.insertAdjacentHTML("beforeend", "<hr>"); return; }
      const b = document.createElement("button");
      b.textContent = it[0];
      b.addEventListener("click", () => { closeMenus(); it[1](); });
      m.append(b);
    });
    m.hidden = false;
    const r = m.getBoundingClientRect();
    m.style.left = Math.min(x, innerWidth - r.width - 6) + "px";
    m.style.top = Math.min(y, innerHeight - r.height - 50) + "px";
  }

  // ---------- Relógio e som ----------
  function tickClock() {
    const d = new Date();
    const t = $("#clock");
    t.textContent = d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    t.dateTime = d.toISOString();
    t.title = d.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  }

  function renderSoundBtn() {
    const b = $("#sound-btn");
    b.textContent = Sound.on ? "♪" : "×";
    b.setAttribute("aria-label", Sound.on ? "Desativar som" : "Ativar som");
    b.title = Sound.on ? "Som ligado" : "Som desligado";
    b.classList.toggle("off", !Sound.on);
  }

  // ---------- Boot e desligamento ----------
  function boot(fast) {
    const el = $("#boot");
    const log = el.querySelector(".boot-log");
    const logo = el.querySelector(".boot-logo");
    const bar = el.querySelector(".boot-bar i");
    let skip = !!fast;
    let finished = false;
    const sleep = (ms) => new Promise((r) => setTimeout(r, skip ? 0 : ms));
    const onSkip = () => { skip = true; };
    el.addEventListener("pointerdown", onSkip);
    addEventListener("keydown", onSkip);

    const lines = [
      "LeoBIOS v4.0  (c) 2026 Leonardo Reis",
      "",
      "CPU ........ Engenheiro Full-stack @ 4+ anos",
      "Memória .... 15+ projetos entregues ......... OK",
      "Drivers .... React, NestJS, Go, PostgreSQL .. OK",
      "Rede ....... " + PROFILE.base + " · " + PROFILE.mode + " ...... OK",
      "",
      "Iniciando LeoOS...",
    ];

    const finish = () => {
      if (finished) return;
      finished = true;
      el.removeEventListener("pointerdown", onSkip);
      removeEventListener("keydown", onSkip);
      el.classList.add("done");
      setTimeout(() => { el.hidden = true; el.classList.remove("done"); }, 320);
      try { sessionStorage.setItem("leoos.booted", "1"); } catch { /* ok */ }
      Sound.seq([523, 659, 784, 1047], 90);
      if (!WM.wins.size) open("browser", { url: "leo://inicio" });
    };

    (async () => {
      log.textContent = "";
      logo.hidden = true;
      for (const l of lines) { log.textContent += l + "\n"; await sleep(l ? 170 : 60); }
      await sleep(250);
      log.hidden = true;
      logo.hidden = false;
      for (let p = 0; p <= 100; p += 5) { bar.style.width = p + "%"; await sleep(35); }
      await sleep(200);
      log.hidden = false;
      finish();
    })();
  }

  function shutdown() {
    closeMenus();
    Sound.seq([784, 659, 523, 392], 110);
    [...WM.wins.values()].forEach(close);
    const s = $("#shutdown");
    s.hidden = false;
    const again = () => {
      s.hidden = true;
      s.removeEventListener("click", again);
      removeEventListener("keydown", again);
      $("#boot").hidden = false;
      boot(false);
    };
    setTimeout(() => {
      s.addEventListener("click", again);
      addEventListener("keydown", again);
    }, 600);
  }

  // ---------- Inicialização ----------
  function start() {
    document.documentElement.style.setProperty("--cur", `url(${Sprites.url("cursor", 2)}) 0 0, default`);
    $("#start-ico").src = Sprites.url("avatar");
    paintWallpaper();
    renderIcons();
    buildStartMenu();
    tickClock();
    setInterval(tickClock, 10000);
    renderSoundBtn();

    $("#start-btn").addEventListener("click", (e) => { e.stopPropagation(); toggleStart(); });
    $("#sound-btn").addEventListener("click", () => {
      Sound.on = !Sound.on; store.set("leoos.sound", Sound.on); renderSoundBtn(); Sound.beep(880, 0.05);
    });

    document.addEventListener("pointerdown", (e) => {
      if (!e.target.closest(".menu, #start-btn")) closeMenus();
    });
    $("#desktop").addEventListener("click", (e) => {
      if (!e.target.closest(".icon, .win")) selectIcon(null);
    });
    $("#desktop").addEventListener("contextmenu", (e) => {
      if (e.target.closest(".win")) return;
      e.preventDefault();
      closeMenus();
      showContext(e.clientX, e.clientY);
    });
    addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenus(); });
    addEventListener("resize", () => {
      for (const w of WM.wins.values()) {
        if (isSmall() && !w.max) maximize(w, true);
        w.app.resize?.(w);
      }
    });

    let booted = false;
    try { booted = sessionStorage.getItem("leoos.booted") === "1"; } catch { /* ok */ }
    boot(booted);
  }

  window.LeoOS = {
    register: (id, def) => { APPS[id] = def; },
    open, close, focus, isActive, alert, Sound, store, isSmall, coarse,
    wins: WM.wins,
  };

  document.addEventListener("DOMContentLoaded", start);
})();
