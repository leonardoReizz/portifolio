// LeoOS — apps: diálogo, navegador LeoNet, explorador, bloco de notas e terminal.
(() => {
  const { register, open } = LeoOS;
  const P = window.PROFILE;
  const byslug = Object.fromEntries(PROJECTS.map((p) => [p.slug, p]));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const initials = (t) => { const w = t.split(/\s+/); return (w.length > 1 ? w[0][0] + w[1][0] : t.slice(0, 2)).toUpperCase(); };
  const ext = (href, label, cls = "btn") => `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener">${label} ↗</a>`;

  // ======================= Diálogo =======================
  register("dialog", {
    title: "Aviso", icon: "info", w: 400, h: 230,
    create(win, opts) {
      win.body.innerHTML = `
        <div class="dlg">
          <img alt="" src="${Sprites.url(opts.icon || "info", 3)}">
          <div class="dlg-msg">${opts.html || ""}</div>
        </div>
        <div class="dlg-actions"><button class="pbtn" data-ok>OK</button></div>`;
      const ok = win.body.querySelector("[data-ok]");
      ok.addEventListener("click", () => win.close());
      setTimeout(() => ok.focus(), 50);
      LeoOS.Sound.beep(440, 0.12, "triangle");
    },
  });

  // ======================= Arquivos de texto =======================
  const FILES = {
    "leia-me.txt": `Bem-vindo(a) ao LeoOS!

Este computador é o portfólio de ${P.name},
${P.role.toLowerCase()}.

Por onde começar
  > LeoNet ......... sobre mim, projetos e contato
  > Projetos ....... meus trabalhos, um por pasta
  > Terminal ....... digite "help"
  > Bug Runner ..... pule os bugs, beba café, faça deploy

Dicas
  - Duplo clique para abrir (no celular, um toque).
  - Arraste as janelas pela barra de título.
  - Clique com o botão direito na área de trabalho.

Prefere o site tradicional?
  Menu Iniciar > Portfólio clássico.

Vamos conversar: ${P.contact.email}
`,
    "console_log_aqui.js": `console.log("aqui");
console.log("aqui 2");
console.log("AQUI AGORA VAI");
console.log("por que isso funciona??");

// Todos removidos antes do deploy. Prometo.
`,
    "bugs_corrigidos.log": `[OK] off-by-one no paginador ............ corrigido
[OK] fuso horário da agenda (de novo) ..... corrigido
[OK] webhook chegando duas vezes .......... agora é idempotente
[OK] "funciona na minha máquina" .......... virou Dockerfile
[OK] cache que nunca invalidava ........... invalidado
[..] nomear variáveis ..................... em andamento desde 2020
`,
  };

  register("notepad", {
    title: "Bloco de notas", icon: "note", w: 560, h: 420,
    create(win, opts) {
      const name = opts.file || "sem-titulo.txt";
      win.setTitle(name + " — Bloco de notas");
      win.body.innerHTML = `
        <div class="np">
          <div class="np-menu" aria-hidden="true"><span>Arquivo</span><span>Editar</span><span>Ajuda</span></div>
          <textarea class="np-text" spellcheck="false" aria-label="Conteúdo de ${esc(name)}"></textarea>
        </div>`;
      win.body.querySelector("textarea").value = FILES[name] ?? "";
    },
  });

  // ======================= Navegador LeoNet =======================
  const HOME = "leo://inicio";
  const MARKS = [["Início", "leo://inicio"], ["Projetos", "leo://projetos"], ["Experiência", "leo://experiencia"], ["Contato", "leo://contato"]];

  function siteNav(cur) {
    return `<nav class="site-nav" aria-label="Seções">
      <a href="#" data-go="leo://inicio" class="site-logo"><img alt="" src="${Sprites.url("avatar")}">leonardo.reis</a>
      <div>${MARKS.map(([l, u]) => `<a href="#" data-go="${u}" ${cur === u ? 'aria-current="page"' : ""}>${l}</a>`).join("")}</div>
    </nav>`;
  }

  function projectCard(p) {
    const color = P.colors[p.slug] || "#eee";
    return `<a href="#" class="card" data-go="leo://projetos/${p.slug}">
      <div class="card-thumb" style="--c:${color}"><span>${initials(p.title)}</span></div>
      <div class="card-body">
        <small>${esc(p.kind)} · ${esc(p.year)}</small>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.overview.split(". ")[0])}.</p>
      </div>
    </a>`;
  }

  const PAGES = {
    inicio() {
      const featured = P.featured.map((s) => byslug[s]).filter(Boolean);
      return {
        title: "Leonardo Reis — Início",
        html: `${siteNav("leo://inicio")}
        <div class="marquee" aria-hidden="true"><div>★ ${P.available} ★ Do conceito ao deploy ★ SaaS, produto e infra ★ ${P.available} ★ Do conceito ao deploy ★ SaaS, produto e infra</div></div>
        <article class="site">
          <section class="hero">
            <img class="hero-av" alt="Avatar pixelado de Leonardo" src="${Sprites.url("avatar", 8)}">
            <div>
              <span class="badge">${P.available}</span>
              <h1>Olá! Eu sou o <mark>Leonardo</mark>.</h1>
              <p class="lead">${P.role}. ${esc(P.bio)}</p>
              <div class="actions">
                <a href="#" class="btn" data-go="leo://projetos">Ver projetos →</a>
                <a href="#" class="btn alt" data-go="leo://contato">Falar comigo</a>
              </div>
            </div>
          </section>

          <dl class="facts">
            <div><dt>Base</dt><dd>${P.base}</dd></div>
            <div><dt>Atuação</dt><dd>${P.mode}</dd></div>
            <div><dt>Foco</dt><dd>${P.focus}</dd></div>
          </dl>

          <div class="stats">${P.stats.map(([n, l]) => `<div class="stat"><b>${n}</b><span>${l}</span></div>`).join("")}</div>

          <h2>Projetos em destaque</h2>
          <div class="cards">${featured.map(projectCard).join("")}</div>
          <p class="more"><a href="#" data-go="leo://projetos">Ver todos os ${PROJECTS.length} projetos →</a></p>

          <h2>Como eu trabalho</h2>
          <div class="principles">${P.principles.map(([t, d], i) => `<div><b>0${i + 1}</b><h3>${t}</h3><p>${d}</p></div>`).join("")}</div>

          <h2>Ferramentas</h2>
          <div class="chips big">${P.tools.map((t) => `<span class="chip">${t}</span>`).join("")}</div>

          <div class="cta">
            <p>Tem um produto para construir ou um desafio técnico?</p>
            <a href="#" class="btn coral" data-go="leo://contato">Vamos conversar →</a>
          </div>
          ${footer()}
        </article>`,
      };
    },

    projetos() {
      const featured = PROJECTS.filter((p) => P.featured.includes(p.slug));
      const others = PROJECTS.filter((p) => !P.featured.includes(p.slug));
      return {
        title: "Projetos — Leonardo Reis",
        html: `${siteNav("leo://projetos")}
        <article class="site">
          <p class="kicker">C:\\Leo\\Projetos</p>
          <h1>O que eu já coloquei no mundo.</h1>
          <p class="lead">Uma seleção de produtos reais. Clique em um projeto para ver o problema, a arquitetura e a minha contribuição.</p>
          <h2>Em destaque</h2>
          <div class="cards">${featured.map(projectCard).join("")}</div>
          <h2>Outros projetos</h2>
          <ul class="list">${others.map((p) => `
            <li><a href="#" data-go="leo://projetos/${p.slug}">
              <span class="list-ico" style="--c:${P.colors[p.slug]}">${initials(p.title)}</span>
              <span><b>${esc(p.title)}</b><small>${esc(p.kind)} · ${esc(p.year)}</small></span>
              <span class="list-go">abrir →</span>
            </a></li>`).join("")}
          </ul>
          ${footer()}
        </article>`,
      };
    },

    projeto(slug) {
      const p = byslug[slug];
      if (!p) return null;
      const i = PROJECTS.indexOf(p);
      const prev = PROJECTS[(i - 1 + PROJECTS.length) % PROJECTS.length];
      const next = PROJECTS[(i + 1) % PROJECTS.length];
      return {
        title: `${p.title} — Estudo de caso`,
        html: `${siteNav("leo://projetos")}
        <article class="site">
          <p class="kicker"><a href="#" data-go="leo://projetos">Projetos</a> / ${esc(p.title)}</p>
          <header class="case-head" style="--c:${P.colors[p.slug]}">
            <div class="case-mark">${initials(p.title)}</div>
            <div>
              <small>${esc(p.kind)} · ${esc(p.year)}</small>
              <h1>${esc(p.title)}</h1>
              <span class="badge">${esc(p.status)}</span>
            </div>
          </header>
          <p class="lead">${esc(p.overview)}</p>
          <div class="actions">
            ${p.demo ? ext(p.demo, esc(p.demoLabel || "Visitar produto")) : ""}
            ${p.repo ? ext(p.repo, "Código no GitHub", "btn alt") : ""}
          </div>
          <h2>Arquitetura</h2>
          <ol class="layers">${p.layers.map((l, n) => `
            <li>
              <span class="layer-n">${String(n + 1).padStart(2, "0")}</span>
              <div><h3>${esc(l.name)}</h3><p>${esc(l.desc)}</p>
              <div class="chips">${l.tech.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div></div>
            </li>`).join("")}
          </ol>
          <h2>Stack</h2>
          <div class="chips big">${p.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>
          <nav class="pager" aria-label="Outros projetos">
            <a href="#" data-go="leo://projetos/${prev.slug}">← ${esc(prev.title)}</a>
            <a href="#" data-go="leo://projetos/${next.slug}">${esc(next.title)} →</a>
          </nav>
          ${footer()}
        </article>`,
      };
    },

    experiencia() {
      return {
        title: "Experiência — Leonardo Reis",
        html: `${siteNav("leo://experiencia")}
        <article class="site">
          <p class="kicker">~/carreira</p>
          <h1>Construindo e evoluindo produtos.</h1>
          <p class="lead">Experiência prática em startups, produtos próprios e sistemas que operam em ambientes reais.</p>
          <ol class="timeline">${P.experience.map((e) => `
            <li class="${e.edu ? "edu" : ""}">
              <small>${e.when}</small>
              <h3>${e.org}</h3>
              <b>${e.role}</b>
              <p>${e.desc}</p>
            </li>`).join("")}
          </ol>
          ${footer()}
        </article>`,
      };
    },

    contato() {
      const c = P.contact;
      return {
        title: "Contato — Leonardo Reis",
        html: `${siteNav("leo://contato")}
        <article class="site">
          <p class="kicker">Nova mensagem</p>
          <h1>Vamos tirar uma boa ideia do papel?</h1>
          <p class="lead">Se você tem um produto para construir, um desafio técnico ou só quer trocar uma ideia, minha caixa de entrada está aberta.</p>
          <div class="mail">
            <span>Para:</span><b>${c.email}</b>
            <button class="btn alt sm" data-copy="${c.email}">Copiar</button>
            <a class="btn sm" href="mailto:${c.email}">Escrever e-mail</a>
          </div>
          <div class="contact-grid">
            <a href="mailto:${c.email}"><b>E-mail</b><span>${c.email}</span></a>
            <a href="${c.phoneHref}"><b>Telefone</b><span>${c.phone}</span></a>
            <a href="${c.linkedin}" target="_blank" rel="noopener"><b>LinkedIn ↗</b><span>/in/leonardoreiss</span></a>
            <a href="${c.github}" target="_blank" rel="noopener"><b>GitHub ↗</b><span>@leonardoReizz</span></a>
          </div>
          ${footer()}
        </article>`,
      };
    },
  };

  function footer() {
    return `<footer class="site-foot">
      <span>© 2026 ${P.name} · ${P.base}</span>
      <span>Melhor visualizado no LeoNet em 320×180 ✦</span>
    </footer>`;
  }

  function notFound(url) {
    return {
      title: "Página não encontrada",
      html: `<article class="site center">
        <pre class="ascii" aria-hidden="true">  ___   ___   _  _
 | _ \\ / _ \\ | || |
 |  _/| (_) || __ |
 |_|   \\___/ |_||_|</pre>
        <h1>404 — Ops!</h1>
        <p class="lead">O endereço <code>${esc(url)}</code> não existe no LeoOS.</p>
        <p>Tente <a href="#" data-go="leo://inicio">leo://inicio</a> ou <a href="#" data-go="leo://projetos">leo://projetos</a>.</p>
      </article>`,
    };
  }

  function external(url) {
    return {
      title: "Saindo do LeoOS",
      html: `<article class="site center">
        <img alt="" class="ext-ico" src="${Sprites.url("globe", 6)}">
        <h1>Saindo do LeoOS</h1>
        <p class="lead">Este endereço fica fora deste computador:<br><code>${esc(url)}</code></p>
        <div class="actions">${ext(url, "Abrir em nova aba")}<a href="#" class="btn alt" data-go="leo://inicio">Voltar</a></div>
      </article>`,
    };
  }

  function normalize(raw) {
    let u = String(raw || "").trim();
    if (!u) return HOME;
    if (/^https?:\/\//i.test(u)) return u;
    if (/^[\w-]+\.[a-z]{2,}(\/.*)?$/i.test(u) && !u.startsWith("leo")) return "https://" + u;
    u = u.replace(/^leo:\/*/i, "").replace(/\/+$/, "").toLowerCase();
    return "leo://" + (u || "inicio");
  }

  function resolve(url) {
    if (/^https?:/i.test(url)) return external(url);
    const path = url.replace("leo://", "").split("/");
    const aliases = { home: "inicio", sobre: "inicio", projects: "projetos", contact: "contato", experience: "experiencia", "": "inicio" };
    const page = aliases[path[0]] ?? path[0];
    if (page === "projetos" && path[1]) return PAGES.projeto(path[1]) || notFound(url);
    if (page !== "projeto" && PAGES[page]) return PAGES[page]();
    return notFound(url);
  }

  register("browser", {
    title: "LeoNet", icon: "globe", w: 920, h: 620, single: true,
    create(win, opts) {
      win.body.innerHTML = `
        <div class="br">
          <div class="br-bar">
            <button class="pbtn" data-nav="back" aria-label="Voltar" title="Voltar">◀</button>
            <button class="pbtn" data-nav="fwd" aria-label="Avançar" title="Avançar">▶</button>
            <button class="pbtn" data-nav="reload" aria-label="Recarregar" title="Recarregar">↻</button>
            <button class="pbtn" data-nav="home" aria-label="Página inicial" title="Página inicial">⌂</button>
            <form class="br-url" role="search">
              <input name="u" aria-label="Endereço" spellcheck="false" autocomplete="off" autocapitalize="off">
              <button class="pbtn" aria-label="Ir">Ir</button>
            </form>
          </div>
          <div class="br-marks">${MARKS.map(([l, u]) => `<button data-go="${u}">${l}</button>`).join("")}</div>
          <div class="br-view" tabindex="-1"></div>
          <div class="br-status"><span class="br-load" aria-hidden="true"><i></i></span><span class="br-msg">Pronto</span></div>
        </div>`;

      const $ = (s) => win.body.querySelector(s);
      const view = $(".br-view"), input = $("input"), msg = $(".br-msg"), load = $(".br-load");
      const hist = [];
      let idx = -1, timer = 0;

      const render = (url) => {
        const page = resolve(url);
        input.value = url;
        win.setTitle(page.title + " — LeoNet");
        load.classList.add("on");
        msg.textContent = "Carregando " + url + "...";
        clearTimeout(timer);
        view.innerHTML = `<div class="br-loading">Carregando<span>...</span></div>`;
        timer = setTimeout(() => {
          view.innerHTML = page.html;
          view.scrollTop = 0;
          load.classList.remove("on");
          msg.textContent = "Pronto";
        }, 220);
        $('[data-nav="back"]').disabled = idx <= 0;
        $('[data-nav="fwd"]').disabled = idx >= hist.length - 1;
        win.body.querySelectorAll(".br-marks [data-go]").forEach((b) =>
          b.classList.toggle("on", url === b.dataset.go || url.startsWith(b.dataset.go + "/")));
      };

      win.go = (raw) => {
        const url = normalize(raw);
        hist.splice(idx + 1);
        hist.push(url);
        idx = hist.length - 1;
        render(url);
        LeoOS.Sound.beep(990, 0.03);
      };

      $(".br-bar").addEventListener("click", (e) => {
        const nav = e.target.closest("[data-nav]")?.dataset.nav;
        if (nav === "back" && idx > 0) render(hist[--idx]);
        if (nav === "fwd" && idx < hist.length - 1) render(hist[++idx]);
        if (nav === "reload") render(hist[idx]);
        if (nav === "home") win.go(HOME);
      });
      $("form").addEventListener("submit", (e) => { e.preventDefault(); win.go(input.value); input.blur(); });
      input.addEventListener("focus", () => input.select());

      win.body.addEventListener("click", (e) => {
        const go = e.target.closest("[data-go]");
        if (go) { e.preventDefault(); win.go(go.dataset.go); return; }
        const copy = e.target.closest("[data-copy]");
        if (copy) {
          navigator.clipboard?.writeText(copy.dataset.copy).then(() => {
            copy.textContent = "Copiado!";
            setTimeout(() => (copy.textContent = "Copiar"), 1500);
          }).catch(() => {});
        }
      });
      view.addEventListener("mouseover", (e) => {
        const a = e.target.closest("a");
        if (!a) return;
        msg.textContent = a.dataset.go || a.getAttribute("href");
      });
      view.addEventListener("mouseleave", () => (msg.textContent = "Pronto"));

      win.go(opts.url || HOME);
    },
    reopen(win, opts) { if (opts.url) win.go(opts.url); },
  });

  // ======================= Explorador =======================
  const PLACES = {
    raiz: {
      title: "C:\\Leo",
      items: () => [
        { label: "Projetos", icon: "folder", run: (w) => w.nav("projetos") },
        { label: "Jogos", icon: "folder", run: (w) => w.nav("jogos") },
        { label: "Lixeira", icon: "trash", run: (w) => w.nav("lixeira") },
        { label: "leia-me.txt", icon: "note", run: () => open("notepad", { file: "leia-me.txt" }) },
      ],
    },
    projetos: {
      title: "C:\\Leo\\Projetos",
      items: () => PROJECTS.map((p) => ({
        label: p.title, icon: "folder", hint: `${p.kind} · ${p.year}`,
        run: () => open("browser", { url: "leo://projetos/" + p.slug }),
      })),
    },
    jogos: {
      title: "C:\\Leo\\Jogos",
      items: () => [{ label: "bugrunner.exe", icon: "gamepad", hint: "Jogo · 1 jogador", run: () => open("game") }],
    },
    lixeira: {
      title: "Lixeira",
      items: () => [
        { label: "console_log_aqui.js", icon: "note", run: () => open("notepad", { file: "console_log_aqui.js" }) },
        { label: "bugs_corrigidos.log", icon: "note", run: () => open("notepad", { file: "bugs_corrigidos.log" }) },
        { label: "node_modules", icon: "folder", run: () => LeoOS.alert("node_modules", "<p>Esta pasta pesa <b>2,3 GB</b> e tem 48.211 arquivos.</p><p>Melhor deixar ela quietinha aí.</p>", "trash") },
      ],
    },
  };

  register("explorer", {
    title: "Explorador", icon: "folder", w: 660, h: 440,
    create(win, opts) {
      win.body.innerHTML = `
        <div class="ex">
          <div class="ex-bar">
            <button class="pbtn" data-up aria-label="Pasta acima" title="Pasta acima">↑</button>
            <div class="ex-path"></div>
          </div>
          <div class="ex-main">
            <nav class="ex-side" aria-label="Locais">
              ${Object.entries(PLACES).map(([k, v]) => `<button data-place="${k}"><img alt="" src="${Sprites.url(k === "lixeira" ? "trash" : "folder")}">${k === "raiz" ? "C:\\Leo" : v.title.split("\\").pop()}</button>`).join("")}
            </nav>
            <div class="ex-grid" role="list"></div>
          </div>
          <div class="ex-status"></div>
        </div>`;
      const grid = win.body.querySelector(".ex-grid");
      let cur = "raiz";

      win.nav = (path) => {
        cur = PLACES[path] ? path : "raiz";
        const place = PLACES[cur];
        const items = place.items();
        win.setTitle(place.title.split("\\").pop() + " — Explorador");
        win.body.querySelector(".ex-path").textContent = place.title;
        win.body.querySelector("[data-up]").disabled = cur === "raiz";
        win.body.querySelectorAll("[data-place]").forEach((b) => b.classList.toggle("on", b.dataset.place === cur));
        win.body.querySelector(".ex-status").textContent = `${items.length} ${items.length === 1 ? "item" : "itens"}`;
        grid.innerHTML = "";
        items.forEach((it) => {
          const b = document.createElement("button");
          b.className = "ex-item";
          b.setAttribute("role", "listitem");
          b.title = it.hint || it.label;
          b.innerHTML = `<img alt="" src="${Sprites.url(it.icon)}"><span>${esc(it.label)}</span>`;
          b.addEventListener("click", () => {
            grid.querySelectorAll(".sel").forEach((x) => x.classList.remove("sel"));
            b.classList.add("sel");
            win.body.querySelector(".ex-status").textContent = it.hint || it.label;
            if (LeoOS.coarse) it.run(win);
          });
          b.addEventListener("dblclick", () => it.run(win));
          b.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); it.run(win); } });
          grid.append(b);
        });
      };

      win.body.querySelector("[data-up]").addEventListener("click", () => win.nav("raiz"));
      win.body.querySelector(".ex-side").addEventListener("click", (e) => {
        const b = e.target.closest("[data-place]");
        if (b) win.nav(b.dataset.place);
      });
      win.nav(opts.path || "raiz");
    },
  });

  // ======================= Terminal =======================
  register("terminal", {
    title: "Terminal", icon: "terminal", w: 640, h: 420,
    create(win) {
      win.setTitle("leo@leoos: ~");
      win.body.innerHTML = `
        <div class="term">
          <div class="term-out" aria-live="polite"></div>
          <form class="term-line"><label for="${win.id}-in">leo@leoos:~$</label><input id="${win.id}-in" autocomplete="off" spellcheck="false" autocapitalize="off"></form>
        </div>`;
      const out = win.body.querySelector(".term-out");
      const input = win.body.querySelector("input");
      const term = win.body.querySelector(".term");
      const hist = [];
      let hi = 0;

      const print = (html = "", cls = "") => {
        const d = document.createElement("div");
        if (cls) d.className = cls;
        d.innerHTML = html;
        out.append(d);
        term.scrollTop = term.scrollHeight;
      };
      const link = (go, label) => `<a href="#" data-go="${go}">${label}</a>`;

      const CMDS = {
        help: () => print(`Comandos disponíveis:
  <b>sobre</b>         quem sou eu
  <b>projetos</b>      lista meus projetos
  <b>abrir</b> &lt;nome&gt;  abre um projeto ou app (ex.: abrir linkay, abrir jogo)
  <b>experiencia</b>   onde já trabalhei
  <b>stack</b>         ferramentas que uso
  <b>contato</b>       como falar comigo
  <b>neofetch</b>      informações do sistema
  <b>ls</b>, <b>cat</b> &lt;arquivo&gt;, <b>echo</b>, <b>data</b>, <b>clear</b>, <b>exit</b>`),
        sobre: () => print(`<b>${P.name}</b> — ${P.role}
${P.base} · ${P.mode} · ${P.focus}

${esc(P.bio)}

Mais em ${link("leo://inicio", "leo://inicio")}`),
        whoami: () => CMDS.sobre(),
        projetos: () => print(PROJECTS.map((p) =>
          `  ${link("leo://projetos/" + p.slug, p.slug)}${" ".repeat(Math.max(1, 23 - p.slug.length))}${esc(p.title)} <span class="dim">— ${esc(p.kind)}</span>`).join("\n") +
          `\n\nDigite <b>abrir &lt;nome&gt;</b> para ver um estudo de caso.`),
        experiencia: () => print(P.experience.map((e) => `  <b>${e.when.padEnd(17)}</b> ${e.org} <span class="dim">· ${e.role}</span>`).join("\n")),
        stack: () => print(P.tools.map((t) => `[${t}]`).join(" ")),
        contato: () => {
          const c = P.contact;
          print(`  e-mail    <a href="mailto:${c.email}">${c.email}</a>
  telefone  <a href="${c.phoneHref}">${c.phone}</a>
  linkedin  <a href="${c.linkedin}" target="_blank" rel="noopener">${c.linkedin}</a>
  github    <a href="${c.github}" target="_blank" rel="noopener">${c.github}</a>`);
        },
        neofetch: () => print(`<span class="logo">  ██      ████
  ██     ██  ██
  ██     ██  ██
  ██     ██  ██
  ██████  ████ </span>
<b>leo@leoos</b>
-----------
SO:       LeoOS v4.0 (pixel edition)
Kernel:   full-stack-${new Date().getFullYear()}
Uptime:   4+ anos
Pacotes:  ${PROJECTS.length} projetos, ${P.tools.length} ferramentas
Shell:    leosh 1.0
Local:    ${P.base}
Status:   ${P.available}`, "neo"),
        ls: () => print(`<span class="dir">projetos/</span>  <span class="dir">jogos/</span>  <span class="dir">lixeira/</span>  leia-me.txt  bugrunner.exe`),
        cat: (a) => {
          const f = FILES[a] || FILES[a + ".txt"];
          print(f ? esc(f) : `cat: ${esc(a || "")}: arquivo não encontrado`);
        },
        echo: (...a) => print(esc(a.join(" "))),
        data: () => print(new Date().toLocaleString("pt-BR")),
        date: () => CMDS.data(),
        clear: () => (out.innerHTML = ""),
        cls: () => CMDS.clear(),
        exit: () => win.close(),
        jogar: () => open("game"),
        sudo: () => print("Permissão negada. Mas eu aceito um café ☕"),
        rm: () => print("rm: boa tentativa 😄"),
        abrir: (a) => {
          a = (a || "").toLowerCase();
          const apps = { navegador: "browser", leonet: "browser", browser: "browser", jogo: "game", game: "game", bugrunner: "game", "bugrunner.exe": "game", explorador: "explorer", projetos: "explorer", notas: "notepad", "leia-me.txt": "notepad", terminal: "terminal" };
          const p = PROJECTS.find((x) => x.slug === a || x.title.toLowerCase() === a);
          if (p) { print(`Abrindo ${esc(p.title)}...`); open("browser", { url: "leo://projetos/" + p.slug }); }
          else if (apps[a]) { print(`Abrindo ${esc(a)}...`); open(apps[a], a.endsWith(".txt") ? { file: a } : { path: "projetos" }); }
          else print(`abrir: "${esc(a)}" não encontrado. Tente <b>projetos</b> para ver a lista.`);
        },
      };
      CMDS.open = CMDS.abrir;

      const run = (line) => {
        print(`<span class="ps">leo@leoos:~$</span> ${esc(line)}`);
        const [cmd, ...args] = line.trim().split(/\s+/);
        if (!cmd) return;
        const fn = CMDS[cmd.toLowerCase()];
        if (fn) fn(...args);
        else print(`${esc(cmd)}: comando não encontrado. Digite <b>help</b>.`);
      };

      win.body.querySelector("form").addEventListener("submit", (e) => {
        e.preventDefault();
        const v = input.value;
        if (v.trim()) hist.push(v);
        hi = hist.length;
        input.value = "";
        run(v);
        LeoOS.Sound.beep(1200, 0.02);
      });
      input.addEventListener("keydown", (e) => {
        if (e.key === "ArrowUp" && hi > 0) { input.value = hist[--hi]; e.preventDefault(); }
        if (e.key === "ArrowDown") { hi = Math.min(hist.length, hi + 1); input.value = hist[hi] || ""; e.preventDefault(); }
        if (e.key === "Tab") {
          e.preventDefault();
          const m = Object.keys(CMDS).filter((c) => c.startsWith(input.value));
          if (m.length === 1) input.value = m[0] + " ";
        }
      });
      term.addEventListener("click", (e) => {
        const go = e.target.closest("[data-go]");
        if (go) { e.preventDefault(); open("browser", { url: go.dataset.go }); return; }
        if (!getSelection().toString() && !e.target.closest("a")) input.focus();
      });

      print(`LeoOS v4.0 — leosh 1.0
Digite <b>help</b> para ver os comandos. Experimente <b>neofetch</b>.
`);
      setTimeout(() => input.focus(), 60);
    },
    focus(win) { if (!LeoOS.coarse) setTimeout(() => win.body.querySelector("input")?.focus(), 0); },
  });
})();
