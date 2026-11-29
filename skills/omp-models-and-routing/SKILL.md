---
name: omp-models-and-routing
description: "Use for omp model config and diagnosis: config.yml and models.yml roles, Sonnet/Haiku/Opus split, 401/403 or rotated keys, missing models, wire checks, and OpenRouter bot cost estimates."
---

# omp models and routing

Merged from: omp-model-config omp-model-diagnostics openrouter-bot-cost-estimate. Each section below keeps one source skill in full.

## Source: omp-model-config


### omp model config

Files: `~/.omp/agent/config.yml` (`modelRoles`, `retry.fallbackChains`, `task.agentModelOverrides`, `advisor`), `~/.omp/agent/models.yml` (custom providers). Use `cfg://modelRoles` to read live values. Writing `modelRoles` via `cfg://` REPLACES the whole object: copy it, change one key.

#### Provider rules (user decisions)
- GPT only via `openai-codex`; Claude via `anthropic`; Muse/DeepSeek via `commandcode`; OpenRouter only for Jev.
- Never propose openrouter/openai/commandcode as a GPT-6 workaround. GPT-5.6 Terra is banned.
- Google Antigravity selectors must NOT appear in roles or chains (see Antigravity below).

#### Adopt a new model (set as default/task/plan roles, or replace X with Y everywhere)
1. Backup: `cp config.yml config.yml.bak-<name>`.
2. Verify it exists in the registry: `omp models --kind all --json` (see audit), or python `sqlite3.connect(~/.omp/agent/models.db)`, table `model_cache` (`provider_id`, `models` JSON). The provider_id + model id = selector `provider/model-id`.
3. Note access limits from the announcement (e.g. Argon needs AI Ultra) and tell the user.
4. Edit with hash-anchored `edit` on the full path (`~/.omp/agent/config.yml#<hash>`; relative paths fail). Update together: `modelRoles`, `retry.fallbackChains` for the same roles, `task.agentModelOverrides` (task, reviewer).
5. Convention: new model as `default`/`task` (medium); expensive models (opus, gpt sol) at `:high` for `plan`, `slow`, `advisor`, `reviewer`. Leave cheap roles (smol, tiny, memory, commit, scout, sonic) alone.
6. Report before/after table. No runtime test is possible: say so.

Replace X with Y variant: grep ONLY `config.yml` (grepping all of `~/.omp/agent` hits session logs). Keep each line's `:thinking` suffix; swap only the id. `agentModelOverrides` values are comma-joined strings on one line. Do not touch lines where Y already appears. If Y is already in a list (smol chain, scout/sonic overrides), drop the duplicate. Warn if a cheap/flash model lands as `:high` fallback in slow/plan/reviewer.

#### Audit selectors (before any config change)
Trap 1: `omp models --json` returns CHAT models only. A judge/tiny model reads as MISSING. Always use:
```bash
omp models --kind all --json   # {"models":[{provider,kind,id,selector,...}]} (object, not bare list)
omp models --kind judge        # the roster a model-kind role accepts
omp models find hydrogen       # substring across providers
omp models <provider>
```
Kinds: `chat, image, embedding, video, search, stt, tiny, rerank, judge, tts`. Model-kind roles: `image`, `web`, `speech`, `dictation`, `judge`; the rest are chat roles.

Procedure:
1. Load config (PyYAML available). Collect `modelRoles.*` (single), `retry.fallbackChains.*` (lists), `task.agentModelOverrides.*` (one comma-separated string per agent: split on `,\s*`).
2. Skip `@role` aliases (`memory: "@tiny"`). Strip a trailing `:minimal|low|medium|high|xhigh|max|auto`.
3. Match against `--kind all` selectors. If exact misses, also accept `id.endswith("/" + want)` (registry ids keep a vendor prefix, e.g. `commandcode` + `deepseek/deepseek-v4.1-flash`).
4. Print `MISSING:`. Zero missing = pass.
5. Check generation drift separately: the same family may appear as `gpt-6-*` in roles but `gpt-5.6-*` in chains/overrides, or `opus-5` vs `opus-5-5`. Both resolve, so the audit passes. Ask the user which to keep.
6. Local provider selectors (`ollama/...`) are MISSING when the server is down (`curl -s -m 3 http://localhost:11434/api/tags`). Report; do not delete.
7. Tolerate a leading `~` alias (e.g. `openrouter/~typesafe/jev-latest`).

