---
name: omp-skill-usage-audit-and-archive
description: "Use when omp feels slow/freezes at startup or the skill catalog is bloated (hundreds of managed skills): measure real skill usage from session JSONL, find ui.loop-blocked in logs, and archive skills reversibly without losing unique knowledge."
---

# Diagnose
- Logs: `~/.omp/logs/omp.<date>.<pid>.log` (JSON lines). `ui.loop-blocked` entries (blockedMs, cpuMs) are direct evidence of UI freezes; count and sort blockedMs. `Skill description compression failed` + 429 means the `smol` role model (free tier) is exhausted and every startup retries compression for every skill. A 429 does not prove who consumed the quota; do not claim causation.
- `Get-Process ... CPU` is accumulated seconds. For current load sample twice (5 s) and diff. Sample during the freeze, not after.

# Real skill usage
- Sessions: `~/.omp/agent/sessions/**/*.jsonl`. Each line has `message.content[]` with `{type:'toolCall', name:'read', arguments:{path}}`.
- Count only toolCalls with name `read` and path `skill://<name>` or `.../<name>/SKILL.md`. Plain text grep of `skill://` inflates counts several times (codegraph 214 mentions vs 35 real reads).
- Inventory: `~/.omp/agent/skills` (user) + `~/.omp/agent/managed-skills` (auto-learn). Plugin skills are elsewhere and not in these folders.
- Zero reads is not zero use (auto-load, bigpowers_skill run, subagent logs elsewhere, recent skills).

# Archive safely
- Move dirs (never delete) to `~/omp-skills-archive/{skills,managed-skills}/<name>` and write `MANIFEST.tsv` (name, reason). Moving one dir back only re-enables that skill; it does NOT undo a round: merged skills stay, and in-place edits (reference retargets, trimmed bodies) remain.
- Before ANY in-place edit of a kept skill, snapshot it first: `cp -a <dir> ~/omp-skills-archive/pre-edit/<scope>/<name>` and log `<scope>\t<name>\tedited-in-place` in the manifest. Full rollback = delete merged dirs created this round (manifest `merged-into:` targets), restore pre-edit copies, move archived dirs back.
- NEVER dedupe by name prefix alone: a name-pattern pass archived 62 "duplicates" and 56 held distinct facts (JVM limits, PATH quirks, token-refresh, etc.). Compare SKILL.md content against the kept skill; when in doubt keep. Parallelize the content review with task subagents (one per cluster group); they restore DISTINCT ones.
- Auto-learn tends to create near-duplicate skills per session instead of updating one; prefer updating existing skills.
- Confirm with the user before archiving app-specific skills they may still need.

# Verify the live catalog (not just dirs)
- Count what a fresh session loads: `omp -p --no-session --tools=read --thinking=off "Do not call tools. Output only: the number of entries in your <skills> catalog, then every skill name one per line"`. `--no-tools` loads NO skills (reports 0).
- Diff against frontmatter `name:` of every SKILL.md; skills with `disable-model-invocation: true` are hidden from the catalog (slash-command only), so they explain the gap. Also check duplicate `name:` across skills/ and managed-skills/ (e.g. codegraph installed for both agents and omp targets).
- Extra sources: config.yml `skills.enablePiUser/enableAgentsUser` (~/.pi/agent/skills, ~/.agents/skills) if present.
- Merging needs a dangling-reference sweep: `rg` kept skills for archived names (routers like ask-emil cite siblings) and retarget; keep `disable-model-invocation` when merging a router.
- Archive at ~/omp-skills-archive/ with per-agent MANIFEST-<agent>.tsv concatenated into MANIFEST.tsv. skills/.skillshare-manifest.json goes stale; only matters if skillshare is configured on that machine.
- Fan out by name-prefix slices so no two agents own the same skill; tell later agents which merged names already exist to avoid parallel duplicates (figma, companion, browser QA happened twice).
