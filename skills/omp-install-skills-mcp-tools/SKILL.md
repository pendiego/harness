---
name: omp-install-skills-mcp-tools
description: "Use to install omp MCP servers (mcp.json, Crawl4AI, Blender addon), GitHub Claude skill repos, HyperFrames or graphify skills, Android CLI, or a Herdr layout from a GitHub tree URL."
x-omp-provenance:
  generator: manage_skill
  updated: 2026-11-29T23:35:15.184Z
  sessions:
    - 01a229a7-c25c-713c-a1a7-5655a6d5d95e
  projects:
    - /tmp
---

# Install omp skills, MCP servers and tools

Merged from: omp-install-mcp-servers omp-install-skills-and-tools herdr-install-layout-from-github. Each section below keeps one source skill in full.

## Source: omp-install-mcp-servers


### Install MCP servers into omp

omp loads MCP servers only at startup. Restart omp after every mcp.json change. Do not claim a new server works until a new session shows it.

#### Generic procedure (npm-distributed servers)
1. Read `~/.omp/agent/mcp.json`. The server may already be registered by an earlier `npx <pkg> setup`. That leaves a path into the npx cache (`.../_npx/<hash>/node_modules/...`), which is temporary and can be wiped. Replace it.
2. Install globally: `npm install --global <pkg>`. Root: `npm root -g`.
3. Verify the entry script exists (e.g. `<root>/<pkg>/scripts/<x>.mjs`).
4. Point `args` at the global path. Keep `"type":"stdio"` and the absolute node binary as `command`.
5. Packages often ship a `setup` command that only lists some agents. omp is usually NOT on that list: edit mcp.json by hand.
6. npm may block install scripts (e.g. `frida`). Only matters for features that need them: allow with `npm i -g --allow-scripts=<name> <pkg>`.
7. Read the file immediately before `edit` to get the hashline tag.
8. Update later: `npm i -g <pkg>@latest` or the package's own `update` command.
- Native analysis features may need external tools (Hopper, Ghidra, IDA). JS/Electron analysis works without.

#### Crawl4AI: library/CLI (all platforms)
- `uv tool install crawl4ai`, then `crawl4ai-setup` (installs the Patchright browser and local DB: long, run it in the background and wait, do not poll). Gives `crwl`, `crawl4ai-setup`, `crawl4ai-doctor`.
- Smoke: `crwl https://example.com -o markdown`.
- Hide the cloud banner: `CRAWL4AI_NO_CLOUD_NOTICE=1`.
- Check tools first: `uv --version`, `docker --version`.

#### Crawl4AI MCP: choose one
- **Cloud:** needs a key `CRAWL4AI_KEY` from crawl4ai.com. In mcp.json add an http server `https://api.crawl4ai.com/mcp` with `Authorization: Bearer <key>`.
- **Self-hosted, no Docker, no cloud key:** the server is FastAPI + `mcp` in `deploy/docker/` (`server.py`, `mcp_bridge.py`), SSE endpoint `/mcp/sse`.
  1. `git clone --depth 1 https://github.com/unclecode/crawl4ai ~/c4ai-server/repo`
  2. `uv venv --python 3.12 ~/c4ai-server/venv`; `uv pip install --python <venv python> crawl4ai -r repo/deploy/docker/requirements.txt` (Linux venv python: `venv/bin/python`).
  3. Generate a random token, store it in `~/c4ai-server/token.txt`, and export `CRAWL4AI_API_TOKEN`.
  4. From `repo/deploy/docker`: `python -m uvicorn server:app --host 127.0.0.1 --port 11235`, with `PYTHONUTF8=1` (REQUIRED: config.yml is otherwise read as cp1252 and crashes) and `CRAWL4AI_NO_CLOUD_NOTICE=1`. Run it detached (`nohup ... > log 2>&1 &`), logging to a file.
  5. Redis absent = only a warning in the log.
  6. mcp.json: `{"type":"sse","url":"http://127.0.0.1:11235/mcp/sse","headers":{"Authorization":"Bearer <token>"}}`
  7. Verify with `mcp.client.sse.sse_client` + `ClientSession` from the venv: `list_tools` gives md, html, screenshot, pdf, execute_js, crawl, ask. Call `md` with `{"url": ..., "f": "fit"}`.
  8. The server does not autostart on boot. Offer a login service (systemd user unit on Linux) if asked.
- Verify upstream before telling the user a feature needs Docker or a cloud key.
- Capturing child output: redirect to a file and read it. `capture_output` returned None in an eval kernel.
- Do not register an MCP entry without a key.

