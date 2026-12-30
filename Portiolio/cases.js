// Estudos de caso da página de Experiência (#/experiencia/<slug>).
// Cada chave corresponde ao `slug` de uma experiência ou de um projeto em data.js.
// Números e stacks levantados dos próprios repositórios. Edite aqui.
window.CASES = {
  sysko: {
    kicker: "Empresa própria",
    intro: "Fundei a Sysko para construir produtos de software próprios e tirar do papel sistemas de clientes, cuidando de tudo: produto, arquitetura, código, infraestrutura e operação.",
    metrics: [[7, "", "pacotes publicados no npm"], [10, "", "plugins de instrumentação"], [90, "+", "páginas de documentação"], [5, "", "clientes atendidos"]],
    did: [
      ["Sysko Observe", "SDK open-source de observabilidade para Node.js: um init() e um dashboard em tempo real com traces, latência p50/p95/p99, logs e erros agrupados — sem nenhum pipeline externo."],
      ["Tracing sem configuração", "Contexto propagado por AsyncLocalStorage através de awaits e callbacks, instrumentação automática de HTTP, fetch e console, e tracing distribuído no padrão W3C."],
      ["Produto open source de verdade", "Monorepo com 7 pacotes no npm publicados com provenance, CI com CodeQL e release automatizado, documentação completa e benchmark de overhead."],
      ["Sistemas para clientes", "Do BuscaTEA, um marketplace com assinatura e nota fiscal automática, ao Touch ABA e a landing pages com motion e testes de acessibilidade."]
    ],
    arch: {
      title: "Sysko Observe — do init() ao dashboard",
      cols: [
        ["Sua aplicação", ["sysko.init()", "Express · Fastify", "Prisma · Redis · BullMQ"]],
        ["Core", ["AsyncLocalStorage", "perf_hooks", "W3C traceparent"]],
        ["Storage", ["RingBuffer em memória", "SQLite", "Retenção configurável"]],
        ["Transport", ["HTTP + WebSocket", "Ingestão remota", "Autenticação"]],
        ["Dashboard", ["React · Vite", "Waterfall de traces", "Alertas e erros"]]
      ]
    },
    products: [
      { name: "Sysko Observe", kind: "Open source · npm", desc: "Tracing automático, tracing distribuído W3C, latência por endpoint, alertas por webhook, métricas do event loop, amostragem adaptativa e mascaramento de dados pessoais. Licença MIT.", stack: ["TypeScript", "Turborepo", "WebSocket", "SQLite", "AsyncLocalStorage", "React"], url: "https://docs.sysko.io/", label: "docs.sysko.io" }
    ],
    stack: ["TypeScript", "Node.js", "Turborepo", "WebSocket", "SQLite", "React", "Vite", "Next.js", "NestJS", "PostgreSQL", "Prisma", "Mercado Pago", "Astro", "Docker", "GitHub Actions"]
  },

  "nova-roleplay": {
    kicker: "Produto Sysko · Jogo online",
    intro: "A Nova Roleplay é uma cidade online de GTA V em que cada jogador vive um personagem, com emprego, casa, empresa e polícia. Cuido do ecossistema inteiro: o servidor do jogo, as interfaces, o painel da equipe, a loja, o bot do Discord, o aplicativo desktop e a infraestrutura.",
    metrics: [[80, "+", "módulos próprios no servidor"], [200, "k+", "linhas de Lua"], [300, "+", "tabelas no banco"], [55, "", "módulos com interface própria"]],
    did: [
      ["Servidor modular", "Mais de 80 módulos em Lua, de banco e inventário a polícia, hospital, casas e facções. Um framework interno concentra as peças comuns, como lojas, NPCs, garagens e mesas de produção, para cada sistema novo não refazer o que já existe."],
      ["O servidor decide", "Preços, recompensas, distância e tempo de cada ação são conferidos no servidor. O cliente só pede: os pedidos têm limite por jogador, as regras sensíveis não vão para o computador dele e um anticheat próprio gera ocorrências para a equipe analisar."],
      ["Painel web da equipe", "Next.js 16 com login pelo Discord e permissões por cargo: 32 páginas para logs, jogadores, punições, chamados, vendas, economia e acompanhamento no mapa ao vivo. Ação feita com a cidade desligada fica em fila e roda quando ela volta."],
      ["Logs que não se perdem", "Os eventos do jogo saem em lotes por HTTPS a cada 5 segundos, sem travar a partida. Se o painel cair, a fila fica salva em disco e segue quando ele voltar."],
      ["Loja com entrega automática", "Checkout com PIX dentro do site e entrega direto no jogo, mesmo para quem está offline. Cada compra guarda a linha do tempo e o valor antes e depois da entrega, com tratamento de estorno e chargeback."],
      ["Bot do Discord sem biblioteca", "REST e gateway escritos direto sobre fetch e WebSocket, rodando dentro do servidor do jogo: prova de entrada com correção automática, chamados com transcrição, cargos sincronizados e fila que respeita os limites da API."],
      ["Aplicativo desktop em Rust", "App Windows em Tauri 2 para verificação de jogadores, com aceite explícito: relatório do computador e transmissão de tela e voz por WebRTC para o painel, com análise do relatório por IA quando a equipe pede."],
      ["Testes automáticos de interface", "Um motor em Node sobe uma cidade isolada, abre as telas num Chrome headless, clica nos botões e acusa texto cortado, dado faltando, botão sem resposta e erro de código. Além dele, mais de 50 módulos têm autotestes."],
      ["Ferramentas de arte 3D", "Pipeline em Python e Blender para casas, objetos e armas, com modelos gerados por fórmula (SDF), otimização de texturas e controle do orçamento de memória do jogo."]
    ],
    arch: {
      title: "Do jogo ao painel da equipe",
      cols: [
        ["Pessoas", ["Jogador · FiveM", "Equipe · navegador", "Cliente da loja", "Comunidade · Discord"]],
        ["Interfaces", ["Telas do jogo · HTML/CSS/JS", "Painel · Next.js 16", "Loja · site estático", "App desktop · Tauri 2"]],
        ["Servidor", ["FXServer · OneSync", "80+ módulos em Lua", "Framework interno", "Bot do Discord · Node.js"]],
        ["Dados", ["MariaDB da cidade", "Painel · Prisma 7", "Cloudflare R2", "Fila de logs em disco"]],
        ["Integrações", ["CentralCart · PIX", "Discord API", "Claude API", "WebRTC"]]
      ]
    },
    products: [
      { name: "Loja oficial", kind: "E-commerce · PIX", desc: "Vitrine, carrinho e pagamento por PIX na própria página, com entrega automática no jogo.", stack: ["HTML", "CSS", "JavaScript", "CentralCart", "nginx", "Docker"], url: "https://novarp.com.br/", label: "novarp.com.br" },
      { name: "Painel da equipe", kind: "Sistema interno · Web", desc: "Logs, jogadores, punições, chamados, vendas, devoluções e economia, com permissões por cargo e análise de logs por IA.", stack: ["Next.js 16", "React 19", "TypeScript", "Prisma 7", "MariaDB", "Claude API"] },
      { name: "Nova Skins", kind: "Ferramenta interna · 3D", desc: "Lê os modelos do jogo, projeta a arte na lataria de carros e em armas, mostra a prévia 3D no navegador e gera modelos novos por script.", stack: ["Node.js", "Three.js", "Python", "Blender"] }
    ],
    stack: ["Lua 5.4", "FiveM", "TypeScript", "JavaScript", "Node.js 22", "Next.js 16", "React 19", "Prisma 7", "MariaDB", "Rust", "Tauri 2", "WebRTC", "Three.js", "Python", "Blender", "Discord API", "Claude API", "Cloudflare R2", "Docker", "CapRover", "GitHub Actions", "nginx"]
  },

  buscatea: {
    kicker: "Cliente Sysko · Marketplace de saúde",
    intro: "O BuscaTEA conecta famílias a profissionais e clínicas especializados em TEA. Construí o sistema inteiro — site público, painel administrativo, cobrança e emissão de notas — em 3 meses.",
    metrics: [[3, "", "meses do zero à produção"], [59, "", "rotas de API"], [31, "", "páginas"], [6, "+", "integrações"]],
    did: [
      ["Busca por proximidade", "Profissionais e clínicas por especialidade, cidade e raio a partir da localização do usuário, com filtros por tipo de atendimento e convênio e visualização em mapa."],
      ["Ciclo de cobrança completo", "Assinaturas recorrentes e pagamentos avulsos no Mercado Pago, nota fiscal de serviço emitida automaticamente pela NFE.io e reembolso que cancela a nota."],
      ["Dois apps, um banco", "O painel administrativo lê o banco do site por um schema Prisma parcial que nunca roda migrações, e mantém um banco próprio para os administradores."],
      ["Confiança e LGPD", "Anúncios moderados, avaliações, consentimento de marketing e exclusão de conta. Login com Google, Facebook ou e-mail com verificação."]
    ],
    arch: {
      cols: [
        ["Pessoas", ["Famílias", "Profissionais", "Clínicas"]],
        ["Aplicações", ["Site · Next.js 16", "Admin · Next.js 16", "Cron de cobrança"]],
        ["Dados", ["PostgreSQL · Prisma 7", "AWS S3"]],
        ["Integrações", ["Mercado Pago", "NFE.io", "Resend", "Google Maps"]]
      ]
    },
    stack: ["Next.js 16", "React 19", "TypeScript", "Tailwind 4", "PostgreSQL", "Prisma 7", "NextAuth", "Mercado Pago", "NFE.io", "AWS S3", "Resend", "Docker"]
  },

  "touch-aba": {
    kicker: "Cliente Sysko · Healthtech",
    intro: "O Touch ABA une supervisão, aplicação e capacitação em terapia ABA num só lugar. Reescrevemos a plataforma do zero — do legado multi-tenant em Next.js e TypeORM para um SaaS multi-clínica com cobrança, cursos e portal das famílias —, e sou o principal autor do código.",
    metrics: [[176, "", "rotas de API"], [60, "", "modelos de dados"], [37, "", "módulos na API"], [7, "", "perfis de acesso"]],
    did: [
      ["Reescrita completa", "Do legado com schema por tenant em TypeORM para NestJS 11 e Prisma com clínicas e usuários por clínica: de 25 entidades para 60 modelos, mantendo todo o domínio ABA."],
      ["Aplicação de sessões", "Programas de ensino a partir de modelos, estímulos e dicas, registro de respostas por estímulo durante a sessão, comportamentos desafiadores e relatórios com gráficos e PDF."],
      ["Avaliações clínicas", "Avaliação ABC, de reforçadores e quatro métodos de avaliação de preferência, além de prontuário, anamnese e agenda."],
      ["Capacitação", "Cursos com módulos e aulas em vídeo, progresso por aluno e certificados em PDF com verificação pública."],
      ["Portal das famílias", "Acesso próprio para os pais, com agenda e chat em tempo real com indicador de digitação via WebSocket."],
      ["SaaS pronto para crescer", "Assinatura por clínica no Stripe com portal de pagamento, mídia no S3 com otimização de imagem e vídeo, i18n em português e inglês e migrações automáticas no boot."]
    ],
    arch: {
      cols: [
        ["Pessoas", ["Supervisores", "Aplicadores", "Famílias"]],
        ["Web", ["React 19 · Vite", "Socket.IO", "i18n PT · EN"]],
        ["API", ["NestJS 11 · Prisma", "Gateway de chat", "Cron · PDF · XLSX"]],
        ["Dados", ["PostgreSQL", "AWS S3"]],
        ["Integrações", ["Stripe", "Vimeo", "Resend"]]
      ]
    },
    stack: ["React 19", "Vite", "TypeScript", "Tailwind 4", "NestJS 11", "Prisma", "PostgreSQL", "Socket.IO", "AWS S3", "Stripe", "Vimeo", "Resend", "Docker"]
  },

  codefique: {
    kicker: "Cliente Sysko · IA",
    intro: "Pela Sysko, prestei serviço à Codefique, especialista em software sob medida, e atuei por 2 meses na Multiplier AI, plataforma de assistentes de IA para empresas: implementei o billing com Stripe, criei a geração de slides e de documentos com IA e cuidei de correções e da interface.",
    metrics: [[2, "", "meses de atuação"], [4, "", "frentes de trabalho"]],
    did: [
      ["Billing e pagamentos", "Implementação do billing da plataforma com Stripe: planos, cobrança e todo o fluxo de pagamentos."],
      ["Slides com IA", "Criação da funcionalidade que gera apresentações de slides com IA a partir do pedido do usuário."],
      ["Documentos com IA", "Criação da geração de documentos com IA dentro da plataforma."],
      ["Correções e interface", "Correção de bugs e ajustes de interface para deixar o produto mais estável e consistente."]
    ],
    stack: ["Stripe", "IA generativa"]
  },

  "heaven-suplementos": {
    kicker: "Prestação de serviços · E-commerce",
    intro: "Criei o e-commerce da Heaven Suplementos, migrando o site estático da marca para uma loja completa: checkout próprio com Pix e cartão, frete integrado e um painel para toda a operação.",
    metrics: [[36, "", "páginas"], [63, "", "rotas de API"], [26, "", "modelos de dados"], [6, "", "integrações"]],
    did: [
      ["Checkout próprio", "Pix gerado no servidor com QR code e contagem regressiva, cartão com parcelamento pelo Mercado Pago, cupons, kits e reserva de estoque por 30 minutos."],
      ["Frete de ponta a ponta", "Cotação, compra e impressão de etiquetas e rastreio pela Melhor Envio, com endereço preenchido automaticamente pelo CEP."],
      ["Painel da operação", "Pedidos, etiquetas, produtos, estoque, cupons, banners, clientes, métricas e equipe com papéis — com login de staff confirmado por código no e-mail."],
      ["Analytics próprio", "Eventos first-party ligados a links de campanha, do primeiro acesso à compra, além do Meta Pixel."],
      ["Segurança e LGPD", "Auditoria de segurança documentada, CSP com nonce por requisição, rate limiting, logs de auditoria, consentimento de cookies e anonimização automática de pedidos não pagos."],
      ["Operação", "CI no GitHub Actions publicando no CapRover e backup diário criptografado do PostgreSQL, com restauração verificada, no Cloudflare R2."]
    ],
    arch: {
      cols: [
        ["Loja", ["Vitrine e landing pages", "Carrinho e checkout", "Conta do cliente"]],
        ["Aplicação", ["Next.js 16 · React 19", "Painel administrativo", "Cron jobs"]],
        ["Dados", ["PostgreSQL 17 · Prisma 7", "Backup → Cloudflare R2"]],
        ["Integrações", ["Mercado Pago", "Melhor Envio", "Resend", "Turnstile"]]
      ]
    },
    stack: ["Next.js 16", "React 19", "TypeScript", "PostgreSQL", "Prisma 7", "Mercado Pago", "Melhor Envio", "Resend", "Cloudflare", "Docker", "GitHub Actions", "CapRover"]
  },

  fulltrader: {
    kicker: "Novos aplicativos · MVPs",
    intro: "Na Fulltrader atuei no desenvolvimento de novos aplicativos, criando MVPs para a fulltbet.bet.br, plataforma hoje desativada. O destaque foi um construtor visual de fluxos de dados, no estilo n8n, para explorar a base da plataforma em tempo real.",
    metrics: [[8, "", "tipos de nó no editor"], [4, "", "serviços no pipeline"], [10, "", "modelos de dados"], [2, "", "bancos conectados"]],
    did: [
      ["Construtor visual de fluxos", "Canvas de nós e conexões — filtros, condições, banco de dados, HTTP, código, visualização e ações — com organizações, papéis e compartilhamento de fluxos por convite."],
      ["Do fluxo visual ao SQL", "Um worker percorre o grafo e transforma cadeias de condições e filtros em subconsultas SQL aninhadas, com ramos verdadeiro e falso, executadas na base da plataforma."],
      ["Pipeline orientado a eventos", "Fila BullMQ → workers → Redis Pub/Sub → salas WebSocket por fluxo: cada nó atualiza seus resultados na tela em tempo real."],
      ["Cache e agendamento", "Resultados por nó em cache no Redis com invalidação recursiva pelo grafo e execução agendada com jobs repetíveis."]
    ],
    arch: {
      cols: [
        ["Editor", ["Canvas de nós", "Sala por fluxo"]],
        ["API", ["NestJS · Prisma", "Organizações e convites"]],
        ["Processamento", ["BullMQ · workers", "Grafo → SQL", "Agendador"]],
        ["Tempo real", ["Redis Pub/Sub", "WebSocket"]],
        ["Dados", ["PostgreSQL do app", "Base da plataforma"]]
      ]
    },
    stack: ["TypeScript", "Node.js", "NestJS", "Prisma", "PostgreSQL", "Redis", "BullMQ", "WebSocket", "React", "Next.js", "Zod"]
  },

  "jack-experts": {
    kicker: "Kubernetes & cloud native",
    intro: "Na Jack Experts construo produtos para o ecossistema Kubernetes. O principal é o Gita, plataforma de operação e observabilidade de clusters em que sou o principal autor do painel, além da Jack Academy e dos serviços de cobrança por uso.",
    metrics: [[1800, "+", "commits no painel do Gita"], [101, "", "páginas no painel"], [150, "+", "repositórios no ecossistema Gita"], [500, "+", "nós Kubernetes automatizados"]],
    did: [
      ["Gita", "Painel multi-cluster e multi-organização para operar Kubernetes: recursos por YAML, logs e terminal em tempo real, eventos explicados por IA, alertas, incidentes e recomendações de recursos."],
      ["Cobrança por uso", "API de billing com Stripe e um consumidor RabbitMQ que debita o uso por hora de node, aplica descontos e gera faturas."],
      ["Kubernetes por dentro", "Operador em Go com CRD próprio para releases Helm, probes de saúde de repositórios e webhooks de admissão para auditoria."],
      ["Jack Academy", "Plataforma de ensino com simuladores de cluster que rodam no navegador, do container ao hardening."],
      ["NativeSec", "Cofre de senhas com criptografia de ponta a ponta para times — app desktop em Electron e versão web, hoje descontinuado."]
    ],
    arch: {
      title: "Plataforma Gita",
      cols: [
        ["Produtos", ["Painel Gita", "Jack Academy", "Admin"]],
        ["Plataforma", ["API central", "Billing · Stripe", "Fila · RabbitMQ"]],
        ["Clusters", ["Agente no cluster", "Operador Helm · CRD", "Webhooks de admissão"]]
      ]
    },
    stack: ["React", "TypeScript", "Go", "Node.js", "NestJS", "Kubernetes", "Helm", "RabbitMQ", "Redis", "Prisma", "MySQL", "PostgreSQL", "Stripe", "GitLab CI"]
  },

  gita: {
    kicker: "Jack Experts · Produto",
    intro: "O Gita reúne operação, observabilidade e segurança de clusters Kubernetes em um só painel, para vários clusters e organizações. Sou o principal autor do painel desde 2023.",
    metrics: [[1800, "+", "commits meus"], [101, "", "páginas"], [3, "", "anos de evolução contínua"], [4, "", "canais de notificação"]],
    did: [
      ["Recursos do cluster", "CRUD por YAML com validação e vários documentos, diff entre clusters e namespaces, grafo de dependências exportável e CRDs descobertos dinamicamente."],
      ["Operação em tempo real", "Logs ao vivo, terminal dentro do container, scale, restart e rollback com histórico de revisões, CronJobs manuais e suspensão."],
      ["Observabilidade com IA", "Eventos explicados por IA, timeline unificada, alertas e incidentes, análise de OOMKilled e evictions, e recomendações de CPU e memória por p95/p99."],
      ["Plataforma SaaS", "Multi-cluster e multi-organização, RBAC, convites, instalação do agente com um kubectl apply, catálogo de Helm charts, cobrança por hora de node e 2FA."],
      ["Nova geração", "Reescrita com API e agente em Go: o agente só abre conexões de saída, toda ação sai com impersonation do usuário e fica auditada, com sensores de segurança em pods efêmeros."]
    ],
    arch: {
      cols: [
        ["Painel", ["React · Vite", "xterm.js · CodeMirror", "ECharts · dagre"]],
        ["Plataforma", ["API central", "Billing · Stripe", "Notificações"]],
        ["Cluster", ["Agente Gita", "Kubernetes API", "Helm"]]
      ]
    },
    stack: ["React", "TypeScript", "Vite", "Tailwind", "Radix UI", "TanStack Table", "ECharts", "xterm.js", "WebSocket", "Go", "Kubernetes", "Helm", "Stripe", "OpenAI", "Anthropic"]
  },

  "jack-academy": {
    kicker: "Jack Experts · Educação",
    intro: "Plataforma para aprender containers e Kubernetes na prática, com simuladores que rodam inteiramente no navegador — sem precisar de um cluster real.",
    metrics: [[80, "", "lições"], [65, "", "simuladores"], [86, "", "estudos de caso"], [800, "", "perguntas de quiz"]],
    did: [
      ["Simuladores no navegador", "Motores que simulam o cluster: terminal kubectl com missões, scheduler, HPA, rolling update, NetworkPolicy, RBAC e Gateway API, com o Kubernetes 1.34 como referência."],
      ["Trilha completa", "13 módulos, de containers a Operators, Pentest e Hardening, com prova final e certificado em PDF."],
      ["Produto e plataforma", "Monorepo com contratos tipados entre web e API, login com Google e GitHub e deploy em Kubernetes."]
    ],
    arch: {
      cols: [
        ["Aluno", ["Lições e quizzes", "Simuladores", "Certificado"]],
        ["Web", ["React · Vite", "Motores de simulação"]],
        ["API", ["NestJS · OAuth", "PostgreSQL 17"]],
        ["Infra", ["Nginx", "Kubernetes", "GitHub Actions"]]
      ]
    },
    stack: ["React", "TypeScript", "Vite", "Tailwind", "NestJS", "PostgreSQL", "OAuth", "Nginx", "Kubernetes", "GitHub Actions", "Vitest"]
  },

  nativesec: {
    kicker: "Jack Experts · Produto descontinuado",
    intro: "O NativeSec era um cofre de senhas e segredos para equipes, com criptografia de ponta a ponta: tudo é cifrado no próprio dispositivo com OpenPGP e compartilhado só com as chaves públicas dos membros. Fui o principal autor do app desktop e da versão web.",
    metrics: [[4096, "", "bits de chave RSA"], [13, "", "tipos de cofre"], [290, "+", "commits meus"], [2, "", "gerações do produto"]],
    did: [
      ["Criptografia no cliente", "OpenPGP com RSA 4096, SHA-512 e AES-256: o servidor só recebe conteúdo cifrado, compartilhado com a chave pública de cada membro."],
      ["Cofres para times de infra", "Senhas, logins, servidores, SSH, FTP, kubeconfig, licenças, cartões e anotações, organizados em grupos e workspaces com papéis e convites."],
      ["App desktop", "Electron com a criptografia isolada no processo principal, arquitetura em camadas (model, repositories, use cases), builds assinados e notarizados para macOS e atualização automática."],
      ["Versão web", "Nova geração como SPA em React e Vite, com cofres recentes e favoritos, sobre uma API em FastAPI e MongoDB rodando em Kubernetes."]
    ],
    arch: {
      cols: [
        ["Cliente", ["Desktop · Electron", "Web · React + Vite"]],
        ["Cripto local", ["OpenPGP", "RSA 4096 · AES-256"]],
        ["API", ["FastAPI · MongoDB", "Convites por e-mail"]],
        ["Infra", ["AWS S3", "Kubernetes", "Prometheus"]]
      ]
    },
    stack: ["Electron", "React", "TypeScript", "Redux Toolkit", "OpenPGP", "Vite", "Tailwind", "Python", "FastAPI", "MongoDB", "AWS S3", "Kubernetes", "Sentry"]
  }
};
