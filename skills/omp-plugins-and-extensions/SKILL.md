---
name: omp-plugins-and-extensions
description: "Use for omp extensions and plugins: packaging, removal, upgrades, startup warnings (pi-tui, rtk, peer-dep, bigpowers-mcp), and tool_call, session_stop, before_subagent_spawn hooks."
---

# omp plugins and extensions

Merged from: omp-plugin-lifecycle omp-plugin-startup-fixes omp-extension-hooks. Each section below keeps one source skill in full.

## Source: omp-plugin-lifecycle


### omp plugins: package, remove, upgrade

#### Two install mechanisms (check both before deciding what "remove X" means)
- **A. Loose extension file:** `~/.omp/agent/extensions/*.ts` (or a directory there). Auto-loaded by directory scan, no registry entry. Moving the file out is the whole uninstall.
- **B. npm or linked plugin:** listed in `~/.omp/plugins/omp-plugins.lock.json` and `~/.omp/plugins/node_modules/<name>`. A `omp plugin link` install is a SYMLINK to a source repo and does not appear in `~/.omp/plugins/package.json`.

#### Package a loose extension as a plugin (verified omp 18.2.9)
- Plugins are npm packages with an `omp.extensions` key in `package.json`. A bare `.omp-plugin/plugin.json` alone gives `No omp/pi manifest (not an omp plugin)` in `omp plugin doctor`.
- Minimal `package.json`:
  ```json
  {
    "name": "omp-<thing>",
    "version": "0.1.0",
    "type": "module",
    "license": "MIT",
    "omp": { "extensions": ["./extensions/<thing>.ts"] },
    "peerDependencies": { "@oh-my-pi/pi-coding-agent": "^18.0.0" }
  }
  ```
- Entry path points at the clean `.ts` only. Never ship `*.bak`.
- Layout: `extensions/<thing>.ts`, `package.json`, `README.md`, `LICENSE`, `.gitignore` (`node_modules/`), any shipped default config beside the extension.
- Paths: never hardcode `~/.omp/agent/` for config or logs. Resolve `OMP_PLUGIN_ROOT` / `PLUGIN_DATA` when set, else `join(homedir(), ".omp", "agent", ...)`. With no user config file, fall back to `DEFAULT_CONFIG` and to a bundled default JSON found via `dirname(fileURLToPath(import.meta.url))`. The user file wins.
- Verify:
  1. `bun build --no-bundle extensions/<thing>.ts --outfile /tmp/x.js`
  2. Parse `package.json` and the default JSON with node.
  3. `omp plugin link <dir>` then `omp plugin doctor`: expect `✔ plugin:<name>` with 0 warnings.
  4. Smoke test in the real TUI through a PTY hub (`hub start name=... application=omp args=["--no-session"] pty=true`), send `/<command> test ...`, read with `hub logs grep=...`, stop the hub after.
  5. While the plugin is linked, move `~/.omp/agent/extensions/<thing>.ts` aside to avoid double registration. Diff the plugin copy against the original: only the config-fallback delta should differ. Watch for lost constants.

#### Remove an extension or plugin
1. Inventory: `ls -A ~/.omp/agent/extensions/`; `find ~/.omp -iname "*<name>*" -not -path "*/logs/*" -not -path "*/sessions/*"`; `grep -in "<name>" ~/.omp/agent/*.yml ~/.omp/agent/*.json ~/.omp/plugins/*.json`.
2. Separate the plugin from omp core features that share the name. Example: for jev-router, `modelRoles.judge` and `magicKeywords.jevify` are core: keep them unless asked. Grep the plugin source to confirm what it owns.
3. Uninstall:
   - A: `mv` the file to a backup dir.
   - B: `omp plugin uninstall <name> --dry-run`, then without `--dry-run`. It drops the symlink and lock entry and leaves the linked source repo alone.
4. Side artifacts are NOT removed by uninstall: config `~/.omp/agent/<name>.json` (+ `.bak-*`), logs such as `jev-evals.jsonl`, `__pycache__`, model/provider registrations in `~/.omp/agent/models.yml`. Move them into `~/.omp/agent/backups/<name>-removed-YYYYMMDD/` rather than `rm`. If `models.yml` holds only this plugin's provider, move the whole file; otherwise edit out the provider and keep a `.bak`. First confirm no `modelRoles` or `fallbackChains` entry points at it.
5. Check autostart of backing services: `systemctl --user list-units --all | grep -i <name>`, `docker ps -a`, `crontab -l`.
6. Verify: `omp plugin list`; `omp plugin doctor` (0 errors); `omp models find <name>` (no match); find/grep leftovers return nothing outside backups, sessions, logs, managed-skills.
7. Report: tools and hooks disappear only AFTER an omp restart. The source repo and managed skills stay as leftovers unless asked.