#### Blender via official Blender Lab addon
- **Trap:** `uvx blender-mcp` on PyPI is the third-party `mcp-for-blender` (ahujasid). It sends `{"type": <command>}` and is NOT compatible with the official addon.
- Check which addon is installed: the official one lives in the extensions dir under `lab_blender_org/mcp` (Blender >= 5.1). Windows: `%APPDATA%\Blender Foundation\Blender\<ver>\extensions\lab_blender_org\mcp`. Linux: `~/.config/blender/<ver>/extensions/lab_blender_org/mcp` (path unverified).
- mcp.json entry (official server):
  ```json
  "blender": {
    "type": "stdio",
    "command": "uvx",
    "args": ["--from", "git+https://projects.blender.org/lab/blender_mcp.git#subdirectory=mcp", "blender-mcp"],
    "timeout": 120000
  }
  ```
  Use the full path to `uvx` if omp's PATH lacks it. First run builds from git (~110 s). Needs git and uv. Check with `blender-mcp --help`.
- Addon side: Preferences > Add-ons > MCP > Start MCP Server (127.0.0.1:9876). Check the port is open (Linux: `nc -z 127.0.0.1 9876`).
- Direct protocol smoke test, no MCP needed. The official addon takes null-byte-delimited JSON, only `type: "execute"`, requires boolean `strict_json`, and the code sets `result`:
  ```python
  s.sendall(json.dumps({'type':'execute','code':'import bpy\nresult=bpy.app.version_string','strict_json':True}).encode()+b'\0')
  ```
  Without the trailing `\0` the addon never replies, which looks like a timeout.
- The addon runs LLM-generated code through `exec()` with no sandbox: warn the user and have them save work first.
- projects.blender.org wiki/releases pages may return 403 to fetch; use web_search for setup steps.

## Source: omp-install-skills-and-tools


### Install skills and CLI tools for omp

#### Claude Code skill/plugin repo from GitHub
1. Read the repo README. Locate `skills/<name>/SKILL.md`. `/plugin install` marketplace steps do NOT apply to omp.
2. Copy only the skill folder as a plain user skill:
   `git clone --depth 1 <repo> "$TMP/x" && mkdir -p ~/.omp/agent/skills && cp -r "$TMP/x/skills/<name>" ~/.omp/agent/skills/<name>; rm -rf "$TMP/x"`
   Hooks and `.claude-plugin` files are left out: say so to the user.
3. The skill appears only in a NEW omp session. Tell the user to restart.
4. Dependencies: check `<tool> --version` first. Windows: `winget install --id <Id> --exact --silent --accept-package-agreements --accept-source-agreements` (timeout ~900 s). Linux: use the distro package manager or the upstream installer. Example for claude-video `watch`: ffmpeg, yt-dlp, deno (Python 3.10+ needed).
- Gotchas:
  - winget/installers change PATH only for new shells: the current omp session won't see new commands. Verify by resolving against the registry PATH rather than the live shell.
  - winget exit code 43 on an already-installed dependency is harmless. yt-dlp pulls a second ffmpeg; also harmless.
  - Do not run a skill's `setup.py` through the omp python eval kernel: it hung and killed the kernel. Use bash, after restart so PATH is fresh.
  - PowerShell `-Command` with `$var` inside bash double quotes gets mangled: use a script file or single quotes.

#### HyperFrames skills (global for omp)
1. Read upstream `heygen-com/hyperframes` README and `skills/hyperframes/references/skill-lifecycle.md`. Confirm the current core set and commands.
2. Check Node.js (upstream requires 22+) and FFmpeg (needed for local rendering).
3. Install the router globally: `npx --yes skills add heygen-com/hyperframes --skill hyperframes -g -a codex -y --json`. Restricting `-a` avoids installer failures from other agents that reject global installs (observed: PromptScript). omp discovers `~/.agents/skills`.
4. `npx --yes hyperframes skills update --json` installs/refreshes the core set. Specialized workflows stay on demand.
5. `npx --yes hyperframes skills check --json`: verify `coreMissing: 0`, `outdated: 0`. Router at `~/.agents/skills/hyperframes/SKILL.md`.
6. If FFmpeg is missing, say so: skill install succeeded, but local rendering needs FFmpeg. Install extra runtime deps only on request.
- Do not use `npx skills add ... --all` unless every published skill is wanted. `npx hyperframes skills update <workflow>` installs one specialized workflow.

#### graphify (graphifyy) CLI, skill and guard plugin
graphify has no `--platform omp`: use the `pi` platform and copy the result.
1. `uv tool upgrade graphifyy` (or `uv tool install graphifyy`). Use uv, not pipx.
   - If `uv tool install` says "already installed" but the `graphify` binary is missing (only `graphify-mcp` present): `uv tool install --reinstall graphifyy`.
   - omp bash PATH may lack `~/.local/bin`: call the binary by full path. `uv tool update-shell` fixes normal terminals.
