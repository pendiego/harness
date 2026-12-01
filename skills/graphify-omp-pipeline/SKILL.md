---
name: graphify-omp-pipeline
description: "Use to install graphify (graphifyy) for omp, apply it to a repo, or run the full /graphify pipeline (code + docs + images) from omp on Linux: AGENTS.md wiring, git hooks, guard plugin, semantic subagent chunks, merge, health check, what to commit."
---

# graphify for omp: install, project setup, full /graphify pipeline

## 0. No graphify, no pip (ephemeral code-only refresh)
When `graphify` is missing and the system Python has no pip/ensurepip (venv creation fails), use a throwaway uv in /tmp without touching the shell profile:
```
curl -LsSf https://astral.sh/uv/install.sh | env UV_INSTALL_DIR=/tmp/uvbin UV_NO_MODIFY_PATH=1 sh
UV_TOOL_DIR=/tmp/uvtools UV_TOOL_BIN_DIR=/tmp/uvtools/bin /tmp/uvbin/uv tool install graphifyy
GRAPHIFY_BACKEND=none /tmp/uvtools/bin/graphify update .
```
- Code-only `update` KEEPS old `_origin: "semantic"` nodes from earlier full runs (e.g. stale README concepts). If they describe deleted code, drop them from `graph.json` (nodes with `_origin=='semantic'` plus edges touching them, key `links` or `edges`) and rerun `update` so GRAPH_REPORT.md regenerates without them. Grep the report for removed feature names to confirm.
- 0.9.123 writes `graph.json` compact on one line. If the repo's committed copy was indented, re-dump with `indent=2` to keep the diff readable.
- `update` creates sidecars (`cache/`, `graph.html`, `manifest.json`, `.graphify_*`). If they did not exist before, delete them afterwards, then `rm -rf /tmp/uvbin /tmp/uvtools`.

## 1. Install
- `graphify --version`. Install or upgrade with pip/pipx or uv, per the machine's setup. Re-check after any Python upgrade.
- Skill for omp: `graphify install --platform agents` writes `~/.agents/skills/graphify`, which omp loads. Plain `graphify install` targets Claude Code (`~/.claude/skills`), which omp does not load by default.
- Guard plugin (nudges read/grep/glob/bash toward the graph): `graphify pi guard path` prints the package dir; then `omp plugin install "<that dir>"`. It shows as `graphify-pi` in `omp plugin list`. The path embeds the Python env, so reinstall after recreating the env. Tell the user to restart omp.

## 2. Per project (cwd = repo root)
- Code-only graph: `GRAPHIFY_BACKEND=none graphify update .` writes `graphify-out/`. `none` stops the `claude -p` labelling fallback from using the user's subscription.
- `graphify agents install`: appends the `## graphify` section to `AGENTS.md` and refreshes the skill. This is the always-on mechanism for omp.
- Smoke: `graphify query "<question>" --budget 400`, `graphify god-nodes --top 5`.
- Git hooks: `graphify hook install`, then `graphify hook status`. Installs post-commit, post-checkout, post-merge and post-rewrite (detached, code-only, no LLM). Log: `~/.cache/graphify-rebuild.log`. Skip one run with `GRAPHIFY_SKIP_HOOK=1`. It also registers a merge driver in `.git/config` and appends `graphify-out/graph.json merge=graphify` to `.gitattributes`. The hooks pin the Python env: rerun after recreating it.
  - Smoke: `sh .git/hooks/post-commit; sleep 20; tail ~/.cache/graphify-rebuild.log`. "No code-graph topology changes detected" is a pass when code is unchanged.
- Committing the graph is safe: `graph.json` has no absolute local paths (only `cache/` does). Commit `graph.json`, `GRAPH_REPORT.md`, `.graphify_labels.json(.sig)`, `.graphify_root`. Gitignore: `graphify-out/cache/`, `graphify-out/manifest.json` (local mtimes), `graphify-out/graph.html` (~750 KB, regenerable via `graphify export html`), `graphify-out/.graphify_labels.pending.json`.
  - The hook rebuilds after a commit, so the committed graph lags one commit. Graph-only commits are skipped, so there is no loop.
  - Before staging, grep `graphify-out` for the local username.
  - Do not commit without the user's explicit request.

## 3. Full `/graphify` pipeline (docs + images + code)
The repo's `.claude/skills/graphify/SKILL.md` may ship PowerShell blocks: translate them to bash. The logic of every step stays.

### Preflight
1. If `graphify-out/graph.json` and `manifest.json` exist, incremental is possible. Compare `built_at_commit` in `graph.json` with `git rev-parse HEAD` and `git status --porcelain`. A clean tree at the same commit means the graph is current.
2. Find the interpreter that imports graphify (`python3 -c "import graphify"`; check `sys.executable`). Write it to `graphify-out/.graphify_python`, and the root to `graphify-out/.graphify_root`. These are often missing even when `graph.json` exists.
3. `mkdir -p graphify-out`: every step writes sidecars there.

