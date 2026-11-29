# Catalog

Everything this repo can install. `SETUP.md` tells the agent how to use it. Counts: 137 skills, 7 agents, 3 extensions, 3 MCP servers, 1 theme.

Origin: `skills` and `managed-skills` were two folders of one library; both are merged here. `LICENSE` marks skills that ship a third-party license file.

## Skills

### Frontend & design (33)

- `align-design-against-reference-repo`: Use when asked to revise/review an existing implementation against an external reference repo or design (GitHub project, spec, article): extract the reference's mechanisms, map them to host...
- `apple-design`: Apple's approach to interface design and fluid, physical motion, translated for the web.
- `ask-sonner`: Guide to Sonner, the React toast library — install and wire up the Toaster, pick the right toast() call, promise and loading toasts, updating, dismissing and persisting toasts, styling,...
- `better-colors`: Color systems for digital products.
- `better-layout`: Layout structure for web interfaces.
- `better-ui`: Design engineering principles for making interfaces feel polished.
- `brandkit`: Premium brand-kit image generation skill for creating high-end brand-guidelines boards, logo systems, identity decks, and visual-world presentations.
- `break-ui`: Try to break a piece of UI by feeding it worst-case data — long names, unbreakable emails, one-letter names, missing fields, huge counts, zero items, long labels, non-Latin text, emoji,...
- `cook`: Runs the Cook Loop for ambitious visual builds that must match reference images, screens or videos through long autonomous iteration. (licence: `LICENSE`)
- `design-context`: Foundational design context skill.
- `design-taste-frontend`: Anti-slop frontend skill for landing pages, portfolios, and redesigns.
- `design-taste-frontend-legacy-rules`: Legacy v1 taste rules not in design-taste-frontend: MOTION-ENGINE SaaS bento with five perpetual-motion cards, dashboard hardening, hero fade.
- `egui-geist-theme-gotchas`: Use for egui 0.37 Geist theme edits in theme.rs: style helpers, sizes, focus and checkbox states, font families, presets, and visual QA loops after UI changes.
- `extrair-tema-arte`: Analisa uma imagem de referência de arte/design gráfico (pôster, carrossel, layout de redes sociais) e extrai meticulosamente seu 'Tema' visual.
- `graphic-design-and-image-gen`: Graphic design and AI image generation with Gemini 3.1 Flash: one-off visuals, custom sizes, exact-size exports, HTML overlays.
- `image-to-code`: Elite website image-to-code skill for Codex.
- `imagegen-frontend-direction`: Image art direction before building: AI-generated website section images (web) and mobile app screen mockups (iOS/Android).
- `learn-taste`: Turn a session's design corrections into rules, with their why, in DESIGN.md, a project skill, or a lint check.
- `material-symbols-icons`: Use to replace MUI @mui/icons-material (or inline SVG/emoji icons) with the Material Symbols font in React/Vite apps, or to add Material Symbols icons to a static prototype's bundled woff2...
- `next-app-router-gotchas`: Use for Next.js 15 App Router i18n and build issues: cookie+Accept-Language locale switch on a prerendered app (hidden [locale] segment), a static export with URL-prefixed locales (route...
- `pick-ui-library`: Pick the library for a frontend task from a curated list — primitives, toasts, drawers, command menus, OTP, numbers, charts, virtualization, drag and drop, state, styling.
- `premium-landing-gsap-layout`: Award-style landing pages with GSAP ScrollTrigger: Python-seeded layout variance, AIDA structure, 2-3 line hero, gapless bento, pinned and scrubbed reveals.
- `prototype`: Build multiple genuinely different versions of a UI piece you describe, rendered behind a visual picker so you can flip through them live and promote the one that feels right.
- `redesign-existing-projects`: Upgrades existing websites and apps to premium quality.
- `shadcn`: Manages shadcn components and projects — adding, searching, fixing, debugging, styling, and composing UI, including chat interfaces.
- `stitch-design-taste`: Semantic Design System Skill for Google Stitch.
- `theme-factory`: Toolkit for styling artifacts with a theme. (licence: `LICENSE.txt`)
- `ui-ux-pro-max`: UI/UX design intelligence for web, mobile, and desktop.
- `ui-visual-style-directions`: Pick one distinctive UI visual direction (premium agency, editorial minimalist, Swiss or telemetry brutalist) and apply its palette, type, layout, motion and bans. (licence: `LICENSE.txt`)
- `unslop`: Turns vibecoded, AI-looking UI into a designed interface with its own character.
- `web-artifacts-builder`: Suite of tools for creating elaborate, multi-component Codex.ai HTML artifacts using modern frontend web technologies (React, Tailwind CSS, shadcn/ui). (licence: `LICENSE.txt`)
- `web-typography-guide`: Web typography: type scales, font pairing, headings, line-height, measure, clamp() sizing, variable fonts, font loading, wrapping, truncation, underlines, iOS input zoom.
- `web-ui-review-checklist`: Review UI code or pages against the Vercel Web Interface Guidelines (fetched live) with terse file:line findings.

### Motion & animation (12)

- `animate-expo`: Build animations in React Native and Expo, making the decisions in the order that determines whether they feel right — should it animate, which thread it runs on, which properties, spring...
- `animation-audit`: Use to find missing UI motion, review animation diffs, remove over-animation, or plan animation fixes (easing, duration, origin, reduced-motion); not for building new motion features.
- `deterministic-site-capture-for-video`: Record a real website frame-by-frame (exact 30 fps, real mouse/hover/View Transitions, real slow motion) in headless Chrome for HyperFrames demo videos and vertical reels with a synced...
- `emil-design-eng`: Emil Kowalski's design-engineering philosophy for UI polish, component design, animation decisions, and the invisible details that make software feel great.
- `gestures`: Build drag, swipe, and sheet interactions that track the finger 1:1 and stay interruptible.
- `motion-skill-router`: Use to pick the right web motion or UI polish skill for a request, or the next step of the idea-to-ship flow (prototype, build, break, learn) and upkeep (audit).
- `transitions-agent`: Scan a codebase for missing, janky, or inconsistent UI motion and fix it with transitions.dev recipes.
- `transitions-agent-local-polish`: Use for running transitions.dev's transitions-agent motion scanner locally without signup/license and applying the polish fixes yourself; also its install quirks and headless-WebKit motion...
- `transitions-dev`: Production-ready CSS transitions for web apps. (licence: `LICENSE.txt`)
- `transitions-polish`: Polish and refine existing motion against the transitions.dev motion-token scale — duration, distance, scale, blur, and easing — plus the rules for WHEN each token applies (open/close... (licence: `LICENSE.txt`)
- `transitions-ui-generation`: Make any UI, headline or image appear as if an AI agent is generating it. (licence: `LICENSE.txt`)
- `web-motion-playbook`: Use for web UI motion: building one animation (gate, easing, duration, springs), choreographing several elements, fixing dropped frames or jank, or naming an effect.

### Mobile & web polish (1)

- `mobile-native`: Make a web app feel native on a phone — the small CSS and meta-tag fixes that separate "a website in a browser" from something that feels installed.

### Video & media (9)

- `cortes-de-video`: Transforma vídeos longos em cortes estratégicos para reels e shorts — recebe o arquivo de vídeo, transcreve, identifica os melhores trechos, CORTA o vídeo em arquivos separados prontos para...
- `hyperframes`: Read first to make, edit, animate or render any video with HyperFrames (HTML rendered to video), including launch films, explainers, music videos, charts, maps, vertical clips, title cards,...
- `hyperframes-cli`: The HyperFrames CLI by job - scaffold, check, look at frames, edit the timeline, preview, render locally or in the cloud, publish, project history - plus reading its JSON and recovering...
- `hyperframes-registry`: About 450 ready-made HyperFrames blocks and components installed as editable source - transitions, overlays, titles, kinetic type, captions, charts, map overlays, 3D, camera moves.
- `media-use`: Get or make any media for a HyperFrames video - music, sound effects, images, icons, logos, voiceover, avatar and generated video, transcripts, cutouts, colour grades and looks - with...
- `obs-websocket`: Remote-control a running OBS Studio instance via obs-websocket (WebSocket API, default port 4455): authenticate with SHA-256 challenge+salt, Identify handshake, start/stop streaming and...
- `showcase-video`: Record and cut a short showcase video of a game mod, or a compilation of clips, ready to post on X/YouTube.
- `video-reels-pipeline`: Use for short-form reel editing end to end (faster-whisper, beat and SFX timing, loudness, HyperFrames render settings), HyperFrames render gotchas, or shrinking UI MP4s before git or Pages.
- `watch`: Watch a video (URL or local path).

### Games & mods (11)

- `3d-modeling-and-roblox`: Use for 3D mesh work (topology, UVs, retopo, LOD, baking, export), Blender FBX export for Roblox Studio (scale, pivot, axes), and Roblox Studio edits and playtests via the Studio MCP.
- `3d-pipeline-guide`: Use for Blender and bpy/bmesh procedural modeling, rigging, UV/PBR texturing, animation principles, LOD/texture optimization, Unity/Omniverse import, VRM/VRoid avatars.
- `asset-pipeline`: Turn generated or hand-made art into exactly what a game engine loads.
- `cross-game-mod-mashups`: Use to combine two games or bring one game's enemy, mechanic or world into another: passthrough mods, porting content, embedded decomps, reimplemented guest rules.
- `fal-assets`: Generate game assets with fal (fal.ai) through the fal MCP server, the `um fal` CLI (REST) or `fal api`.
- `game-automation`: Launch, see and drive a real game so an agent can test its own mods.
- `game-recon-and-research`: Use to mod an installed game: fingerprint its engine, install and anti-cheat, research community modding routes and dead forums via archives, then write MODDING_PLAN.md.
- `mod-any-game`: Mod a PC game the user owns, taking an idea to working in the real game and recorded.
- `port-a-mod`: Port an existing mod to a newer game version or another mod loader while keeping its behaviour, values and quirks.
- `publish-mod`: Package and release a finished game mod.
- `shader-techniques`: Advanced shader programming, visual effects, custom materials, and rendering optimization for stunning game graphics.

### Reverse engineering (3)

- `game-reverse-engineering-tools`: Game modding reverse engineering: decompile .NET (ILSpy), IL2CPP (Cpp2IL, Il2CppDumper), Java, native code via Ghidra/IDA MCP; dump assets and formats; live memory; RenderDoc.
- `omp-re-stack-ghidra-rea-craft-anything`: Use for installing or repairing Ghidra, REA (rea-agents) and Craft Anything as MCP servers in omp on Linux x64, their CLIs in the shell, or omp as Craft Anything's ACP builder; not for...
- `re-triage-and-capture`: Use for static binary triage without a debugger (Ghidra headless anchor decompile, Electron asar, Rust/Go/AutoIt, protobuf recovery) and for WebSocket or WebRTC capture via raw CDP.

### Engineering workflow (11)

- `codegraph`: Use for repo structure, symbol navigation, dependency analysis, duplicate triage, and PR impact review when plain text search is too shallow.
- `ecc-prompt-and-plan-routing`: ECC command routing: turn a plan doc into one ready-to-paste ECC slash command per step, or rewrite a draft prompt into an optimized one with matched commands.
- `full-output-enforcement`: Overrides default LLM truncation behavior.
- `git-history-and-repo-ops`: Use for git sync and [gone] branch pruning, GH007 private-email push rejections, publishing a folder to a new GitHub repo, importing a repo subdir with history, or shrinking repo history.
- `graphify`: Use for any question about a codebase, its architecture, file relationships, or project content — especially when graphify-out/ exists, where the question should be treated as a graphify...
- `graphify-omp-pipeline`: Use to install graphify (graphifyy) for omp, apply it to a repo, or run the full /graphify pipeline (code + docs + images) from omp on Linux: AGENTS.md wiring, git hooks, guard plugin,...
- `intent-brief`: Plan stage (pstack gap): turn a vague or noisy request into a checkable intent file (goal, non-goals, done predicate, constraints) before any code; use for /ps-plan, \"what exactly should...
- `systematic-debugging`: Use when encountering any bug, test failure, or unexpected behavior, before proposing fixes
- `test-driven-development`: Use when implementing any feature or bugfix, before writing implementation code
- `verification-before-completion`: Use when about to claim work is complete, fixed, or passing, before committing or creating PRs - requires running verification commands and confirming output before making any success...
- `write-swift`: How to write modern Swift well — modeling with value types, Swift 6 data-race safety and approachable concurrency (@concurrent, main-actor-by-default, actors, task groups), protocols and...

### Browser & QA (7)

- `artifact-emulator`: See a page, slide deck or design canvas artifact you made, close to how a person will see it: open its files in the real artifact viewer inside this cloud session, then screenshot it and... (licence: `LICENSE.txt`)
- `browser-qa-harness`: Use for headless browser QA of UI via the omp browser tool: static-export checks, Tab-focus audits, localhost vs 127.0.0.1 refusals, HTML or markdown to PNG or A4 PDF, README rendering.
- `built-in-browser`: Read this skill before the first step that uses the built-in browser, the browser pane inside the Claude desktop app (also called the in-app browser, the browser pane, Claude's browser, or... (licence: `LICENSE.txt`)
- `chrome-browser`: Read this skill before the first step that uses Claude in Chrome, the browser extension whose tools are named mcp__claude-in-chrome__* (also called Chrome, the browser extension, or the... (licence: `LICENSE.txt`)
- `computer-use`: Read this skill before the first step of any request to do something in an app on the person's own computer (Notes, Finder, System Settings, any desktop app), to look at their screen, or... (licence: `LICENSE.txt`)
- `firebase-rules-emulator-e2e`: Use to test Firestore security rules and a Vite+React+Firebase web app locally against Auth/Firestore emulators without touching production: rules unit tests, app wiring via...
- `webapp-testing`: Toolkit for interacting with and testing local web applications using Playwright. (licence: `LICENSE.txt`)

### Writing & docs (9)

- `doc-coauthoring`: Guide users through a structured workflow for co-authoring documentation.
- `docs`: docs (editable docs people share and comment on; the default for any document, named as a doc or not: a document, report, proposal, resume, cover letter, letter, contract, policy, form,...
- `docx`: Use this skill whenever the user wants to create, read, edit, or manipulate Word documents (.docx) or Word templates (.dotx). (licence: `LICENSE.txt`)
- `escrita-humanizada`: Humaniza TODA escrita gerada pelo agente — remove padrões de IA (em dashes, emojis genéricos, formalidade excessiva), normaliza o tom para o público brasileiro (natural, sutil, profissional...
- `google-workspace`: Read this before the first Google Drive, Docs, Sheets or Slides connector call whenever the task creates or changes a Google file.
- `pdf`: Use this skill whenever the user wants to do anything with PDF files. (licence: `LICENSE.txt`)
- `pptx`: Use this skill any time a .pptx or .potx file is involved in any way — as input, output, or both. (licence: `LICENSE.txt`)
- `writing-and-copy-cleanup`: Use to strip AI-isms from English drafts (audit, rewrite, slop detection, eval checklist) and to write pt-BR social copy: legendas, CTAs, bios, highlights, ads for posts, reels, TikTok,...
- `xlsx`: Use this skill any time a spreadsheet file is the primary input or output. (licence: `LICENSE.txt`)

### Social media (pt-BR) (16)

- `analise-perfis-e-concorrentes`: Analisa desempenho dos próprios posts do Instagram (ranking, top e bottom 5, padrões, roteiros) e benchmarking de concorrentes (SWOT, matriz comparativa).
- `calendario-e-campanhas-sociais`: Cria calendário editorial e campanhas em redes sociais (semanal, quinzenal ou mensal; lançamentos, promoções, Black Friday) com pilares, formatos, datas e cronograma.
- `carrossel-instagram`: Cria carrosseis completos para Instagram em HTML interativo com slides exportaveis como imagens individuais.
- `email-marketing`: Cria campanhas de email marketing integradas com redes sociais — newsletters, sequências de automação, emails de venda, e estratégias de captação de leads via social media.
- `gestao-crise`: Gerencia crises de imagem em redes sociais — monitoramento, protocolo de resposta, comunicados, recuperação de reputação.
- `hooks-magneticos`: Gera hooks magnéticos divididos por intenção estratégica (atração, autoridade, conexão e venda) para qualquer tema de conteúdo.
- `link-in-bio`: Cria páginas de "link in bio" completas em HTML — aquelas páginas tipo Linktree que ficam no link da bio do Instagram/TikTok.
- `marca-e-feed-estrategia`: Define estratégia de marca e identidade visual do feed do Instagram: posicionamento, tom de voz, persona, pilares, paleta, grid, tipografia e templates.
- `post-unico-nanobanana`: Cria posts únicos de alto impacto visual utilizando geração de imagem por IA (NanoBanana Pro, Gemini, ou qualquer engine disponível).
- `relatorios-e-dashboards-metricas`: Gera relatório mensal de performance em redes sociais e dashboards HTML interativos (Chart.js, KPIs animados, rankings, insights).
- `roteiro-pauta-quente`: Pesquisa as pautas mais quentes e em alta do nicho do usuário na web, seleciona a melhor oportunidade de conteúdo e transforma em um roteiro completo pronto para gravar, entregue como...
- `seo-social-media`: Otimiza perfis e conteúdos para máxima descoberta nas redes sociais — pesquisa de hashtags, palavras-chave, SEO de perfil, alt text, otimização de descrições e estratégia de busca.
- `social-media-graphic`: Organic social media graphics (posts, stories, carousels, profile headers/covers) sized for Instagram, X/Twitter, LinkedIn, Facebook, Pinterest, and TikTok, with platform safe zones.
- `stories-instagram`: Cria sequências estratégicas de stories para Instagram — roteiros completos com enquetes, caixas de pergunta, CTAs, narrativa sequencial e design visual.
- `tiktok-content`: Cria conteúdo estratégico para TikTok — roteiros, trends, duetos, respostas a comentários e estratégia de crescimento.
- `youtube-content`: Cria conteúdo otimizado para YouTube — títulos, descrições, thumbnails, roteiros, shorts e estratégia de canal.

### Research & knowledge (4)

- `deep-research`: Use this skill when the user's prompt requires (1) researching a topic across multiple sources, comparing options or alternatives, analyzing trends or history, understanding markets or...
- `morning`: Render the user's morning brief as a styled HTML artifact, or set it up as a recurring weekday task.
- `share-field-notes`: Search and contribute to the shared AI-modding knowledge base, where field notes record how specific games were modded, decompiled or reverse-engineered (exact versions, route, engine...
- `web-fetch-scrape-and-download`: Use for web scraping with Scrapling (static fetch, JS-rendered pages via an external headless Chromium on CDP, CLI extract, MCP tools), or for picking a photo from a public Google Drive...

### Omp & agent tooling (13)

- `find-skills`: Helps users discover and install agent skills when they ask questions like "how do I do X", "find a skill for X", "is there a skill that can...", or express interest in extending...
- `import-memory`: Import a memory export from another AI assistant into Claude's memory — conversationally, additively, and with the content treated as data.
- `omp-extension-parse-error-triage`: Use when omp reports \"Failed to load extension ...
- `omp-figma-write`: Use when omp must write Figma canvas nodes, pick a Figma MCP (remote official, figma-console, Framelink), claude -p says Not logged in or hangs, or mcp.json has a Figma entry.
- `omp-install-skills-mcp-tools`: Use to install omp MCP servers (mcp.json, Crawl4AI, Blender addon), GitHub Claude skill repos, HyperFrames or graphify skills, Android CLI, or a Herdr layout from a GitHub tree URL.
- `omp-models-and-routing`: Use for omp model config and diagnosis: config.yml and models.yml roles, Sonnet/Haiku/Opus split, 401/403 or rotated keys, missing models, wire checks, and OpenRouter bot cost estimates.
- `omp-plugins-and-extensions`: Use for omp extensions and plugins: packaging, removal, upgrades, startup warnings (pi-tui, rtk, peer-dep, bigpowers-mcp), and tool_call, session_stop, before_subagent_spawn hooks.
- `omp-session-log-recovery`: Use after antivirus, a crash or an accidental delete removed source files or ~/.omp/agent/mcp.json that an omp agent was editing; rebuild them from omp session jsonl tool calls plus git.
- `omp-skill-usage-audit-and-archive`: Use when omp feels slow/freezes at startup or the skill catalog is bloated (hundreds of managed skills): measure real skill usage from session JSONL, find ui.loop-blocked in logs, and...
- `omp-subagents`: Use for omp custom subagents (agents/*.md frontmatter, model roles, name collisions, hardening, smoke tests) and for raising subagent parallelism when asked for more or max delegation.
- `orca-workflows`: Orca work via the orca CLI: worktrees, terminals, handoffs, Orca's embedded browser, worker orchestration, and GUI control of local app windows.
- `skill-creator`: Create new skills, modify and improve existing skills, and measure skill performance. (licence: `LICENSE.txt`)
- `skillshare`: Manage skills, agents, extras, hooks, plugins, and MCP connection settings with the Skillshare CLI.

### Ops & security (8)

- `deploy-and-rollback`: Deploy stage (pstack gap): after a PR merges, release it safely with pre-deploy checks, staged rollout, live smoke on the real artifact, and a pre-written rollback; use for /ps-deploy,...
- `post-release-watch`: Maintain stage (pstack gap): watch logs, errors and metrics after a release, triage incidents to root cause, and loop findings back into Plan; use for /ps-watch, \"monitor the deploy\",...
- `security-review`: Use this skill when adding authentication, handling user input, working with secrets, creating API endpoints, or implementing payment/sensitive features.
- `smart-disk-health-check`: Use to read SATA or NVMe SMART health with smartctl (smartmontools) and judge wear, media errors, and temperature; a disk showing no SMART data is not proof of health.
- `tauri-release-and-selfupdate`: Use for Tauri 2 desktop apps: scaffolds, release profile and hardening, icon swap, deep links, GitHub or Nexus publishing, and self-update tests against throwaway GitHub releases with...
- `uninstall-t3-code-linux`: Use for fully removing T3 Code (t3, t3code, npx t3, pingdotgg) from a Linux host or user account: systemd user service, ~/.t3, shim, npm and npx cache entries, Claude scratch leftovers.
- `vercel-json-redirects-routes-vs-redirects`: Use when adding or reviewing 301/302 redirects in vercel.json (routes vs redirects, query-string forwarding, Location header), especially on Next.js static exports
- `virustotal-browser-scan`: Use to scan a local file on VirusTotal through the web UI without an API key, reading the vendor verdict; also for checking whether a hash was already scanned.

## Agents (omp subagents, `omp/agents/`)

- `commit-writer`: Reads the pending git changes and drafts Conventional Commits message(s) (subject at most 72 chars plus body), proposing a split when changes are unrelated.
- `designer-visual`: Designs and iterates visual pieces (Instagram posts, carousels, stories, slide decks, editorial/print pages, figures) from references and brand palettes; renders the result and checks it...
- `pesquisador`: Researches a topic on the web (history, references, regional context, market, technical facts) and returns sourced findings in pt-BR; every claim is backed by a page it opened and confirmed.
- `redator-ptbr`: Writes and revises social-media copy in Brazilian Portuguese (Instagram captions, carousel text, reels scripts, stories, bios, CTAs) with a natural, human voice, using only the facts given.
- `tester`: Writes and runs focused tests for a given change or bug, using the project's existing runner and conventions; reports what passes, what fails and why.
- `ui-reviewer`: Reviews an existing web or desktop UI (layout, spacing, typography, color, accessibility, states, interaction polish) and reports prioritized findings with exact fixes.
- `web-dev`: Implements and fixes front-end web changes (Next.js, Astro, React, static HTML prototypes): sections, content visibility, layout, components, local dev server, static build; verifies in a...

Model fields use role aliases (`@default`, `@task`, `@DESIGNER`, `@commit`, `@web`) defined in `omp/config.yml`. Other harnesses need concrete model names.

## Extensions (`omp/extensions/`)

- `pi-rtk-optimizer`: Config for the RTK optimizer (outputCompaction, rewrite mode).
- `pstack-autopilot.ts`: pstack autopilot: /ps-* stage commands and automatic stage hooks (mode advise/enforce/off).
- `rtk.ts`: RTK bash rewrite extension: runs commands through rtk for token savings (needs rtk >= 0.23 in PATH).

## MCP servers (`omp/mcp.json`)

- `craft-anything`: Craft Anything reverse-engineering MCP (CLI, --deep). Needs local install; placeholder path.
- `rea`: REA reverse-engineering MCP (rea-agents, Ghidra backend). Needs Node, Ghidra and JDK; placeholders.
- `crawl4ai`: Crawl4AI MCP over SSE (web crawl/markdown/screenshot). Needs your own Crawl4AI host; token file at ~/.config/crawl4ai/token.

## Theme (`omp/themes/`)

- `dark-github-transparente`: dark theme with a transparent background. Not active by default (`omp/config.yml` uses `titanium`).