2. `graphify install --platform pi` writes `~/.pi/agent/skills/graphify` (SKILL.md, references, .graphify_version).
3. Copy it: `rm -rf ~/.omp/agent/skills/graphify; mkdir -p ~/.omp/agent/skills && cp -r ~/.pi/agent/skills/graphify ~/.omp/agent/skills/`. Verify with the glob tool if `ls` is unavailable in the shell.
4. Guard plugin: `graphify pi guard path` prints the package dir (index.ts + package.json inside the uv tool venv). Install with forward slashes: `omp plugin install "<that path>"`. Backslashes fail with "package.json not found". Result: "Linked graphify-pi".
5. Do NOT run `graphify pi guard install` unless Pi itself is on PATH (it errors "install Pi first").
6. Restart omp; then `/graphify .`. Refresh an existing graph with `graphify update .`.
- The plugin path embeds the Python version and venv: after upgrading graphify or Python, redo step 4.
- Running graphify on a repo under omp: see skill graphify-on-linux-omp.

#### skillshare source repo
- Source: `skillshare init --remote <repo-url> --no-copy --all-targets --no-skill`. Run with `--dry-run` first. Skills go to the skillshare config dir and targets link in merge mode. Same-name local skills are kept. Only `sync --force` replaces them: destructive, ask first.
- Verify with `skillshare status`.
- A GitHub repo page may 404 in the web reader while `git clone` works. Check with `git ls-remote` or a clone.
- Windows install (official `install.ps1` fails on PowerShell 5 at `Expand-Archive`): download `skillshare_<ver>_windows_amd64.zip` from the releases page of `runkids/skillshare` and extract the exe with .NET `ZipFileExtensions`. Put it on the User PATH and also copy it to `~/.local/bin/`, because a running GUI app (Herdr) may not see the new PATH and its panel shows "skillshare: command not found". Linux: use the release tarball or `go install` (not tested here).

#### Android CLI (Google `android` command)
- Does not require Android Studio. Docs: `https://developer.android.com/tools/agents/android-cli.md.txt` and the download page `.../android-cli/download.md.txt`. The plain `/tools/agents` page reports "device not supported" to readers: use the `.md.txt` pages.
- Windows install (verified from omp bash): `cd "$TEMP" && curl -fsSL https://dl.google.com/android/cli/latest/windows_x86_64/install.cmd -o i.cmd`, inspect it, then `cmd.exe /c i.cmd`. The one-liner with `%TEMP%` fails under bash quoting (curl error 23). The script adds to the user PATH. Binary: `C:\Users\<user>\AppData\AndroidCLI\android.exe` (verify `-V`). Winget alternative: `winget install --id Google.AndroidCLI`.
- Linux installer: not verified here; check the download page.
- After install: `android update`, `android init` (installs the agent skill), `android sdk list`, `android info`.
- Unverified: whether it installs a JDK. Check `android sdk list` / `android info` before telling the user.

## Source: herdr-install-layout-from-github


0. Precondition: `command -v herdr-app` must succeed. Layouts/mods are a Herdr DESKTOP app (`herdr-app`) feature, home `~/.config/herdr-app`. The terminal `herdr` CLI (e.g. 0.9.5 in `~/.local/bin` on the Linux VPS, headless, no DISPLAY) has no layouts or mods. If only `herdr` exists and `~/.config/herdr-app/` is absent, do NOT install (files would load nowhere; installer may also touch Claude Code settings): report and ask which machine has the desktop app.
1. Read ~/.config/herdr-app/AGENTS.md (first 300 lines cover layouts) and the package README/RECIPE.md (raw.githubusercontent.com URL).
2. Check `ls ~/.config/herdr-app/layouts ~/.config/herdr-app/mods` for name clashes; never overwrite an existing same-name mod/layout (rename or update instead).
3. Fetch with sparse clone (cwd resets between bash calls, so use absolute paths like $TEMP/clone, and cd inside every command):
   `git clone -q --depth 1 --filter=blob:none --sparse <repo> <dir> && cd <dir> && git sparse-checkout set <subpath>`
4. Skim mod JS for hardcoded URLs (`grep -ohE "https?://..."`) before copying.
5. Copy `mods/<name>/` to ~/.config/herdr-app/mods/ and `layouts/<name>.json` + preview png to ~/.config/herdr-app/layouts/. If the package ships its own `install.sh`/`install.ps1` (e.g. herunan/herdr-over9k: `sh install.sh [--home DIR] [--no-claude] [--yes]`, merges keys.json, may edit Claude Code settings), prefer it; pass `--no-claude` unless the user wants Claude hooks.
6. Verify: `herdr-app check ~/.config/herdr-app/mods/<name>`; `herdr-app do layout.switch '{"name":"<layout>"}'` (returns ok even if layout is missing, so confirm the file exists); then `herdr-app shot $TEMP/x.png` and view it: check prints pass even when the panel shows runtime errors (e.g. missing CLI the mod shells out to, like `skillshare`). Windows `ls` can't glob `*.error`; use `ls dir | grep error`.
7. Delete the temp clone and screenshot.

Gotchas:
- The `read` tool may 404 on a GitHub repo root that is public; confirm with `git ls-remote <url>` before concluding it's private.
- A repo URL without a /tree/ path (e.g. a skills library) may not be a Herdr package: list its files for layouts/ or mods/ before installing, and ask the user if none.
- Mods like skillshare need their CLI installed on the machine; report that after the visual check.