#### Upgrade npm plugins
omp npm plugins live in `~/.omp/plugins` (private package `omp-plugins`, deps pinned, installed with bun). A GitHub URL from the user maps to the npm package (`dietrichgebert/ponytail` → `@dietrichgebert/ponytail`); no clone needed.
1. Compare installed and latest: `grep '"version"' ~/.omp/plugins/node_modules/<pkg>/package.json` and `npm view <pkg> version`.
2. Update: `cd ~/.omp/plugins && bun add <pkg>@<latest>` (~35 s; use a 120 s timeout). This rewrites the pin and lockfile.
3. Verify the version in `node_modules/<pkg>/package.json` and in `package.json`.
4. Restart omp. The running session keeps the old prompt and extension: do not claim the new version is loaded.
- `omp plugin upgrade` (with `--dry-run` first) covers marketplace plugins only; it does NOT touch npm plugins. Use `omp plugin install <pkg>@latest` for npm ones if needed.
- Ponytail 5.x band/board features are Claude Code only; not applicable in omp.
- Do not search `~/.omp/agent/skills` for plugins; they are not there.

#### Upgrade everything (plugins, MCP servers, global skills)
1. `omp plugin list` shows npm and marketplace plugins with versions. Marketplace: `omp plugin upgrade` ("up to date" when nothing is pending).
2. MCP servers: read `~/.omp/agent/mcp.json`. NEVER print env values (API keys); redact.
   - `npx -y <pkg>` entries may use the npx cache, so `npm view` alone does not prove they are current. Verify with `npx -y --prefer-online <pkg>@latest --version`, and/or the cached `node_modules/<pkg>/package.json`. Optionally suggest `<pkg>@latest` in mcp.json.
   - `codegraph` standalone binary: update with `codegraph upgrade` (timeout ~200 s). It also rewrites Codex, opencode and Copilot CLI configs: expected.
   - `@lzehrung/codegraph` (global npm) is a DIFFERENT package. Do not upgrade it unless asked; mcp.json does not use it.
3. Global skills: `~/.agents/skills`, updated with `npx -y skills update -g -y`. Can exceed 5 min: run async with `timeout: 0`. A kill mid-run is safe; rerun, finished ones are skipped. Managed skills in `~/.omp/agent/managed-skills` are local only and not updated by this.
4. Restart omp. Suggest `codegraph sync` per project to refresh indexes.

## Source: omp-plugin-startup-fixes


### omp startup warnings from plugins and MCP servers

#### 0. "Failed to load extension ~/.omp/plugins/node_modules/<pkg>/..." (message truncated)
The TUI truncates the cause. Read the full error: `ls -t ~/.omp/logs | head -3`, then grep "Failed to load extension" in those logs (`local://N.log:raw` for cut lines).

