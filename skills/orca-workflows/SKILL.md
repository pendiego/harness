---
name: orca-workflows
description: "Orca work via the orca CLI: worktrees, terminals, handoffs, Orca's embedded browser, worker orchestration, and GUI control of local app windows. Prefer programmatic paths first."
---

# Orca workflows

Work that touches Orca state goes through the `orca` CLI. Each route below loads its own version-matched guide from the Orca binary, so the commands are never guessed.

## Pick the route

| Need | Route |
|---|---|
| Orca worktrees, folder contexts, terminals, repos, automations, worktree comments; spawn codex/claude in a child worktree; read, wait on, or send to an Orca terminal; hand work off with nothing expected back ("hand off", "handover", "give this to another agent", "another worktree"); ask, tell, or message another agent (including one on a paired Orca server); Orca's embedded browser (open, test, screenshot, or check how a local or external page renders) | Orca CLI |
| A visible app window needs GUI control: accessibility tree, clicks, typing, menus, dialogs, screenshots, in native apps, external browsers (Chrome, Edge, Safari), or webviews | Computer use |
| Split, parallelize, or fan out code changes across agents, worktrees, or branches; supervise workers (monitor, task DAGs, ask/reply, decision gates); get results back; use a different agent such as Codex from Claude ("have Codex review this and report back"); you are a dispatched worker (prompt with Task and Dispatch IDs) | Orchestration |

Triggers include "$orca-cli", "Orca worktree", "child worktree", "read/wait/send Orca terminal", "Orca browser", "/orchestration", and "Orca workers".

## Shared rules

- Prefer a programmatic path (shell, filesystem, git, HTTP, existing CLIs) whenever it can finish the task. Plain HTTP or API calls (curl, fetch) need no Orca.
- When Orca state is involved, prefer the Orca CLI over raw `git worktree`, ad hoc PTYs, or Computer Use.
- Use Computer Use only when a visible window needs GUI control that a CLI, filesystem, or API cannot provide. It never drives Orca's embedded browser; that belongs to the Orca CLI route.
- Orca's embedded browser applies to checking local or external pages while working in Orca, unless the user or the project names another browser tool.
- Handoff means nothing is expected back: Orca CLI route. Orchestration means results come back: orchestration route.
- When the user asked for Orca workers or a named agent, never substitute a non-Orca subagent tool.
- Without that request, searches, reads, and research stay with your own subagents, even when parallel.

## Resolve the CLI (once per session)

Choose the executable once and reuse it for every command:

- If `ORCA_CLI_COMMAND` is set, use its value. Orca exports it for managed WSL sessions.
- Otherwise, in a dev checkout whose session exposes `ORCA_DEV_REPO_ROOT`, use `orca-dev`.
- Otherwise, on Linux outside an Orca-managed terminal, use `orca-ide`. Never run bare `orca` there: it normally resolves to the GNOME Orca screen reader (`/usr/bin/orca`) and starts speech on the user's machine.
- Otherwise, use `orca`.

Below, `ORCA` is a placeholder for the executable you resolved. Substitute it before running anything; do not create a shell variable or run `ORCA` literally. This works the same in POSIX shells, PowerShell, and cmd.exe.

If the selected executable cannot run, report its exact error and stop. Do not fall through to another executable, which could target a different Orca build.

## Load the version-matched guide

| Route | Command |
|---|---|
| Orca CLI | `ORCA skills get orca-cli` |
| Computer use | `ORCA skills get computer-use` |
| Orchestration | `ORCA skills get orchestration` |

- Orchestration only: for a conditional gate (remote placement, uncertain release recovery, expanded DAG work), load just the named reference with `ORCA skills get orchestration --reference references/<file>.md`. `--references` lists the names. If the binary rejects `--reference`, run `ORCA skills get orchestration --full` and read the named bundled reference before acting.
- If `skills get` is unknown, explain that updating Orca restores the guide. Use `--help` for read-only discovery; do not guess unsupported commands.

## Runtime rules

- Prefer `--json`. Use the executable's `--help` for commands or flags the guide does not cover.
- `runtime_unavailable` is usually transient while Orca is busy or restarting: wait a few seconds and retry. Before retrying a command that changes something, check whether it already took effect, and reuse any request ID the error names.
- `ORCA open` can bring Orca's window to the front over the user's work. Never run it to retry a failed command. Run it only when the user asks, or when Orca is really not running: `ORCA status --json` reports `result.app.running: false`, or every command (`ORCA status` included) still cannot connect after about 30 seconds of retries.
- `runtime_access_denied` means the sandbox blocked the connection: re-run with escalated permissions. Do not run `ORCA open` or restart Orca.

## Route: Orca CLI

Load `ORCA skills get orca-cli` and use it for worktrees, folder contexts, terminals, repos, automations, worktree comments, handoffs, agent messaging, and the embedded browser. Only the command details come from the guide.

## Route: Computer use

Load `ORCA skills get computer-use`, then drive the app window with `ORCA computer`. It works in the background: it does not bring the window forward or take the user's keyboard and pointer where the platform allows. Use it for native apps, external browser windows, and webviews, and only after a programmatic path has been ruled out.

## Route: Orchestration

Load `ORCA skills get orchestration` for the normal local coordinator loop and the dispatched-worker obligations. Coordinator work covers monitoring, task DAGs, ask/reply, and decision gates; results come back from the workers.

If you are a dispatched worker (your prompt carries a Task and Dispatch ID), follow the worker obligations in the guide, including `ask` and `worker_done`.
