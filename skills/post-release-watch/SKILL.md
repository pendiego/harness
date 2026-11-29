---
name: post-release-watch
description: "Maintain stage (pstack gap): watch logs, errors and metrics after a release, triage incidents to root cause, and loop findings back into Plan; use for /ps-watch, \"monitor the deploy\", \"is prod ok\", incident triage, error spikes, regressions after release."
---

# Post-release watch

pstack has no Maintain stage. This skill closes the loop: watch the release, triage what breaks, fix root causes through the normal pstack pipeline, and feed lessons back into Plan and into the harness.

## Inputs
Release id/SHA, rollback command and thresholds (from skill://deploy-and-rollback's `.audit/<slug>.deploy.md`), and the observability sources the project actually has. Discover them, don't guess: platform logs CLI (`vercel logs`, `fly logs`, `railway logs`, `kubectl logs`, `journalctl --user -u <svc>`), error trackers (Sentry/etc. via CLI or MCP if configured), analytics/metrics dashboards, health endpoints, app-store crash consoles, GitHub issues opened since the release. Record which sources exist and which are missing as a gap.

## Watch window
1. **Baseline first** (principle-explain-the-number): read the same signals for the previous release window so a number has something to compare to. A count without a baseline is not a regression.
2. **Arm the loop.** Use omp loop/goal mode (or `/ps-auto` with a predicate) with a cadence sized to traffic: e.g. every 10 min for the first hour, hourly to 24 h. Each tick: health endpoint, new error signatures (group by message+top frame), error rate and p95 vs baseline, new issues mentioning the feature. Exit predicate: window elapsed with no trigger, or an incident opened.
3. **Triggers** = the thresholds from the deploy file. A trigger → roll back first (restore service), investigate second.

## Incident triage
1. **Severity:** user-facing breakage or data risk → SEV-high (roll back now, notify the user); degraded/noisy → SEV-med; cosmetic → SEV-low (issue only).
2. **Reproduce** on the real artifact or from logs; capture the exact request/stack/input.
3. **Root cause** with skill://systematic-debugging and principle-fix-root-causes; for runtime evidence use poteto-mode playbooks/runtime-forensics.md or trace-forensics.md. A guard that hides the symptom is not a fix.
4. **Fix through the pipeline:** `/ps-build` (bug-fix playbook, skill://tdd regression test) → `/ps-clean` → `/ps-prove` → `/ps-ship` → `/ps-deploy`.
5. **Postmortem note** in `.audit/incidents/<date>-<slug>.md`: timeline, signal that caught it (or should have), root cause, fix, and what would have caught it before release.

## Loop back (the point of this stage)
- Product: each SEV-med+ finding becomes a tracked issue or a new skill://intent-brief file, so the next Plan starts from it.
- Verification: a bug the verify skill missed → skill://maintain-verification-skill to add the check.
- Harness: a mistake agents keep repeating → skill://correct; a session lesson → skill://reflect.
- Missing observability source → issue to add it (you cannot watch what you cannot see).

**Reply:** sources watched (and missing), baseline vs current numbers, incidents with severity/root cause/fix status, rollbacks performed, and what was fed back to Plan and the harness.
