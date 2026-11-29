---
name: omp-figma-write
description: "Use when omp must write Figma canvas nodes, pick a Figma MCP (remote official, figma-console, Framelink), claude -p says Not logged in or hangs, or mcp.json has a Figma entry."
---

# Figma canvas writes from omp

## Which route writes
| Route | Writes? | Verdict |
|---|---|---|
| Official remote `https://mcp.figma.com/mcp` (tool `use_figma`) via **omp native OAuth** | Yes | FAILS: "OAuth authorization failed" / 403. Dynamic client registration allowlists clients; omp is rejected. Do not retry in omp. |
| Official remote MCP via **Claude Code** | Yes | WORKS. Only no-Desktop write path. |
| `figma-console-mcp` (npm, v1.41.x) | Yes, via Plugin API `figma_execute` | Needs Figma Desktop + "Figma Desktop Bridge" plugin (WebSocket port 9223). Without it `figma_get_status` shows `transport.active: none`. Web editor has no `figma` global (`typeof figma` = undefined): no browser fallback. |
| GLips/Figma-Context-MCP (Framelink, `figma-developer-mcp`) | No, read-only (`get_figma_data`, `download_figma_images`) | Use only to implement an existing design in code. |

Recommended order: 1. remote official MCP through Claude Code. 2. figma-console + Desktop Bridge (if user keeps Desktop open). 3. Framelink for reading only.

## Route that works
1. `claude mcp add --scope user --transport http figma https://mcp.figma.com/mcp`
2. `claude plugin install figma@claude-plugins-official`
3. USER runs interactively: `claude` > `/mcp` > figma > Authenticate. The agent cannot do this step.
4. Verify: `claude mcp list | grep -i figma` (slow, ~30 s; expect `Connected`; an early or backgrounded check can still say `Needs authentication`).
5. Drive writes from omp:
   `claude -p "<prompt using use_figma + fileKey>" --allowedTools mcp__figma__use_figma,mcp__figma__whoami --permission-mode bypassPermissions`
   Launched tools list as `mcp__figma__*`. Use a timeout of at least 180 s; bash backgrounds slow commands. `--output-format stream-json --verbose > file` helps debugging.

## omp MCP config
- Remote entry in `~/.omp/agent/mcp.json`: `"Figma": {"type":"http","url":"https://mcp.figma.com/mcp"}`, then `/mcp reload`. A newly added MCP may not mount until a fresh session: check the mounted devices list before assuming tools exist (`xd://mcp__<server>_...` absent = not mounted).
- `mcp.json` is synced to a private GitHub repo: NEVER put tokens literally. Env values can read a user env var: Windows `!powershell.exe -NoProfile -Command "[Environment]::GetEnvironmentVariable('NAME','User')"`; on Linux use the shell equivalent (`!printenv NAME`, untested here).

## Gotchas
- `claude -p` hangs and the log shows `[claude-code:unrecognized_model]`: `~/.claude/settings.json` env points `ANTHROPIC_BASE_URL=http://localhost:20128/v1` (local router, `ANTHROPIC_MODEL=combo-1`, aliases `ANTHROPIC_DEFAULT_{SONNET,OPUS,FABLE,HAIKU}_MODEL`, Sonnet = `cc/claude-sonnet-5-5`, unverified). Nothing listening on 20128 → hang until timeout. Check the port first (`netstat -ano | grep :20128` on Windows; `ss -ltnp | grep 20128` on Linux) and start the proxy before any `claude -p`. Once the proxy is up, read `/v1/models` to verify aliases.
- After removing the proxy env, `claude -p` says `Not logged in`: user runs `/login`. `ANTHROPIC_MODEL` env overrides settings `model`.
- Killing a spawned stdio proxy (figma-console) leaves its child on port 9223. Kill the whole tree: Windows `MSYS_NO_PATHCONV=1 taskkill.exe /PID <pid> /T /F`; Linux kill the process group (`kill -- -<pgid>`, untested here). Then confirm 9300 and 9223 are free.
- Starter plan limits: 3 pages max, 1 variable mode per collection.

## Other write routes and plugin API gotchas
- Local Desktop MCP `http://127.0.0.1:3845/mcp` is read-only: design context only.
- PAT (`figd_...`) works for REST but returns 401 on MCP. Do not use it for writes.
- Direct MCP SDK client: `StreamableHTTPClientTransport` to `https://mcp.figma.com/mcp` with header `Authorization: Bearer <token>`. Tools: `create_session`, `use_figma`, `get_screenshot`. The sandbox has no `fetch`; keep state with `setSharedPluginData`. `eval` and AsyncFunction work.
- Token for Claude Code reuse: `~/.claude/.credentials.json` under `mcpOAuth["figma|<hash>"]`. Use only for your own session; never print it.
- Plugin fallback (no MCP write): build a wrapper plugin, run `node --check` on the JS, then Figma Desktop: Plugins > Development > Import plugin from manifest.
- Font style names: Inter uses "Semi Bold"; Manrope and IBM Plex use "SemiBold"; Space Grotesk has only Light/Regular/Medium/Bold.
- `setBoundVariableForPaint` drops paint opacity: reassign a cloned paint with opacity set after binding.
- Auto-layout: `textAutoResize='HEIGHT'`, `layoutSizingHorizontal='FILL'`, `layoutPositioning='ABSOLUTE'` for overlays.
- `createNodeFromSvg` icons: rebind variables recursively on every child. Use `tint()` for colour; prefer alpha variables over paint opacity.
- Instances: rotation is not overridable; component properties carry a `#id` suffix; read names before `.remove()`.
- Bind text styles and radii through variables; do not hardcode.
- Verify: `get_screenshot` after each batch, then a node-tree read before reporting done.

## Script runner gotchas
- Run output is a JSON array with one string; decode with `JSON.parse(s)[0]`. If the returned value is an object it is double-encoded.
- Scripts over the 50000-char `use_figma` limit must be split. Prepend shared helpers only where needed; do not bundle a large icon map into every call.
- Token expired shows as exit 3: re-auth in Claude Code via `/mcp` > figma.
- Do not name helpers `place` or `col` if the shared lib already defines `place(node,id)`.
- Do not read a screenshot right after a backgrounded run; wait for it to finish.
- Diff screens with Pillow (max channel diff > 24). Instances shift by 1-3px when text changes; accept that and note it.
- Shared templates (e.g. a header block reused across mobile screens): find by name across all instances, edit them together, then shoot all of them.
- Instances lose the opacity of a bound paint: use alpha variables instead of paint opacity.
- Component property keys carry a `#id` suffix: look them up by prefix over `Object.keys(componentPropertyDefinitions)`.