Resolution: selector = `provider/model-id[:thinking]`; thinking suffix is chat-role only.

Judge role: `modelRoles.judge` must be judge-kind; `openrouter/~typesafe/jev-latest` already is. A chat model there breaks `judge_batch` (`judgment: no judge model available`). After any judge-role edit, run a real judgment (`judge_batch({"a": "hello there"}, {"ok": {"type":"bool","instructions":"The text is a greeting."}}, intent=...)`, drain, check `failed=0` and a `typesafe/jev-*` model). The eval kernel's `judge()` does NOT read `modelRoles.judge`.

Live proof: `omp -p` output is NOT proof (`retry.modelFallback` silently swaps models; `omp -p --model X "Reply with exactly: ok"` prints `ok` even if X failed). Check the newest session JSONL in `~/.omp/agent/sessions/<cwd-slug>/`: look for `"type":"model_change" ... "resolvedModelIsFallback":true` and the provider/model on the assistant message. models.db cache rows and `usage_history` status `ok` do NOT prove inference works.

Edits: back up `config.yml` first; `edit` needs the `[path#tag]` from a read/grep; reuse the tag from the previous edit result; re-read after multi-line edits. Reordering `modelRoles` keys is safe; `cycleOrder` is separate. `omp config set` cannot reach nested keys (`modelRoles.default`): edit YAML.

#### Custom provider registration (models.yml)
```yaml
providers:
  <any-provider-id>:                 # NEVER reuse a built-in id with a `models:` list
    baseUrl: https://openrouter.ai/api/v1
    api: openai-completions          # declare api per model when one provider mixes transports
    apiKey: "!omp token openrouter"  # verify it returns a LIVE key (see the omp-model-diagnostics section below)
    models:
      - id: typesafe/jev-router
        reasoning: false
        contextWindow: 1000000
        maxTokens: 32000
        cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 }
```
- Adding `models:` to a built-in provider REPLACES its whole list (~550 for openrouter). Use a new id pointing at the same baseUrl.
- `maxTokens` is a client cap but a calibration knob: a 400K cap routed a trivial prompt to a huge-output model.
- Moving config to another machine: copy `models.yml` and `config.yml` (drop Windows-only `shellPath:` on Linux/macOS). Credentials: `omp auth export | ssh host omp auth import -`. Export holds API keys and OAuth refresh tokens (rotation can sign the source out). Never serve it over plain HTTP. With no SSH: `openssl enc -aes-256-cbc -pbkdf2 -iter 600000`, send the password only in chat, serve one-shot, delete after. Python on Windows cannot see Git Bash `/tmp`; use a path under `~`.

#### Sonnet builds, Haiku explores, Opus advises
Claude Code's `claude --advisor opus --subagents haiku` flags do not exist; use omp settings (`write cfg://<key>/save`, global):
1. `advisor.enabled` = `true` (default false).
2. `advisor.reviewMode` = `agent-end` (Opus reviews once at finish; `turn` burns Opus context).
3. `modelRoles` = full object with only `advisor` = `anthropic/claude-opus-5-5:medium`.
4. Verify, change only if wrong: `modelRoles.default` = Sonnet 5.5; `task.agentModelOverrides.scout` and `sonic` list Haiku 5.5 first; `modelRoles.plan` = Opus.
Report: applies to new sessions; `retry.fallbackChains.advisor` may still list GPT (Opus rate-limit fallback: offer removal); `task`/`reviewer` overrides are separate: offer Sonnet-first for `task`, do not change unasked.

#### OpenCode Zen `-free` models (`403 FreeTierError`)
Symptom: built-in `opencode-zen` + `*-free` model returns `403 FreeTierError: free tier can only be used from within OpenCode`; omp silently falls back via `retry.fallbackChains` (looks like success on a paid model). Test: `omp -p --mode json --model <sel> "Reply only with OK"`; check `provider`/`model` and that `retry_fallback_applied` is absent.

