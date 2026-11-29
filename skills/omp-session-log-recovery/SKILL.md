---
name: omp-session-log-recovery
description: "Use after antivirus, a crash or an accidental delete removed source files or ~/.omp/agent/mcp.json that an omp agent was editing; rebuild them from omp session jsonl tool calls plus git."
---

# Recover files and MCP config from omp session logs

Replay is lossy. Never claim byte-identical recovery. Tell the user what was replayed by hand.

## Where the data is
- Main sessions: `~/.omp/agent/sessions/<cwd-slug>/*.jsonl`. Subagent logs sit beside them as `<session>/<Agent>.jsonl`. Subagent reports: `<session>/*.md`.
- Each line is one JSON object. Assistant `toolCall`s carry `name` (`write`, `edit`, `bash`, ...) and `arguments`. Results are `role: toolResult` with `toolCallId` and `isError`.
- Parse with a script (python via eval, or `jq`). Bash heredocs into `/tmp` are fine on Linux.

## 1. Inventory what is missing
`git status --short` (` D` = tracked and deleted; `??` lost = untracked, no git copy). Build or `cargo check` to see missing modules. `git stash list` is usually empty.

## 2. Collect edits
- Skip calls whose result has `isError`. Dedupe by call id.
- Keep only calls after the HEAD commit time: `git log -1 --format=%cI` (convert to UTC).
- Sort by `timestamp` across main and subagent logs.

## 3. Replay per target file
- Base: `git show HEAD:<path>`. Empty for new files.
- `write` (path + content) resets the file to that content.
- `edit` uses hashline format. Header `[path#TAG]`, then ops:
  - `PUT a.=b:` replace lines a..b with `+` body lines
  - `PUT >n:` insert after line n; `PUT <n:` insert before line n
  - `CUT a.=b` delete
- Line numbers refer to the file state at that edit. Apply the ops of one call bottom-up, using original numbers. Strip the leading `+`.
- `<<<<` / `====` / `>>>>` blocks are search/replace; usually these failed and can be skipped. Otherwise apply by hand.
- Edits made with `ast_edit` or shell commands are not in the logs and are missed.

## 4. Prefer a printed diff
A `git diff` printed in a bash toolResult is a better source for large changes. Extract the hunks, add `---`/`+++` headers, `git apply --recount` onto HEAD, then replay only the edits made after that diff.

## 5. Verify
- Run the project's own check (`cargo check --all-targets`, `npm run build`, etc.) and tests. Fix leftover glitches by hand: duplicated lines, lost assignments.
- If bash swallows tool output (seen with cargo), call the binary through a subprocess with its full path and a short message format.
- The `edit` tool rejects a stale `#TAG`; re-read the file to get the current hash.
- `git checkout -- file` on deleted tracked files restores HEAD only. Uncommitted work is gone until replayed.

## Recovering `~/.omp/agent/mcp.json`
1. Check live configs first: `~/.omp/agent/mcp.json`, `~/.claude.json` (`mcpServers`, keys may be oddly numbered), `~/.codex/config.toml`.
2. If mcp.json is gone, mine the session logs. For each line parse JSON, collect assistant `toolCall`s whose arguments mention `mcp.json`, then print the matching `toolResult` by `toolCallId`. The latest read or cat result has the full file.
3. Verify every server target still exists (its package dir, binary path). Antivirus often deletes single files and leaves the directory, so check file-level.
4. Reinstall missing packages (global npm install of the server package, latest). Some installs run postinstall scripts that a policy may block: warn the user.
5. Write the file back with `write`. Tell the user to restart omp.
6. Redact secrets when printing the recovered file: never echo env values such as API keys.
