---
name: uninstall-t3-code-linux
description: "Use for fully removing T3 Code (t3, t3code, npx t3, pingdotgg) from a Linux host or user account: systemd user service, ~/.t3, shim, npm and npx cache entries, Claude scratch leftovers."
---

# Uninstall T3 Code on Linux

Merged from: uninstall-t3-code-linux uninstall-t3code-linux. Each section below keeps one source skill in full.

## Source: uninstall-t3-code-linux


### Uninstalling T3 Code on Linux

#### Footprint (as of t3 0.1.13)
- systemd user unit `~/.config/systemd/user/t3code.service` (+ `default.target.wants/` link), `Restart=always`, so kill alone respawns. Transient slices `app-t3code*.slice`.
- Processes: `t3 __service-launcher`, `t3 serve`, `__process-launcher`, `t3-resource-monitor`, and its own `cloudflared tunnel run` from `~/.t3/tools/cloudflared`.
- `~/.t3` (~800 MB): runtime, tools (cloudflared, antigravity-acp), userdata (logs/history), scratch, worktrees, service.env.
- `~/.local/bin/t3` is a shim pointing to the runtime.
- npx caches: `~/.npm/_npx/*/` whose package.json depends on `t3`.
- npm cacache keys: `make-fetch-happen:request-cache:https://registry.npmjs.org/t3` and `.../t3/-/t3-<ver>.tgz`.
- Claude Code leftovers from T3 chats: `~/.claude/projects/-home-<user>--t3-scratch-*`, `~/.cache/claude-cli-nodejs/-home-<user>--t3-scratch-*` (mcp-logs-t3-code).

#### Steps
1. Before stopping anything, confirm that your own shell is not a descendant of t3 (walk the ppid chain and check `/proc/$$/cgroup`).
2. `systemctl --user disable --now t3code.service`, then `pkill -f ~/.t3/`, delete the unit files, run `daemon-reload`, and run `systemctl --user stop app-t3code.slice`.
3. `chmod -R u+w ~/.t3 && rm -rf ~/.t3`. Some antigravity-acp version dirs are `dr-x------`, so a plain rm fails.
4. Remove the shim, the t3 npx dirs and the Claude scratch dirs.
5. npm cache: run `npm cache ls t3`, then `npm cache rm <key>...`, then `npm cache verify` to garbage-collect blobs. Gotcha: `rm` only appends a tombstone (`integrity:null`), so the old lines stay in the `index-v5` bucket files. Grep the buckets for `registry.npmjs.org/t3`, confirm that every line is a t3 key, and delete those bucket files. Do not wipe the shared cache.
6. Verify: `find ~ -xdev \( -iname '*t3code*' -o -name .t3 -o -name t3 -o -iname '*t3-scratch*' \)` returns nothing, and both `ps` and `systemctl --user list-units --all | grep t3` are empty.
7. Tell the user that the named Cloudflare tunnel still exists in the Cloudflare dashboard (Zero Trust → Networks → Tunnels).

## Source: uninstall-t3code-linux


### Uninstall T3 Code on Linux

T3 Code (npm package `t3`, run via `npx t3`) installs itself as a persistent user service. Footprint found on a VPS (version 0.1.13):

- `~/.config/systemd/user/t3code.service` plus a link in `default.target.wants/` (Restart=always). Agents run in transient `app-t3code*.slice` units.
- `~/.t3/` (~800 MB): `runtime/versions/<v>/t3`, `tools/` (cloudflared, antigravity-acp), `userdata/` (logs and history), `scratch/`, `worktrees/`, `service.env`.
- `~/.local/bin/t3`: a shim that execs the runtime.
- `~/.npm/_npx/<hash>/` dirs whose package.json depends on `t3`.
- Chats started in T3 leave `~/.claude/projects/-home-<user>--t3-scratch-*` and `~/.cache/claude-cli-nodejs/-home-<user>--t3-scratch-*` (the latter holds `mcp-logs-t3-code`).

#### Steps
1. Before stopping the service, check you are not running inside it: walk the PPID chain and check `/proc/$$/cgroup` for app-t3code.
2. `systemctl --user disable --now t3code.service; pkill -f "$HOME/.t3/"`
3. Remove the unit file and its wants link, then run `systemctl --user daemon-reload`.
4. `chmod -R u+w ~/.t3 && rm -rf ~/.t3`. Without the chmod, `tools/antigravity-acp/.../versions/<hash>` is `dr-x------` and the rm fails.
5. `rm -rf ~/.local/bin/t3`, the matching `~/.npm/_npx/<hash>` dirs, and the Claude `-t3-scratch-*` project and cache dirs.
6. `systemctl --user stop app-t3code.slice` to clear the empty slices.
7. Verify: run `find ~ -xdev \( -iname '*t3code*' -o -name .t3 -o -name t3 -o -iname '*t3-scratch*' \)`, check `ps` and `systemctl --user list-units --all | grep t3code`.

#### Remote leftovers
cloudflared ran a named tunnel, so the tunnel stays in the user's Cloudflare account until they delete it under Zero Trust → Networks → Tunnels. Tell the user.

