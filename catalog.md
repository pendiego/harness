# Catalog

Everything this repo can install. `SETUP.md` tells the agent how to use it. Counts: 75 skills, 7 agents, 3 extensions, 3 MCP servers, 1 theme.

Origin: `skills` and `managed-skills` were two folders of one library; both are merged here. `LICENSE` marks skills that ship a third-party license file.

## Skills

### Frontend & design (17)

- `apple-design`: Apple's approach to interface design and fluid, physical motion, translated for the web.
- `ask-sonner`: Guide to Sonner, the React toast library — install and wire up the Toaster, pick the right toast() call, promise and loading toasts, updating, dismissing and persisting toasts, styling,...
- `better-layout`: Layout structure for web interfaces.
- `better-ui`: Design engineering principles for making interfaces feel polished.
- `break-ui`: Try to break a piece of UI by feeding it worst-case data — long names, unbreakable emails, one-letter names, missing fields, huge counts, zero items, long labels, non-Latin text, emoji,...
- `design-taste-frontend`: Anti-slop frontend skill for landing pages, portfolios, and redesigns.
- `graphic-design-and-image-gen`: Graphic design and AI image generation with Gemini 3.1 Flash: one-off visuals, custom sizes, exact-size exports, HTML overlays.
- `image-to-code`: Elite website image-to-code skill for Codex.
- `imagegen-frontend-direction`: Image art direction before building: AI-generated website section images (web) and mobile app screen mockups (iOS/Android).
- `impeccable`: Use when the user wants to design, redesign, shape, critique, audit, polish, simplify, harden, animate, or otherwise improve a frontend interface: websites, landing pages, dashb...
- `learn-taste`: Turn a session's design corrections into rules, with their why, in DESIGN.md, a project skill, or a lint check.
- `libraries-dev`: Use the Libraries.dev UI effect libraries and on-device models correctly and find where they fit in a project.
- `pick-ui-library`: Pick the library for a frontend task from a curated list — primitives, toasts, drawers, command menus, OTP, numbers, charts, virtualization, drag and drop, state, styling.
- `prototype`: Build multiple genuinely different versions of a UI piece you describe, rendered behind a visual picker so you can flip through them live and promote the one that feels right.
- `unslop`: Turns vibecoded, AI-looking UI into a designed interface with its own character.
- `web-typography-guide`: Web typography: type scales, font pairing, headings, line-height, measure, clamp() sizing, variable fonts, font loading, wrapping, truncation, underlines, iOS input zoom.
- `web-ui-review-checklist`: Review UI code or pages against the Vercel Web Interface Guidelines (fetched live) with terse file:line findings.

### Motion & animation (18)

