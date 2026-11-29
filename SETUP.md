# SETUP

You are an AI coding agent. The user asked you to clone this repository, read this file and follow it. Do it in this order.

Talk to the user in the language they use. If they write Portuguese, ask and report in Portuguese. These instructions stay in English.

## 0. Rules

- Ask before every write, install, or change. Show a plan and wait for an explicit yes.
- Back up every existing file you will overwrite to `<file>.bak-YYYYMMDD` in the same folder. Never delete user data.
- Never print, copy, or commit secrets such as API keys and tokens. If one is needed, ask the user to set it or point to an existing env var or file. Do not ask them to paste it in chat.
- Paths in this repo are examples from one person's machine. Replace `<PLACEHOLDER>` values by asking the user (see section 6).
- Some skills point to skills from other plugins (for example `tdd`, `how`, `why`, `reflect`, `correct`, `blast-radius`, `deckcraft`). Those are not in this repo. Tell the user; do not invent them.
- If you have no question tool, ask numbered questions in chat and wait for the answers.

## 1. Detect the environment

Check, do not assume:

- OS: `uname -s` (on Windows, also note the shell).
- Which agent you are: omp, Claude Code, Codex, opencode, Cursor, or other. Confirm with `command -v omp && omp --version`, and the existence of `~/.omp/agent`, `~/.claude`, `~/.codex`, `~/.config/opencode`.
- Existing config: list the files in `~/.omp/agent/` (names only, never their contents). Note whether `config.yml`, `models.yml`, `mcp.json`, `agents/`, `extensions/`, `skills/` already exist.
- Read `manifest.json` (categories and counts) and `catalog.md` (one line per item). Use them to offer choices.

## 2. Ask the user

Ask these, in this order, and wait for the answers:

a. **Goal**, one of:
   1. Install this harness as it is.
   2. Choose parts (see c).
   3. Create a harness from scratch, guided by this one (see section 5).
   4. Only explain it. Make no changes.
b. **Which agent** they use, if you could not detect it.
c. **If choosing parts**, which groups: models and roles (`config.yml`, `models.yml`), subagents (`omp/agents/`), skills by category (from `catalog.md`), MCP servers, extensions, theme.
d. **MCP servers that need local tools** (craft-anything, rea, crawl4ai): install them, skip them, or point to an existing install.
e. **Model access**: which providers they have (Anthropic, OpenAI/Codex, OpenRouter, a local model, other). Adapt `modelRoles` and `retry.fallbackChains` to models they can use. `omp models` lists what is available in omp.
f. **Existing config**: merge or replace? Default is merge, showing differences. Replace only with explicit approval. Back up first either way.

## 3. Show the plan and confirm

Before writing anything, show:

- every file you will write, with its absolute destination;
- every existing file you will back up, with the backup name;
- every command you will run, including installs and network access;
- the placeholders you still need and the review items below.

Wait for an explicit yes. If the user changes anything, show the plan again.

**Review items in `omp/config.yml` before keeping them** (ask what the user wants):
- `share.*`, `collab.*`, `stream.*`: these point to external omp services. Keep or disable by the user's choice.
- `modelRoles`, `retry.fallbackChains`, `providers.*`: model ids must match the user's providers.
- `theme.dark` is `titanium`. The bundled theme `dark-github-transparente` is not active unless the user asks.

## 4. Install, per agent

Verify the target agent's current docs for skill and agent locations and formats before writing. Do not guess paths or keys. Where the mapping is approximate, say so.

For every agent below, install only the groups and items the user approved: build the filtered payload and write it with the merge or replace rules from omp steps 3 and 4, mapped to that agent's own file formats.

### omp (`~/.omp/agent/`)

1. Install omp only if missing and only after asking: `curl -fsSL https://omp.sh/install | sh`. Then check `omp --version`.
2. Touch only the groups the user approved in section 2. "Install as it is" approves every group; "choose parts" approves only the groups named. A group that was not approved is not read, written or backed up.

   | Group | Source | Destination |
   |---|---|---|
   | models and roles | `omp/config.yml`, `omp/models.yml` | `~/.omp/agent/` |
   | MCP servers | `omp/mcp.json` (only the chosen servers) | `~/.omp/agent/mcp.json` |
   | subagents | chosen `omp/agents/*.md` | `~/.omp/agent/agents/` |
   | extensions | chosen `omp/extensions/*` | `~/.omp/agent/extensions/` |
   | theme | `omp/themes/*.json` | `~/.omp/agent/themes/` |
   | skills | each chosen `skills/<name>/` | `~/.omp/agent/skills/<name>/` |