### Shell rules
- Run multi-step Python from a file, not a pipe or `python -c`: `python3 - <<'EOF'` or `graphify-out/_step.py`. Piping into `python3 -` breaks graphify's `multiprocessing` AST pool (`FileNotFoundError: '<cwd>/<stdin>'`, sequential fallback, ~3× slower). Delete `_*.py` at the end.
- Pass `root='.'` (not an absolute path) to `extract(cache_root=…, root=…)`, `build_from_json`, `diagnose_extraction`, `check_semantic_cache`/`save_semantic_cache` and `save_manifest`, so node keys and manifest rows stay relative and `--update` matches.
- `SPEC_PATH` = absolute `<repo>/.claude/skills/graphify/references/extraction-spec.md` (or `~/.agents/skills/graphify/references/extraction-spec.md`). Use the SAME value for the cache read and the cache write, or the next run re-extracts everything.
- Pass `parallel=False` to `extract()` when it is called from a non-file context.

### Steps
1. `detect` → file list. Docs/images go to the semantic pass; code goes to AST.
2. AST: `extract(files, cache_root=Path('.'), root=Path('.'))`.
3. Semantic pass, one `task` call with `tasks[]` (all chunks in one batch, or they serialize). Each subagent must be write-capable; a read-only agent silently drops its chunk JSON.
   - Chunking: 20–25 docs per chunk, grouped by directory. Each IMAGE in its own chunk (vision needs isolated context). Verify `ceil(files/22)` against the list.
   - Give every agent the extraction-spec rules verbatim, an absolute `CHUNK_PATH` (`$PWD/graphify-out/.graphify_chunk_NN.json`), and the absolute `source_file` verbatim. Ask it to return `{chunk, nodes, edges, written}`.
   - Big docs can take ~5 minutes. Use `wait` for the next settled job; do not poll in a loop.
   - Cache-hit reports of `0 files hit` after a previous run with a different root or prompt are normal: expect a full pass.
4. Validate chunks before merging (1-second guard): `file_type ∈ {code, document, paper, image, rationale, concept}`; ids match `^[a-z0-9_]+$`; no duplicate ids; `source_file` starts with the repo root.
5. Merge: AST nodes first, semantic deduped by id, stamp `_origin='semantic'`. `save_semantic_cache(..., prompt_file=SPEC, allowed_source_files=…, partial_source_files=…)`. Coverage check against line counts for text files.
6. Re-extracting some files: skip them in `check_semantic_cache`, then `save_semantic_cache(..., allowed_source_files=those)`. The final rebuild reads everything from cache.
7. `build_from_json(root='.')`, `cluster`, `score_all`. Label communities: dump members to JSON, read them, write a `{community_id: name}` dict (fallback for singletons). Assert community ids are unchanged before reusing a labels dict, since ids shift when nodes change.
8. Step 4.5 health check: `graphify.diagnostics.diagnose_extraction`. Report, do not abort.
9. `to_json(..., community_labels=L)`. The shrink guard (#479) refuses when intentionally replaced semantic nodes vanish. After confirming, call `to_json(..., force=True, community_labels=L)`.
10. `generate()` report, `graphify export html`, `save_manifest` with `_stamped_manifest_files`, `cost.json`.
11. Delete temp sidecars (`.graphify_detect.json`, `.graphify_ast.json`, chunk files) only after everything (images, manifest, labels, HTML) is done. Recreating them costs a re-run.

Image fan-out in Windows runs used one agent per image through the eval `agent()` helper and `wait(hs, raise_errors=False, timeout≈1500)`: 21 images finished in one wave.

### Do not skip steps
The skill requires images, the Step 4.5 health check, the manifest and `cost.json`. Do them in the first pass; do not defer them as "disclosed omissions".

### Reading the health check
Expected on most repos:
- `dangling_endpoint_edges`: mostly `ref_node_*`, `cli_dist_*`, node builtins, or imports of files outside the corpus. Bucket the missing endpoints by `source_file` before worrying.
- `undirected_same_endpoint_collapsed_edges`: an undirected graph folds multi-relation pairs (`imports_from` + `re_exports`). Not data loss unless you asked for `--directed`.
- Real signal: dangling endpoints whose `source_file` is a corpus file (the semantic chunk invented an id), self-loops, and `missing_endpoint_edges`.
- Also surface files that contributed zero nodes (e.g. `.sql` without `tree_sitter_sql` → `pip install "graphifyy[sql]"`), unclassified files, and stale companion artifacts (e.g. a `.graphify_labels.json.sig` left after overwriting its labels). Mention; do not delete unasked.

### Known report gotchas
- `GRAPH_REPORT.md` "Suggested Questions" can still show `Community N` names after labelling (0.9.x). Mention it.
- Slice each report section by heading index. The last section ends at end-of-file: use `t[i:].rstrip()`. `t.index('\n', i)` for the terminator yields an empty section.
- Report token cost as 0-recorded when subagent usage is not surfaced; do not invent a number.
- Typical full run (Tidemark, 22 chunks): ~918 nodes, ~1838 edges, 48 communities, ~322 dangling edges from AST imports/calls. Report them; do not abort.
- Report whether `graphify-out/` is gitignored: `git check-ignore -v graphify-out`.
- `.kts` Gradle files produce no symbols (isolated nodes): expected.