- `animate`: Build an animation from scratch, making the decisions in the order that determines whether it feels right — should it animate at all, what purpose, which tool, which properties,...
- `animate-expo`: Build animations in React Native and Expo, making the decisions in the order that determines whether they feel right — should it animate, which thread it runs on, which properties, spring...
- `animation-audit`: Use to find missing UI motion, review animation diffs, remove over-animation, or plan animation fixes (easing, duration, origin, reduced-motion); not for building new motion features.
- `animation-performance`: Keep web animations inside the frame budget — animate composite-only properties, keep motion off the main thread when the page is busy, and find the cause when an animation drop...
- `animation-vocabulary`: Reverse-lookup glossary that turns a vague description of a web animation or motion effect into its exact term ("the bouncy thing when a popover opens" → Pop in; "the iOS rubber...
- `ask-emil`: Ask which skill or flow fits your situation.
- `choreograph`: Coordinate several elements that animate together — decide what moves, in what order, how much they overlap, and what stays still — so a group reads as one intentional motion in...
- `deterministic-site-capture-for-video`: Record a real website frame-by-frame (exact 30 fps, real mouse/hover/View Transitions, real slow motion) in headless Chrome for HyperFrames demo videos and vertical reels with a synced...
- `emil-design-eng`: Emil Kowalski's design-engineering philosophy for UI polish, component design, animation decisions, and the invisible details that make software feel great.
- `find-animation-opportunities`: Search a codebase or UI for places that don't animate but should, and reject everything that shouldn't.
- `gestures`: Build drag, swipe, and sheet interactions that track the finger 1:1 and stay interruptible.
- `improve-animations`: Survey a codebase's animation and motion code as a senior motion advisor, then produce a prioritized audit and self-contained implementation plans for other agents (or cheaper m...
- `remove-animations`: Find the animations an interface doesn't need and remove them — motion on keyboard actions, high-frequency surfaces, functional data, and decoration with no purpose — then clean...
- `review-animations`: Reviews animation and motion code against a high craft bar derived from Emil Kowalski's design engineering philosophy.
- `transitions-agent`: Scan a codebase for missing, janky, or inconsistent UI motion and fix it with transitions.dev recipes.
- `transitions-dev`: Production-ready CSS transitions for web apps. (licence: `LICENSE.txt`)
- `transitions-polish`: Polish and refine existing motion against the transitions.dev motion-token scale — duration, distance, scale, blur, and easing — plus the rules for WHEN each token applies (open/close... (licence: `LICENSE.txt`)
- `web-motion-playbook`: Use for web UI motion: building one animation (gate, easing, duration, springs), choreographing several elements, fixing dropped frames or jank, or naming an effect.

### Mobile & web polish (1)

- `mobile-native`: Make a web app feel native on a phone — the small CSS and meta-tag fixes that separate "a website in a browser" from something that feels installed.

### Video & media (2)

- `hyperframes`: Read first to make, edit, animate or render any video with HyperFrames (HTML rendered to video), including launch films, explainers, music videos, charts, maps, vertical clips, title cards,...
- `video-reels-pipeline`: Use for short-form reel editing end to end (faster-whisper, beat and SFX timing, loudness, HyperFrames render settings), HyperFrames render gotchas, or shrinking UI MP4s before git or Pages.

### Games & mods (4)

- `3d-pipeline-guide`: Use for Blender and bpy/bmesh procedural modeling, rigging, UV/PBR texturing, animation principles, LOD/texture optimization, Unity/Omniverse import, VRM/VRoid avatars.
- `cross-game-mod-mashups`: Use to combine two games or bring one game's enemy, mechanic or world into another: passthrough mods, porting content, embedded decomps, reimplemented guest rules.
- `mod-any-game`: Mod a PC game the user owns, taking an idea to working in the real game and recorded.
- `port-a-mod`: Port an existing mod to a newer game version or another mod loader while keeping its behaviour, values and quirks.

### Reverse engineering (2)

- `game-reverse-engineering-tools`: Game modding reverse engineering: decompile .NET (ILSpy), IL2CPP (Cpp2IL, Il2CppDumper), Java, native code via Ghidra/IDA MCP; dump assets and formats; live memory; RenderDoc.
- `omp-re-stack-ghidra-rea-craft-anything`: Use for installing or repairing Ghidra, REA (rea-agents) and Craft Anything as MCP servers in omp on Linux x64, their CLIs in the shell, or omp as Craft Anything's ACP builder; not for...

### Engineering workflow (3)

- `git-history-and-repo-ops`: Use for git sync and [gone] branch pruning, GH007 private-email push rejections, publishing a folder to a new GitHub repo, importing a repo subdir with history, or shrinking repo history.
- `graphify-omp-pipeline`: Use to install graphify (graphifyy) for omp, apply it to a repo, or run the full /graphify pipeline (code + docs + images) from omp on Linux: AGENTS.md wiring, git hooks, guard plugin,...
- `write-swift`: How to write modern Swift well — modeling with value types, Swift 6 data-race safety and approachable concurrency (@concurrent, main-actor-by-default, actors, task groups), protocols and...

### Browser & QA (6)

- `artifact-emulator`: See a page, slide deck or design canvas artifact you made, close to how a person will see it: open its files in the real artifact viewer inside this cloud session, then screenshot it and... (licence: `LICENSE.txt`)
- `browser-qa-harness`: Use for headless browser QA of UI via the omp browser tool: static-export checks, Tab-focus audits, localhost vs 127.0.0.1 refusals, HTML or markdown to PNG or A4 PDF, README rendering.
- `built-in-browser`: Read this skill before the first step that uses the built-in browser, the browser pane inside the Claude desktop app (also called the in-app browser, the browser pane, Claude's browser, or... (licence: `LICENSE.txt`)
- `chrome-browser`: Read this skill before the first step that uses Claude in Chrome, the browser extension whose tools are named mcp__claude-in-chrome__* (also called Chrome, the browser extension, or the... (licence: `LICENSE.txt`)
- `computer-use`: Read this skill before the first step of any request to do something in an app on the person's own computer (Notes, Finder, System Settings, any desktop app), to look at their screen, or... (licence: `LICENSE.txt`)
- `wcag-sweep-static-prototype`: Use for WCAG 2.2 AA sweeps of static web prototypes in headless WebKit (axe per state, 1.4.10/1.4.12 at 320px, non-text contrast, focus return) and writing an a11y handoff with...

### Writing & docs (7)

- `docs`: docs (editable docs people share and comment on; the default for any document, named as a doc or not: a document, report, proposal, resume, cover letter, letter, contract, policy, form,...
- `docx`: Use this skill whenever the user wants to create, read, edit, or manipulate Word documents (.docx) or Word templates (.dotx). (licence: `LICENSE.txt`)
- `escrita-humanizada`: Humaniza TODA escrita gerada pelo agente — remove padrões de IA (em dashes, emojis genéricos, formalidade excessiva), normaliza o tom para o público brasileiro (natural, sutil, profissional...
- `google-workspace`: Read this before the first Google Drive, Docs, Sheets or Slides connector call whenever the task creates or changes a Google file.
- `pdf`: Use this skill whenever the user wants to do anything with PDF files. (licence: `LICENSE.txt`)
- `pptx`: Use this skill any time a .pptx or .potx file is involved in any way — as input, output, or both. (licence: `LICENSE.txt`)
- `xlsx`: Use this skill any time a spreadsheet file is the primary input or output. (licence: `LICENSE.txt`)

### Social media (pt-BR) (4)

- `calendario-e-campanhas-sociais`: Cria calendário editorial e campanhas em redes sociais (semanal, quinzenal ou mensal; lançamentos, promoções, Black Friday) com pilares, formatos, datas e cronograma.
- `hooks-magneticos`: Gera hooks magnéticos divididos por intenção estratégica (atração, autoridade, conexão e venda) para qualquer tema de conteúdo.
- `relatorios-e-dashboards-metricas`: Gera relatório mensal de performance em redes sociais e dashboards HTML interativos (Chart.js, KPIs animados, rankings, insights).
- `social-media-graphic`: Organic social media graphics (posts, stories, carousels, profile headers/covers) sized for Instagram, X/Twitter, LinkedIn, Facebook, Pinterest, and TikTok, with platform safe zones.

### Research & knowledge (2)

- `deep-research`: Use this skill when the user's prompt requires (1) researching a topic across multiple sources, comparing options or alternatives, analyzing trends or history, understanding markets or...
- `morning`: Render the user's morning brief as a styled HTML artifact, or set it up as a recurring weekday task.

### Omp & agent tooling (9)

- `import-memory`: Import a memory export from another AI assistant into Claude's memory — conversationally, additively, and with the content treated as data.
- `omp-figma-write`: Use when omp must write Figma canvas nodes, pick a Figma MCP (remote official, figma-console, Framelink), claude -p says Not logged in or hangs, or mcp.json has a Figma entry.
- `omp-install-skills-mcp-tools`: Use to install omp MCP servers (mcp.json, Crawl4AI, Blender addon), GitHub Claude skill repos, HyperFrames or graphify skills, Android CLI, or a Herdr layout from a GitHub tree URL.
- `omp-models-and-routing`: Use for omp model config and diagnosis: config.yml and models.yml roles, Sonnet/Haiku/Opus split, 401/403 or rotated keys, missing models, wire checks, and OpenRouter bot cost estimates.
- `omp-plugins-and-extensions`: Use for omp extensions and plugins: packaging, removal, upgrades, startup warnings (pi-tui, rtk, peer-dep, bigpowers-mcp), and tool_call, session_stop, before_subagent_spawn hooks.
- `omp-session-log-recovery`: Use after antivirus, a crash or an accidental delete removed source files or ~/.omp/agent/mcp.json that an omp agent was editing; rebuild them from omp session jsonl tool calls plus git.
- `omp-skill-usage-audit-and-archive`: Use when omp feels slow/freezes at startup or the skill catalog is bloated (hundreds of managed skills): measure real skill usage from session JSONL, find ui.loop-blocked in logs, and...
- `omp-subagents`: Use for omp custom subagents (agents/*.md frontmatter, model roles, name collisions, hardening, smoke tests) and for raising subagent parallelism when asked for more or max delegation.
- `skill-creator`: Create new skills, modify and improve existing skills, and measure skill performance. (licence: `LICENSE.txt`)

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
