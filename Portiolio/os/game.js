// LeoOS — Bug Runner: pule os bugs, pegue café, faça deploy.
(() => {
  const W = 256, H = 128, GY = 108; // resolução interna e linha do chão
  const C = { sky: "#1b1630", sky2: "#2c2450", rack: "#3a2f66", rack2: "#4a3d80", led: "#dfff55", led2: "#ff5c35", ground: "#ff5c35", dirt: "#2a1645", text: "#fffaf0", dim: "#9a94a8", acid: "#dfff55" };

  LeoOS.register("game", {
    title: "Bug Runner", icon: "gamepad", w: 720, h: 440, single: true,
    create(win) {
      win.body.innerHTML = `
        <div class="game">
          <canvas class="game-cv" width="${W}" height="${H}" aria-label="Bug Runner. Pressione espaço ou toque para pular."></canvas>
          <p class="game-help"><kbd>ESPAÇO</kbd> / <kbd>↑</kbd> / toque para pular · segure para pular mais alto · <kbd>P</kbd> pausa</p>
        </div>`;
      const cv = win.body.querySelector("canvas");
      const g = cv.getContext("2d");
      g.imageSmoothingEnabled = false;
      const sp = (n) => Sprites.draw(Sprites.SPR[n]);
      const S = { dev: [sp("dev1"), sp("dev2")], bug: [sp("bug1"), sp("bug2")], fly: [sp("fly1"), sp("fly2")], coffee: sp("coffee") };
      const { Sound, store } = LeoOS;

      let best = store.get("leoos.bugrunner.best", 0);
      let st, raf = 0, last = 0, held = false;

      // Skyline de racks de servidor (gerado uma vez)
      const racks = [];
      for (let x = 0, s = 3; x < W * 2; ) {
        s = (s * 9301 + 49297) % 233280;
        const w = 14 + (s % 18), h = 30 + (s % 50);
        racks.push({ x, w, h, seed: s });
        x += w + 2 + (s % 6);
      }
      const rackW = racks[racks.length - 1].x + racks[racks.length - 1].w + 4;

      function reset(mode = "ready") {
        st = {
          mode, f: 0, speed: 2.6, dist: 0, bonus: 0, score: 0, next: 120, deploy: 250, ver: 1,
          p: { x: 30, y: GY - 13, vy: 0, ground: true },
          obs: [], items: [], msg: null, shake: 0, bg: 0,
        };
      }

      function press() {
        if (st.mode === "ready" || st.mode === "over") {
          if (st.mode === "over" && st.f < 30) return; // evita reinício acidental
          reset("run");
          Sound.beep(660, 0.05);
        } else if (st.mode === "pause") {
          st.mode = "run";
        }
        held = true;
        if (st.mode === "run" && st.p.ground) {
          st.p.vy = -5.7;
          st.p.ground = false;
          Sound.beep(520, 0.06);
        }
      }
      const release = () => {
        held = false;
        if (st.p.vy < -2.2) st.p.vy = -2.2; // pulo variável
      };

      function spawn() {
        const r = Math.random();
        const x = W + 8;
        if (r < 0.58) {
          const n = st.speed > 4 && Math.random() < 0.35 ? 2 : 1;
          st.obs.push({ type: "bug", x, y: GY - 8, w: 12 * n, h: 8, n });
        } else if (r < 0.84 && st.dist > 600) {
          const high = Math.random() < 0.5;
          st.obs.push({ type: "fly", x, y: high ? GY - 36 : GY - 12, w: 10, h: 6 });
        } else {
          st.obs.push({ type: "bug", x, y: GY - 8, w: 12, h: 8, n: 1 });
        }
        if (Math.random() < 0.45) st.items.push({ x: x + 50 + Math.random() * 40, y: Math.random() < 0.5 ? GY - 44 : GY - 12, w: 8, h: 8 });
        st.next = st.dist + 27 * st.speed + 46 + Math.random() * 150;
      }

      const hit = (a, b, pad = 2) =>
        a.x + pad < b.x + b.w - pad && a.x + a.w - pad > b.x + pad && a.y + pad < b.y + b.h - pad && a.y + a.h - pad > b.y + pad;

      function update(k) {
        st.f += k;
        if (st.mode !== "run") return;
        const p = st.p;
        st.speed = Math.min(7, st.speed + 0.0016 * k);
        const dx = st.speed * k;
        st.dist += dx;
        st.bg += dx;

        p.vy += (held && p.vy < 0 ? 0.32 : 0.42) * k;
        p.y += p.vy * k;
        if (p.y >= GY - 13) { p.y = GY - 13; p.vy = 0; p.ground = true; }

        if (st.dist >= st.next) spawn();
        const box = { x: p.x, y: p.y, w: 10, h: 13 };
        for (const o of st.obs) {
          o.x -= dx * (o.type === "fly" ? 1.15 : 1);
          if (hit(box, o)) return gameOver();
        }
        st.obs = st.obs.filter((o) => o.x + o.w > -10);
        for (const it of st.items) {
          it.x -= dx;
          if (!it.got && hit(box, it, 0)) {
            it.got = true;
            st.bonus += 25;
            Sound.seq([880, 1320], 50);
          }
        }
        st.items = st.items.filter((it) => !it.got && it.x > -10);

        st.score = Math.floor(st.dist / 10) + st.bonus;
        if (st.score >= st.deploy) {
          st.msg = { text: `DEPLOY v1.${st.ver} OK!`, t: 90 };
          st.ver++;
          st.deploy += 250;
          Sound.seq([523, 659, 784, 1047], 70);
        }
        if (st.msg && (st.msg.t -= k) <= 0) st.msg = null;
      }

      function gameOver() {
        st.mode = "over";
        st.f = 0;
        st.shake = 8;
        Sound.seq([300, 220, 150], 90);
        if (st.score > best) {
          best = st.score;
          store.set("leoos.bugrunner.best", best);
          st.newBest = true;
        }
      }

      const text = (t, x, y, color = C.text, align = "left", size = 8) => {
        g.font = `${size}px "Press Start 2P", monospace`;
        g.textAlign = align;
        g.textBaseline = "top";
        g.fillStyle = C.sky;
        g.fillText(t, x + 1, y + 1);
        g.fillStyle = color;
        g.fillText(t, x, y);
      };

      function render() {
        g.save();
        if (st.shake > 0) { g.translate(Math.round((Math.random() - 0.5) * st.shake), 0); st.shake -= 0.5; }

        // céu em faixas
        g.fillStyle = C.sky; g.fillRect(0, 0, W, H);
        g.fillStyle = C.sky2;
        for (let y = 40; y < GY; y += 4) g.fillRect(0, y, W, Math.min(4, (y - 40) / 20));

        // racks com parallax
        const off = Math.floor(st.bg * 0.3) % rackW;
        for (const r of racks) {
          let x = r.x - off;
          if (x + r.w < 0) x += rackW;
          if (x > W) continue;
          const top = GY - r.h;
          g.fillStyle = C.rack; g.fillRect(x, top, r.w, r.h);
          g.fillStyle = C.rack2; g.fillRect(x, top, r.w, 2);
          for (let y = top + 5; y < GY - 3; y += 5) {
            const on = ((r.seed + y + Math.floor(st.f / 20)) % 7) < 2;
            g.fillStyle = on ? (y % 3 ? C.led : C.led2) : C.rack2;
            g.fillRect(x + 3, y, 2, 1);
            g.fillStyle = C.rack2;
            g.fillRect(x + 7, y, r.w - 10, 1);
          }
        }

        // chão
        g.fillStyle = C.dirt; g.fillRect(0, GY, W, H - GY);
        g.fillStyle = C.ground; g.fillRect(0, GY, W, 2);
        g.fillStyle = C.rack2;
        const goff = Math.floor(st.bg) % 16;
        for (let x = -goff; x < W; x += 16) g.fillRect(x, GY + 6, 6, 1);
        for (let x = -((Math.floor(st.bg * 1.4)) % 23); x < W; x += 23) g.fillRect(x, GY + 13, 3, 1);

        // itens e obstáculos
        const fr = Math.floor(st.f / 8) % 2;
        for (const it of st.items) g.drawImage(S.coffee, Math.round(it.x), Math.round(it.y + Math.sin((st.f + it.x) / 8) * 2));
        for (const o of st.obs) {
          if (o.type === "bug") for (let i = 0; i < o.n; i++) g.drawImage(S.bug[fr], Math.round(o.x + i * 12), o.y);
          else g.drawImage(S.fly[Math.floor(st.f / 5) % 2], Math.round(o.x), o.y);
        }

        // jogador
        const p = st.p;
        const pf = st.mode === "run" && p.ground ? Math.floor(st.f / 6) % 2 : 0;
        g.drawImage(S.dev[pf], p.x - 1, Math.round(p.y));

        // HUD
        const pad = (n) => String(n).padStart(5, "0");
        text(`HI ${pad(best)}  ${pad(st.score)}`, W - 6, 6, C.text, "right");
        if (st.msg) text(st.msg.text, W / 2, 22, C.acid, "center");

        if (st.mode === "ready") {
          text("BUG RUNNER", W / 2, 24, C.acid, "center", 16);
          text("pule os bugs, pegue cafe", W / 2, 50, C.text, "center");
          text("faca deploy a cada 250 pts", W / 2, 62, C.dim, "center");
          if (Math.floor(st.f / 30) % 2 === 0) text("ESPACO OU TOQUE P/ COMECAR", W / 2, 82, C.text, "center");
        }
        if (st.mode === "pause") text("PAUSADO", W / 2, 44, C.acid, "center", 16);
        if (st.mode === "over") {
          g.fillStyle = "rgba(27,22,48,.55)"; g.fillRect(0, 0, W, H);
          text("BUG EM PRODUCAO!", W / 2, 30, C.ground, "center", 12);
          text(st.newBest ? `NOVO RECORDE: ${st.score}` : `PONTOS: ${st.score}`, W / 2, 52, st.newBest ? C.acid : C.text, "center");
          if (st.f > 30 && Math.floor(st.f / 30) % 2 === 0) text("ESPACO P/ HOTFIX", W / 2, 74, C.text, "center");
        }
        g.restore();
      }

      function loop(t) {
        const k = Math.min(3, (t - (last || t)) / (1000 / 60));
        last = t;
        if (st.mode === "run" && !LeoOS.isActive(win)) st.mode = "pause";
        update(k);
        render();
        raf = requestAnimationFrame(loop);
      }

      const isJump = (e) => e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW";
      const onKey = (e) => {
        if (!LeoOS.isActive(win) || e.target.closest?.("input, textarea")) return;
        if (isJump(e)) {
          e.preventDefault();
          if (!e.repeat) press();
        } else if (e.code === "KeyP" && (st.mode === "run" || st.mode === "pause")) {
          st.mode = st.mode === "run" ? "pause" : "run";
        }
      };
      const onKeyUp = (e) => { if (isJump(e)) release(); };

      addEventListener("keydown", onKey);
      addEventListener("keyup", onKeyUp);
      cv.addEventListener("pointerdown", (e) => { e.preventDefault(); press(); });
      cv.addEventListener("pointerup", release);
      cv.addEventListener("pointercancel", release);
      cv.addEventListener("contextmenu", (e) => e.preventDefault());

      win.onClose.push(() => {
        cancelAnimationFrame(raf);
        removeEventListener("keydown", onKey);
        removeEventListener("keyup", onKeyUp);
      });

      reset();
      document.fonts?.load('8px "Press Start 2P"').catch(() => {});
      raf = requestAnimationFrame(loop);
    },
  });
})();
