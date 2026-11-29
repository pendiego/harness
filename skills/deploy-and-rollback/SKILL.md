---
name: deploy-and-rollback
description: "Deploy stage (pstack gap): after a PR merges, release it safely with pre-deploy checks, staged rollout, live smoke on the real artifact, and a pre-written rollback; use for /ps-deploy, \"deploy this\", \"release\", \"rollback\", Vercel/Fly/Railway/npm/app-store releases."
---

# Deploy and rollback

pstack's Shipping playbook stops at the merge. This skill picks up from a merged, verified commit and ends when the release is live, smoke-proven, and the watch window is armed. It never deploys code that did not go through the Shipping/Babysit verdicts.

## Authority
Deploying to production is irreversible-ish and user-visible: it needs the user's explicit go for this release (a standing grant in the request counts). Staging/preview deploys are reversible: just do them. Never bypass a protected environment, required approval, or failing check.

## Steps
1. **Pin what ships.** Record the exact SHA/tag and the verdict that covers it (patch-id rule from playbooks/shipping.md). Deploy that SHA, never "whatever main is now".
2. **Resolve the platform and load its skill first** (poteto-mode non-negotiable): Tauri → skill://tauri-release-and-selfupdate, project-local `.omp/skills/*deploy*` or `.claude/skills/*` if present. Read the repo's own release docs/scripts (package.json scripts, Makefile, .github/workflows/*release*/*deploy*) and prefer them over hand-run CLI.
3. **Pre-deploy gate** (run, don't assume): CI green on the pinned SHA; migrations reviewed for backward compatibility (old code must run against the new schema during rollout); feature flags default-off for risky paths; required env vars/secrets present in the target env (check names only, never print values).
4. **Write the rollback before you need it** in `.audit/<slug>.deploy.md`: previous good version/deployment id, the exact rollback command (e.g. `vercel rollback <id>`, `fly releases rollback`, re-tag + redeploy previous SHA, `npm dist-tag add pkg@prev latest`), data/migration reversal or forward-fix plan, and the trigger thresholds that force it (error rate, p95 latency, failed smoke step, crash rate).
5. **Stage it.** Preview/staging first → smoke there → canary/percentage or single region when the platform supports it → full rollout. Each step ends in a check (principle-sequence-verifiable-units).
6. **Smoke on the real artifact** after each stage: hit the deployed URL/binary through the project verify skill (skill://create-verification-skill output) or the driver (browser, CLI run). Prove the load-bearing behavior from the intent file's `## Done when`, plus health endpoint and one error-free critical path. "Deploy succeeded" from the platform is not evidence.
7. **Decide.** Any trigger hit → run the pre-written rollback immediately (no permission needed to roll back to the previous verified state), confirm the old version serves, then open an incident via skill://post-release-watch. Clean → continue the rollout.
8. **Arm the watch.** Hand off to skill://post-release-watch with the release id, rollback command, and thresholds. Tag/changelog/release notes per the repo's convention (skill://technical-writing + skill://unslop for notes).

## Record
Append each stage to the decision trail (skill://show-me-your-work if running long): stage, SHA, deployment id, smoke result, decision.

**Reply:** what shipped (SHA, deployment id, URL), each stage's smoke evidence, rollback command and thresholds, and the watch window armed.