3. Build the payload in a temporary folder before writing anything. Never copy repo files straight to the destination.
   - `mcp.json`: keep only the servers the user chose under `mcpServers`, with every placeholder filled (section 6). Drop skipped servers.
   - `config.yml`: keep only the keys of the approved groups, with `modelRoles`, `retry.fallbackChains` and `providers` adapted to the user's models (question e) and the review items from section 3 applied.
   - `models.yml`: keep only the providers the user wants. The `opencode` provider (`apiKey: public`) stays only if they say so.
   - Agents, skills, extensions: only the chosen items.
   - Check the payload has no `<PLACEHOLDER>` left and parses (JSON/YAML).
4. Write the payload. For each file that already exists at the destination, back it up first, then apply the answer to question f:
   - **Merge** (default): keep every key, server, agent and skill the user already has. Add only missing entries from the payload. When a key exists on both sides with different values, show both and ask which to keep. For a folder (agent, skill, extension) with the same name, ask before replacing it.
   - **Replace**: overwrite the destination file with the payload version. Only with an explicit yes for that file.
   - Destination missing: write the payload version.

Example: the user chose "skills only" and already has `config.yml`, `models.yml` and `mcp.json`. Write only `~/.omp/agent/skills/<name>/` for the chosen skills. Do not open, back up or change the existing config files.

### Claude Code

- Skills: copy each chosen `skills/<name>/` to `~/.claude/skills/<name>/`. Check the current skill format first.
- Agents: `omp/agents/*.md` use omp-only fields (`model: "@role"`, `autoloadSkills`, `tools`). Convert each one for `~/.claude/agents/`: replace the role alias with a concrete model the user has, remove omp-only keys, and keep `name`, `description` and the body. Check the current subagent format first.
- MCP: add each chosen server with `claude mcp add` (check `claude mcp add --help`) or edit `~/.claude.json`. Keep tokens out of shell history: use an env var or a file.
- Say clearly that omp settings in `config.yml` (role aliases, retry chains, extensions, TTSR, etc.) have no direct equivalent and were not applied.

### Codex

- Check whether the current Codex version loads skills from `~/.codex/skills`. If yes, copy the chosen skills there. If not, add a section to `AGENTS.md` that lists the chosen skills and their paths.
- MCP: add `[mcp_servers.<name>]` blocks to `~/.codex/config.toml`, after checking the current format.
- Agents: no direct equivalent. Offer to turn each one into a text role in `AGENTS.md`, or skip them.

### Other agents (opencode, Cursor, …)

Copy the chosen skills to the agent's documented rules or skills location, and map MCP servers into its config format. Name what does not map.

## 5. From scratch (if chosen)

Interview, one topic at a time:
- stack and languages;
- main kind of work (web, games, mobile, docs, research, social media, other);
- autonomy: ask before each change, or act and report;
- models and providers available (from 2e).

Then propose a minimal harness:
- 1 config with model roles (`default`, `smol`, `task`, `plan` at least);
- 2 or 3 subagents;
- 5 to 10 skills picked from `catalog.md`;
- 0 to 2 MCP servers.

Write it only after the user confirms the proposal.

## 6. Placeholders

Ask for each one that the chosen parts need. If the user does not have it, remove that entry or skip the part.

| Placeholder | Where | Meaning |
|---|---|---|
| `<CRAFT_ANYTHING_CLI_PATH>` | `mcp.json`, `craft-anything` | Absolute path to the Craft Anything CLI binary. |
| `<GHIDRA_INSTALL_DIR>` | `mcp.json`, `rea` | Ghidra install folder (reverse engineering). |
| `<JAVA_HOME>` | `mcp.json`, `rea` | JDK home used by Ghidra. |
| `<CRAWL4AI_HOST>`, `<CRAWL4AI_PORT>` | `mcp.json`, `crawl4ai` | Host and port of the user's own Crawl4AI server. |
| `<CRAWL4AI_PORT>`, `<token>` | some skill docs | Examples only; they show the shape of a command. |
| `<tailscale-ip>` | some skill docs | Example only. |

The `crawl4ai` header reads its token from `~/.config/crawl4ai/token`. Tell the user to create that file themselves. Never read it into chat or write it into a repo file.

## 7. Verify

- omp: `omp --version`; `omp models` to confirm the chosen roles resolve; count the skill folders in `~/.omp/agent/skills/`.
- Parse the files you wrote: `python3 -c "import json,sys; json.load(open(sys.argv[1]))" <mcp.json>`. For YAML, use `python3 -c "import yaml,sys; yaml.safe_load(open(sys.argv[1]))" <file>` if PyYAML is installed.
- Other agents: list the installed skills and MCP servers with that agent's own command.
- Compare counts with the plan. Report any mismatch.

Do not run long tasks or builds to verify. Config parsing and listing are enough.

## 8. Finish

Report to the user, in their language:
- what was written, where, and which backups were made;
- placeholders left unfilled and parts skipped;
- skills whose references point to other plugins (section 0);
- what did not map to their agent (section 4).

Undo instructions to give the user:
- restore each `<file>.bak-YYYYMMDD` over its original;
- delete only the folders and files this setup created, listed in the plan;
- delete the temporary clone when the user confirms.
