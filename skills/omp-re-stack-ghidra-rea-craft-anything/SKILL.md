---
name: omp-re-stack-ghidra-rea-craft-anything
description: "Use for installing or repairing Ghidra, REA (rea-agents) and Craft Anything as MCP servers in omp on Linux x64, their CLIs in the shell, or omp as Craft Anything's ACP builder; not for doing the actual reverse-engineering analysis."
---

# Ghidra + REA + Craft Anything in omp (Linux x64)

Repos: NationalSecurityAgency/ghidra, morluto/rea (npm `rea-agents`), storytold/craft-anything.

## Prereqs
- Ghidra 12.2 requires **JDK 25+** (21 is rejected). Ubuntu 24.04: `sudo apt-get install -y openjdk-25-jdk unzip` (unzip is often missing). REA also rejects Ghidra 12.1.
- Latest versions: `curl -s https://api.github.com/repos/<owner>/<repo>/releases/latest | jq -r .tag_name`; `npm view rea-agents version`.
- Downloads/apt are slow (~4–5 min): run them in parallel in one background job.

## Ghidra
- Download the release zip, `unzip` to `~/tools/ghidra_<ver>_PUBLIC` (ships `Ghidra/Features/Decompiler/os/linux_x86_64`).
- `sudo ln -sfn ~/tools/ghidra_<ver>_PUBLIC /opt/ghidra`: Craft Anything has no Ghidra env var and only scans fixed paths (`/opt/ghidra`, `/usr/share/ghidra`, ~/Downloads…).

## REA
- `sudo npm i -g rea-agents@<ver>`: system node needs sudo (EACCES otherwise). Gives `/usr/bin/rea`.
- `export GHIDRA_INSTALL_DIR=... JAVA_HOME=/usr/lib/jvm/java-25-openjdk-amd64`
- `rea doctor --provider ghidra --json` → `rea setup --client omp --dry-run --json` → `rea setup --client omp --yes --json`.
  - Writes a `rea` stdio entry with those env vars into `~/.omp/agent/mcp.json` (backup `mcp.json.rea.backup`) and the skill into `~/.agents/skills/reverse-engineer-anything`.
- omp loads `~/.agents/skills`, but an older `~/.omp/agent/skills/reverse-engineer-anything` with the same name shadows it. Move the stale copy to a backup dir (reversible) and tell the user.
- Smoke: `rea decompile /usr/bin/true entry --provider ghidra --json` returns pseudocode in ~11 s (no cc needed).
- Known caveat: Ghidra 12.2.0 has defect #9996 (x86-64 switch jump tables), fixed in 12.2.1.

## CLI in the shell (`rea`, `craft-anything-cli`)
- The MCP entry carries the env, but the `rea` CLI needs `GHIDRA_INSTALL_DIR` and `JAVA_HOME` in the shell. Append the exports to both `~/.bashrc` (terminal) and `~/.profile` (login).
- Verify with real `/bin/bash`: `env -i HOME=$HOME TERM=xterm /bin/bash -ic '...'`. omp's bash tool is an emulator, so `bash -ic` inside it doesn't source `~/.bashrc`. `jq` is an omp builtin and may be absent from the system.
- Final proof runs through omp's own Bash tool: `env -i HOME=$HOME TERM=xterm /bin/bash -lic 'omp -p --no-session --model=haiku "Use your bash tool once to run: printenv GHIDRA_INSTALL_DIR; rea doctor --provider ghidra --json | ...; paste output verbatim"'`.

## Craft Anything
- Use the release tarball `craft-anything-<ver>-linux-x86_64.tar.gz` (building from source needs Rust ≥1.97). Extract to `~/tools/craft-anything`, then symlink `bin/craft-anything-cli` and `bin/craft-anything` into `~/.local/bin`.
- `craft-anything-cli setup --client omp --dry-run`, then `--yes --format text`: adds a `craft-anything` stdio entry (`args: ["mcp"]`) and the skill in `~/.agents/skills/craft-anything`.
- `craft-anything-cli doctor --format text` should report `[ok] registration:omp`, `engine:ghidra`, `engine:java` and `healthy`.

### Make the MCP actually usable in omp: `args: ["mcp", "--all-tools", "--deep"]`
- With the default `["mcp"]`, the agent can't inspect anything. The server lists only the Essentials, and in Clean room (the default mode) it hides every tool that opens or reads a target, `core_target_open` included.
- Tool counts by args: `mcp` 30, `mcp --all-tools` 108, `mcp --deep` 39, `mcp --all-tools --deep` 323. Only `--deep` exposes `core_target_open`.
- `--all-tools` is required because the server grows its list at runtime (`enable_toolset` → `tools/listChanged`), and omp does not refresh the tool list mid-session.
- `--deep` on the MCP args scopes Deep mode to omp only; the app's global setting (`settings_set deep_mode`) stays Clean room. Tell the user this is the private-use mode (it reads the target's code and files).
- omp exposes MCP tools as **bash commands** (`mcp__craft_anything_<tool> --help`, args as flags or `-j '<json>'`), not as direct function tools. Agents that don't know this report "tool not found".
- Smoke in a fresh omp: ask it to run `core_target_open` on `/usr/bin/true`, then `native_functions_list` (expect `kind: elf` and 48 functions, engine builtin).

## omp as Craft Anything's builder (ACP)
- omp isn't in Craft Anything's ACP table (`crates/ai/src/cli_agents/acp.rs` `ACP_AGENTS`), and each agent's ACP args are fixed by agent id. `goose` uses `["acp"]` and has no adapter file of its own, so borrow that id.
- Wrapper `~/.local/bin/omp-acp` that ignores its args: `exec ~/.bun/bin/omp --mode=acp`.
- `craft-anything-cli ai add omp --kind agent_cli --model goose --acp`, then `ai program omp ~/.local/bin/omp-acp`, then `ai builder omp`.
- `ai test omp` only checks the program (`version_only: true`). Real check: `craft-anything-cli rebuild - "A single static index.html page…" --rounds 1 --unattended --backend omp --project-folder /tmp/ca-test` (~20 s). omp wrote `app/` and called the craft-anything MCP check tools. Delete the folder afterwards.
- omp ACP handshake: `initialize` (protocolVersion 1) → `session/new` {cwd, mcpServers: []} → `session/prompt`; text arrives as `session/update` `agent_message_chunk`.

## Verify
- Without restarting omp: spawn every `mcpServers` entry from mcp.json, passing its `env`, and send newline-delimited JSON-RPC: `initialize` (protocolVersion 2025-06-18), `notifications/initialized`, `tools/list`. Expected: rea ≈263 tools, craft-anything 323 (with `--all-tools --deep`).
- Listing the servers in a fresh omp is not enough. Make a real call that opens a target (see above).