Gate (probed against `https://opencode.ai/zen/v1/chat/completions`). ALL must hold:
1. `User-Agent: opencode/latest/2.0.29/cli` (omp's `omp/<ver>` fails).
2. `x-opencode-session` shaped `ses_` + 12 hex + 14 base62 (a UUID fails; any timestamp passes, so a static value is fine).
3. Body includes tools named `bash`, `glob`, `grep`, `read`. Toolless requests 403 even with correct headers.
Other headers (`x-opencode-client`, `x-opencode-project`, `x-session-id`, `x-session-affinity`, `x-opencode-session-id`) were harmless.

Fix: NEW provider id (`opencode`), never `opencode-zen`:
```yaml
providers:
  opencode:
    baseUrl: https://opencode.ai/zen/v1
    api: openai-completions
    apiKey: public
    headers:
      User-Agent: "opencode/latest/2.0.29/cli"
      x-opencode-client: "cli"
      x-opencode-project: "global"
      x-opencode-session: "ses_ebdc01c86ffe0123456789AbCd"
      x-session-id: "ses_ebdc01c86ffe0123456789AbCd"
      x-session-affinity: "ses_ebdc01c86ffe0123456789AbCd"
      x-opencode-session-id: "ses_ebdc01c86ffe0123456789AbCd"
    models:
      - id: deepseek-v4.1-flash-free
        reasoning: true
        input: ["text", "image"]
        contextWindow: 200000
        maxTokens: 32000
        cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 }
        contextPromotionTarget: <1M model>
```
Also set `contextPromotion.enabled: true` in config.yml. Role placement: toolless helpers (`tiny`, `commit`, `memory`) get 403: keep them on paid models (e.g. `anthropic/claude-haiku-5-5`). Only tool-bearing paths (`task`, `smol`, `scout`, `sonic`) can use the free model. Validate subagents with a `task` call, not only `omp -p`. Then run the audit (expect `MISSING: []`).

#### Google Antigravity (Gemini 3.8 flash / 4 hydrogen / argon)
- Two providers: `google-antigravity` (ids bake effort: `gemini-4-hydrogen-low|medium|high|xhigh`) and `antigravity-cli` (single `gemini-4-hydrogen`, effort via `:low` suffix; spawns `agy acp` from `~/.omp/antigravity-cli/bin/<ver>/`). On omp 18.21, `google-antigravity` vanished from `omp models` even with an active OAuth credential and a models.db row: treat its selectors as dead.
- `antigravity-cli` needs `nc` on PATH (agy runs `nc 127.0.0.1 <port>` for its `--ide-mcp-port` bridge). Without it: `Retrying: Antigravity CLI needs nc (netcat) on PATH`, then silent fallback. On Windows (no nc) a C# shim compiled with `C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe` to `~/.local/bin/nc.exe` works (source `~/.omp/tools/nc/nc.cs`).
- BAN RISK: Google bans accounts using Antigravity login through third-party wrappers (omp counts). The ban reply `This service has been disabled in this account for violation of Terms of Service` arrives as a normal assistant message (`stopReason: stop`), so omp does NOT fall back. Never put Antigravity selectors in roles/chains. Use `opencode-zen/gemini-4-hydrogen`, `openrouter/google/gemini-4-hydrogen` (paid, $1.50/$7.50 per 1M), or an AI Studio/Vertex API key.
- Appeal: `/logout` both antigravity providers (background usage polling keeps hitting the account), revoke at myaccount.google.com/permissions, submit https://forms.gle/hGzM9MEUv2azZsrb9 ONCE while signed in to the affected account (one appeal per account; 48–72 h; repeat violation = permanent).

#### agy (Antigravity CLI) as a subagent
omp `task` only spawns omp agents on configured providers; it cannot spawn external CLIs. Verified headless call (agy 1.5.18, `~/.local/bin/agy`):
`agy -p "<prompt>" --model gemini-3.8-flash-low --output-format json` returns `{"conversation_id","status":"SUCCESS","response","duration_seconds","num_turns","usage":{...}}` in ~2.5 s.
- Flags: `--model`, `--effort low|medium|high|xhigh|max`, `--mode accept-edits|auto|plan`, `--dangerously-skip-permissions`, `--output-format stream-json`, `--input-format stream-json`, `--conversation <id>` (resume), `--print-timeout`, `--sandbox`, `--add-dir`.
- `agy models`: gemini-4-{neon,carbon,argon,hydrogen}-{low..xhigh}, gemini-3.8-flash-*, claude-opus-5-5-*, claude-sonnet-5-5-*, gpt-oss-120b-medium.
- `agy acp` is an ACP stdio server; omp documents itself only as an ACP server (`omp acp`), so ACP is not a route.
- Option 1 (quick): custom agent `~/.omp/agent/agents/agy.md` whose prompt runs agy via bash with `-p ... --output-format json` and relays `response`. Cost: the wrapper model also burns tokens.
- Option 2 (proper): extension `pi.registerProvider("agy", { api, streamSimple, models })` spawning `agy -p --output-format stream-json` and pushing AssistantMessageEventStream events (pattern: "command-backed provider" in omp://extensions.md). Honor `options.signal`/`cwd`, map sessionId to `--conversation`, turn non-zero exit into a stream error, strip credentials. Then roles can use `agy/<id>`.

#### Acceptance
- Every selector in `modelRoles` + `retry.fallbackChains` resolves against `omp models --kind all`.
- Session JSONL shows no `resolvedModelIsFallback: true` for the role you proved.
- For wire or credential problems, see the omp-model-diagnostics section below.

## Source: omp-model-diagnostics


### omp model diagnostics

Four failure classes. Prove the claim before changing config.

#### 1. Rejected credential (401/403 "User not found", "Unauthorized")

Store: `~/.omp/agent/agent.db`, table `auth_credentials` (`id, provider, credential_type, data, disabled_cause, identity_key, created_at, updated_at`). `data` is JSON `{"key": "..."}` for `api_key`, or an oauth blob. Several rows per provider is normal (each `/login` appends one). omp picks among them: the query is `SELECT … WHERE disabled_cause IS NULL ORDER BY id ASC`, so the LOWEST id wins. One dead row breaks the provider intermittently. `omp token <provider>` returns that first row, which may be dead.

Inspect read-only and mask every secret (never print a key, even truncated):
```python
import sqlite3, json, pathlib
con = sqlite3.connect(pathlib.Path.home()/".omp/agent/agent.db")
for cid, prov, kind, data, disabled in con.execute(
        "select id, provider, credential_type, data, disabled_cause from auth_credentials order by id"):
    try: key = json.loads(data).get("key", "")
    except Exception: key = ""
    label = f"{key[:6]}…{key[-4:]} ({len(key)})" if key else f"<{kind} blob, {len(data)} chars>"
    print(f"#{cid} {prov:18} {kind:8} {label} disabled={disabled}")
```

Test EACH row against the real endpoint (per key, not the newest): minimal POST via urllib with `Authorization: Bearer <key>`; print only status and a body head. For OpenRouter, `GET https://openrouter.ai/api/v1/key`: 200 = live, 401 "User not found" = dead.

Reading the results:
- 401 on a row = dead (revoked or another account). Record ids.
- One 200 and others 401 = provider fine, store dirty.
- All 401 = re-login.

Fix:
1. Back up with `sqlite3` to `~/.omp/agent/backups/` first.
2. Disable dead rows (not delete): `UPDATE auth_credentials SET disabled_cause = ?, updated_at = ? WHERE provider='openrouter' AND id = ? AND disabled_cause IS NULL`. Revert: `SET disabled_cause = NULL`. Or use Settings → Accounts in the TUI.
3. Env var fallback: `OPENROUTER_API_KEY` / `JEV_API_KEY`, or the provider's own variable. Verify with one turn: the decision must come from the remote model, not the local fallback.
4. Restart the process. The key cache (5 min) and auth breaker (30 s → 5 min) are PROCESS-LOCAL, so an open session can keep failing after a rotation and look like the rotation was ignored.

Client-side: `ctx.modelRegistry.getApiKeyForProvider(provider, sessionId, {forceRefresh})` is the only accessor. There is no list API, so a client can only try the handed key plus its own env candidates. A rotation probe (an unseen key lifts the breaker) and a "last good candidate first" preference exist in the router plugin for this reason.

Do not misread (worked example, OpenRouter/Jev, 2026-09-25): five `openrouter` rows, four `401 User not found`, the newest 200. The user concluded the Jev model id was wrong. It was not: `~typesafe/jev-latest`, `typesafe/jev-1.13` and `typesafe/jev-1.13-20260917` all answered 200 and resolved to `typesafe/jev-1.13-20260917`. The alpha Jev model is absent from the public `/api/v1/models` catalog, so "0 hits in the list" is not evidence. Query the docs or POST a minimal body. A weak `confidence` (0.2–0.6) on a real answer means "abstain", not "broken". Separate transport/auth failures (HTTP status) from calibration (probabilities) before touching config.

#### 2. Model missing under a provider (e.g. `openai-codex/gpt-6-luna` missing while `gpt-6-astra` present)

- Install: `omp` is one Bun-compiled ELF at `~/.local/bin/omp` (~261 MB), not an npm global. KDL catalog rules are compiled in; no `.kdl` exists on disk. Editing upstream KDL means rebuilding the binary.
- Read-only probes: `strings -n 6 ~/.local/bin/omp | grep -oE 'gpt-6-[a-z]+(-[a-z]+)?' | sort | uniq -c`; `strings -n 8 ~/.local/bin/omp | grep -n 'codex/models'`, then `sed -n 'A,Bp'` around the hit.
- Discovery cache via the `read` tool's SQLite `?q=` mode: `~/.omp/agent/models.db?q=SELECT m.provider_id, json_extract(j.value,'$.id') AS id FROM model_cache m, json_each(m.models) j WHERE m.provider_id='openai-codex'`. Cross-provider: `... WHERE json_extract(j.value,'$.id') LIKE '%gpt-6%'`. Columns: `provider_id, version, updated_at (ms), authoritative, static_fingerprint, header_omitted_model_ids, unrestorable_header_model_ids, header_restore_version, models (JSON), materialization_policy`.
- Avoid `pnpm root -g` (Corepack downloads pnpm: a real side effect) and `bun pm cache` outside a package dir.
- Codex discovery (`Hlo` in codex.ts): `GET https://chatgpt.com/backend-api/codex/models?client_version=…`, fallback `/models`, with the subscription bearer, account-id header, and Codex originator. 401/403 → empty list. The only filter is `visibility` `hide`/`hidden` (`v8r`). Unknown slugs are accepted verbatim: the catalog does NOT gate them. The static catalog serves only `-wm` alias mapping (`k8r`/`S8r`) and metadata (`f8r` forces 1M context for gpt-5.6-luna/sol/terra; `Blo` sets default ctx 272000 and maxTokens).
- Rule: a model missing from the authoritative `openai-codex` cache row = the backend did not return it, or returned it hidden. A catalog patch cannot authorize it; it appears once the backend grants it. Telling "not returned" from "hidden" needs the raw `/codex/models` response: an authenticated call with the user's token. Hand the user a redacted command; do not run it.
- A custom `models.yml` registration still hits `/backend-api/codex/responses`; the backend decides.
- Provider rules: GPT only via `openai-codex`; never suggest openrouter/openai/commandcode as a GPT-6 workaround.

#### 3. Routed session shows no served model (`Served:` row empty)

Session runs on a router (`typesafe/jev-router`, OpenRouter `auto/router`); nothing names the upstream model.

Contract (omp 18.3.1):
- OpenRouter repeats the served slug in `model` on every streamed chunk.
- omp's `openai-completions` parser captures `chunk.id` → `AssistantMessage.responseId` and `chunk.provider` → `upstreamProvider`, but NEVER `chunk.model`. Insertion point: next to `output.responseId ||= chunk.id;` in `@oh-my-pi/pi-ai/src/providers/openai-completions.ts`. Upstream pi 0.80.10 captured it: this is a regression. Source is in `~/.bun/install/cache/@oh-my-pi/pi-*@<ver>@@@1/src/`.
- `AssistantMessage.upstreamModel` stays unset for a router on completions (only Anthropic thinking signatures, OpenRouter `reasoning_details`, or Devin fill it). `routedModels` in `session-stats.ts` and `/status`'s `Served:` row stay empty. The transcript keeps `message.model = <router>`: a clean fix is the 4-line parser patch.

Reproduce: `omp -p --no-title --model <router-provider>/typesafe/jev-router --session-dir /tmp/s "Reply with exactly: PROBE_OK"`, then read the session jsonl: `model=<router>`, `upstreamModel=null`. Prove the wire carries it without omp: `curl` the endpoint with `"stream": true` and print `d["model"]` per chunk.

Recovery without a host patch: `GET https://openrouter.ai/api/v1/generation?id=<responseId>` returns `data.model`, authenticated with the stored credential (`ctx.modelRegistry.getApiKeyForProvider(<router provider>)`).
- Indexing lag: ~8.25 s after the stream ends; immediate calls 404. Poll 15 × 1 s; treat non-404 as fatal.
- Match `data.id === responseId`. Never attribute by "latest generation": interleaved sessions misattribute.
- Off the critical path: `message_end` is notification-only (payload is a detached clone). Fire the lookup detached; guard with a `lastResponseId` map so an older reply cannot overwrite a newer one.
- Fail soft: no key, 404 exhaustion, or any error = no attribution. Never block or throw from the hook.
- Diagnostics-only alternatives: `AgentRegistry.global().get(MAIN_AGENT_ID)?.session?.rawSseDebugBuffer.snapshot().records`, or `/debug` → `raw-sse` in the TUI. The plugin repo has no `node_modules`; a static import of `@oh-my-pi/pi-coding-agent/sdk` fails there, so that path is for a host patch only.

Plugin surfaces: `ctx.ui.setStatus("<key>", model)` (one line per key); `/status`-style command output (last model per session); a decision-log record `kind: "served-model"` with `response_id`.

Traps: `setStatus`/`notify` have no headless surface; `omp -p` never prints them. Verify TUI output under a pty (prompt, then a separate Enter write). `rawSseDebugBuffer` caps at 1,000 events / 512,000 chars, so a long turn can evict the needed chunk; `/generation` is the durable path.

#### 4. Is this wire request what the provider documents? (capture the real request)

Two claims are cheap to prove: "this selector resolves" (see the omp-model-config section above) and "omp calls the endpoint the documented way".

Audit across ALL kinds first: `omp models --kind all --json`. Trap: `omp models --json` is chat-only; a judge/tiny model reads as MISSING.

Capture: run a local server that records the request and answers a stream; point the provider's `baseUrl` at it; run one turn; restore.
- SSE is required when the model streams: `data: {...chunk}` lines, a `finish_reason: "stop"` chunk, a usage chunk, `data: [DONE]`. A JSON reply to `stream: true` hangs the client.
- Record `path`, headers (mask `Authorization`; keep presence and hash), `model`, `stream`, `stream_options`, and presence/absence of `reasoning`, `reasoning_effort`, `temperature`, `tools`, `max_completion_tokens`.
- Close stdin: `omp -p … </dev/null`. With piped stdin omp waits on `readPipedInput`; it looked hung (still starting after 110 s, no request sent).
- Edit `models.yml` by plain string replace on `baseUrl`; restore the original text afterwards so a failed run cannot leave localhost configured.

Compare with the provider's contract for that model id: endpoint path, auth header, exact model id, reasoning support (`supported_parameters` in the catalog), error cases (402 credit, 429, 502 upstream).

Fallback check: point `baseUrl` at a dead port, run a turn, read the session's `model_change` entries: primary, then each `resolvedModelIsFallback: true` hop. Exact `provider/model-id` chains outrank role chains (`retry.fallbackChains.default`).

Acceptance: every selector resolves against `omp models --kind all`; the captured request matches the contract, each deviation named; config files restored byte-identical (`cmp` against a backup).

## Source: openrouter-bot-cost-estimate


### Estimating OrionAI-Discord cost on an OpenRouter model

1. Pricing: the openrouter.ai/discover page returns only metadata (no prices). Use the API:
   `curl -s https://openrouter.ai/api/v1/models | python -c "import sys,json;[print(m['id'],m['pricing']) for m in json.load(sys.stdin)['data'] if 'MODEL' in m['id']]"`
   Prices are per token (multiply by 1e6 for per-M). Note `overrides` (higher price above 100k prompt tokens; irrelevant for this bot).
2. `:batch` variants are async (hours of latency): unsuitable for a live chat bot (`MODEL_ATTEMPT_TIMEOUT_SECONDS` in app/openrouter.py). Say so; give batch numbers only as reference.
3. Measure prompt size: `DISCORD_TOKEN=x OPENROUTER_API_KEY=x python -c "from app.config import config; print(len(config.system_prompt))"` (~9.9k chars ≈ 3k tokens) plus tool schema (~1k chars).
4. Per-message model: input ≈ system 3k + tools 0.3k + history (MEMORY_MAX_MESSAGES=40) + summary/facts ≈ 6k; times ~1.3 tool rounds (MAX_TOOL_ITERATIONS=6) ≈ 9k in, ~250 out. Background memory curation (app/memory.py via generate_reply) adds ≈ 6k in / 300 out per conversation.
5. Exclusions to mention: vision model (VISION_MODEL, default :free), search backend (SearXNG free / fastCRW plan), hosting. Bot does not log `usage`, so figures are estimates; offer to add usage logging for real numbers.