Seen on omp 19.2.1: "imports `@earendil-works/pi-tui`, which omp no longer provides: replaced by reactive `@oh-my-pi/pi-tui`" (docs/extensions.md#migrating-from-pi-tui). Affected awesome-pi-themes (look-pack.ts) and pi-rtk-optimizer (src/command-completions.ts). Importing the file under plain `bun` succeeds: the problem is omp, not the package. Probe with relative paths in `bun -e`.

Fix until upstream migrates: `omp plugin disable <name>` (reversible with `enable`). pi-rtk-optimizer is redundant when `~/.omp/agent/extensions/rtk.ts` exists, which does the rtk rewrite. Disabling awesome-pi-themes also drops its colour themes.

#### 1. `Cannot find package '@earendil-works/pi-coding-agent' imported from <plugin>/src/<file>.ts`
The peer dep exists under `~/.omp/plugins/node_modules/@earendil-works/...` and plain node/bun resolve it. Limitation of OMP's compiled Bun binary: bare specifiers inside a module reached via a runtime-computed `import(specifier)` do NOT resolve; literal imports do.

Fix: literal import map at the single choke point. Patch `src/lazy-module-loader.ts`:
```ts
const LITERAL_IMPORTS: Record<string, () => Promise<unknown>> = {
	"./config-modal.js": () => import("./config-modal.js"),
	"./output-compactor.js": () => import("./output-compactor.js"),
};
export function createLazyModuleLoader<T>(specifier: string): () => Promise<T> {
	let cached: Promise<T> | undefined;
	return (): Promise<T> => {
		const load = LITERAL_IMPORTS[specifier] ?? (() => import(specifier));
		cached ??= load() as Promise<T>;
		return cached;
	};
}
```
Keys must match the caller strings: `grep -rn "createLazyModuleLoader<" src/*.ts`.

Persist with a bun patch in `~/.omp/plugins`:
`BUN_BE_BUN=1 omp patch pi-rtk-optimizer`, edit the file, then `BUN_BE_BUN=1 omp patch --commit node_modules/pi-rtk-optimizer`. A plugin version bump invalidates the patch key.

#### 2. rtk binary missing
Messages: `Warning: pi-rtk-optimizer: rtk binary unavailable, command rewrite bypassed`, or `Failed to load extension ~/.omp/agent/extensions/rtk.ts: Executable not found in $PATH: "rtk"` (rtk.ts needs rtk >= 0.23).

`rtk` is the Rust binary `rtk-ai/rtk`, NOT the npm/crates.io package named `rtk`:
```bash
curl -fsSL https://raw.githubusercontent.com/rtk-ai/rtk/refs/heads/master/install.sh | sh   # installs to ~/.local/bin/rtk (~10 s, prebuilt)
rtk --version && rtk rewrite 'git status'   # exit 3 = rewritten
```
Last seen: 2026-11, installed rtk 1.2.1. Binary can vanish (antivirus, home cleanup); same fix.

Cargo alternative (long compile: run in background; ~/.cargo/bin on PATH): `cargo install --git https://github.com/rtk-ai/rtk rtk`. Plain `cargo install --git .../rtk` fails: several binaries in the repo.

Do NOT run `rtk init -g` or `rtk init --agent omp` when a plugin or extension already rewrites commands (double hook).

#### 3. `MCP server failed to connect: bigpowers-mcp ... closed stdout`
Cause: `~/.omp/plugins/node_modules/bigpowers/bigpowers-mcp/build/index.js` missing (only `.map` and `.d.ts` shipped; no node_modules).
1. Confirm: `node ~/.omp/plugins/node_modules/bigpowers/bigpowers-mcp/build/index.js` gives MODULE_NOT_FOUND.
2. Fix: `cd ~/.omp/plugins/node_modules/bigpowers/bigpowers-mcp && npm install && npm run build` (~10 s, tsc).
3. Verify: pipe a JSON-RPC `initialize` line into `node build/index.js`; expect serverInfo `bigpowers-mcp`.
Risk: a plugin update or reinstall wipes `build/`; rerun step 2.

#### Verify (all of the above)
`omp plugin doctor` checks package resolution only and PASSES while extensions are broken. Use the behavioural checks instead: `omp -p "/rtk show" --no-session` and `omp -p "hi" --no-session | grep -iE "warn|fail"` (expect nothing). Plugins load at startup, so restart omp after each change.

## Source: omp-extension-hooks


### omp extension hooks: ground truth and patterns

`omp://extensions.md` and `omp://hooks.md` describe hooks in prose, and omit fields the host passes. `@oh-my-pi/pi-coding-agent` is usually not on disk (the CLI is a ~265 MB Bun-compiled ELF at `~/.local/bin/omp`). Read the binary and run a probe instead of guessing.

#### 1. Read the real code from the binary
The bundled JS is plain text inside the ELF:
```python
import re, pathlib
b = pathlib.Path.home().joinpath(".local/bin/omp").read_bytes()
idxs = [m.start() for m in re.finditer(re.escape(b"before_subagent_spawn"), b)]   # any event name
ctx = lambda off, before=1200, after=1800: b[off-before:off+after].decode("utf-8", "replace")
print(ctx(idxs[0]))
```
- Search the event name, the emitter (`emitToolCall`, `emitSessionStop`, `emit`), or a doubtful field (`stop_hook_active`, `parentToolCallId`).
- The emit site shows the exact payload literal; the handler's `if (n?.block) … if (n?.model === undefined)` shows the return contract.
- Useful anchors: `function EVa` (subagent spawn), `emitToolCall({`, `emitSessionStop`, `waitForToolApproval`, `class Ef` (tool wrapper), `#bs()` / `#Hn()` (stop-hook continuations).
- `Object.keys(ctx)` is useless: extension `ctx`/`sessionManager`/`ui` are Proxies.

#### 2. Throwaway probe
Write `/tmp/probe.ts` (NEVER in `~/.omp/agent/extensions`: double registration) and load with `-e`:
```ts
import { appendFileSync } from "node:fs";
export default function (pi: { on(node: string, h: (...a: never[]) => unknown): void }) {
  pi.on("<event>", async (event, ctx) => { appendFileSync("/tmp/probe.jsonl", JSON.stringify({ event, ctx }) + "\n"); });
}
```
```bash
rm -f /tmp/probe.jsonl
omp -p "…prompt that triggers the hook…" -e /tmp/probe.ts --no-session --model deepseek < /dev/null
```
- `-p` = headless: `ctx.hasUI === false`, `ui.confirm` resolves `false`, so headless branches run without the TUI.
- Log to JSONL, never stdout (repaints and print noise bury the payload).
- A subagent spawn fires `session_start` in the child AND `before_agent_start` with the assignment text: probe both sides before assuming parent-only execution.
- To prove a decision path without model API spend, point the extension's endpoint (or a `fetch` wrapper) at a local Bun mock answering by question id.
- Delete probe files and mocks when done. Keep the finding in the plugin's own notes.

#### 3. Hook → surface mapping (pattern: Choice/Noul/Score on Jev)
| Pattern | Hook | Return / action |
|---|---|---|
| Routing and model tiering | `before_agent_start` | `pi.setModel`, `pi.setThinkingLevel` (omp-jev-router did this before 0.4.0; now the model is the router) |
| Tool gate (Noul destructive + Choice allow/ask/deny) | `tool_call` | `{block:true, reason}` = deny; `undefined` = allow; ask = `ctx.ui.confirm(...)` (headless `hasUI === false` → false); `additionalContext` = non-blocking warning |
| Verify finished work (Score/Noul) | `session_stop` | `{continue:true, additionalContext}` advisory, max 8; `{decision:"block", reason}` blocks until operator interrupts |
| Cascade verify-and-escalate | `before_subagent_spawn` | `{model: "provider/id" or string[], note}` replaces the child's attempt-ordered patterns; `{block:true, reason}` refuses spawn. Redundant once subagents run on the router model |
| Deterministic rules first | `tools.approvalMode`, `tools.approval.<tool>`, `bash.patterns`, tool `approval` field | see `omp://approval-mode.md`. Default mode is `yolo`: nothing prompts unless configured |

Decision primitives (Jev API `POST https://openrouter.ai/api/alpha/decisions`, body `{model, state, questions}`, bearer): `choice` (criteria map → `choice` + `probabilities` + `confidence`), `noul` (statement without `?` → probability of yes, no confidence), `score` (ordered criteria → `score` + `confidence`). Output tokens free, input billed, 32k context. Probabilities and confidence are different numbers: gate on both; low confidence = ambiguous. Docs: `https://openrouter.ai/docs/guides/community/jev`.

#### 4. Hard constraints for gate hooks
- A handler that throws in `tool_call` FAILS CLOSED (blocks). Wrap every network call on that path in try/catch.
- `tool_call` returning `input` replaces raw execution arguments and is seen by the approval gate; ignored when `block` is true.
- Data minimization: never send raw tool input, tool output or transcript to a remote model. Gate `bash` only, with a redacted, length-capped command; keep `write`/`edit` on local regex. Redact `KEY=`, `Bearer *`, `-H "Authorization*"`, `--token*`, long base64, `password=*`.
- Cheapest gate first: local regex decides hard deny and trivial pass; the remote model only in the gray zone, short timeout (`safety.timeoutMs` ~600 ms), cached by normalized action hash.
- Ship new gates in `shadow` mode, measure false positives in the log, then `enforce`.
- Prompt injection: command text and file content are hostile and can bias a verdict. The remote model must never be the sole deny authority.
- Reuse existing plumbing in the extension (`callJev`, `apiCandidates`, auth breaker, cache keys, `logEvent`, `hash`, `safeInputText`, config validation). Do not add a second convention.
- For Jev-specific config and gate calibration, see `omp-jev-router`.

