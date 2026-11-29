---
name: intent-brief
description: "Plan stage (pstack gap): turn a vague or noisy request into a checkable intent file (goal, non-goals, done predicate, constraints) before any code; use for /ps-plan, \"what exactly should this do\", unclear requirements, or before unattended/autopilot runs."
---

# Intent brief

pstack has no planning skill on purpose ("the best spec is code"). This fills the one gap it leaves: a short, checkable statement of intent that later stages verify against. It is not a design doc and never a substitute for reading the code.

## When
- The request is vague, noisy, or mixes several asks.
- Work will run unattended (`/ps-auto`, autonomous-run, autopilot playbooks): the run needs a predicate it can check without you.
- Two people (or two agents) could read the ask differently and both be "right".

Skip it for a one-file change with an obvious test.

## Steps
1. **Restate.** One sentence for the user's goal, one for the smallest change that meets it (poteto-mode first-message rule). Quote the user's own words for anything scope-defining.
2. **Ground it in the code, not in questions.** Read what exists first (skill://how for unknown code, skill://why for "why is it like this"). Answer every question you can by reading or running something (playbooks/prototype.md). Only questions no experiment can settle go to the user, batched in ONE `ask` form, each with your recommended default preselected (principle-never-block-on-the-human: on timeout, proceed with the defaults and say so).
3. **Write the intent file** at `.audit/<task-slug>.intent.md` (create `.audit/`, keep it uncommitted unless the repo already tracks it):

   ```markdown
   # <task title>
   ## Goal            one sentence, user's words
   ## Done when       checkable predicate(s): command + expected result, or observable behavior on the real artifact
   ## Non-goals       what we will NOT touch, explicitly
   ## Constraints     compat, perf budgets, platforms, deadlines, forbidden deps
   ## Decisions       question → answer → source (user quote | file:line | experiment)
   ## Risks           what could break elsewhere (seed for skill://blast-radius)
   ## Route           next pstack step: /ps-design | /ps-build | figure-it-out
   ```
4. **Make "Done when" executable.** Each predicate must be something a verifier subagent can run without asking you. "Works well" is not a predicate; "`bun test src/auth` passes and login on http://localhost:3000 redirects to /home" is.
5. **Route.** Crosses a function boundary → `/ps-design` (architect). Big/risky/multi-phase → skill://figure-it-out with this file as input. Unattended → also start skill://show-me-your-work. Otherwise `/ps-build`.

## Downstream contract
- `/ps-prove` and autonomous-run check against `## Done when`; never relax it to declare victory.
- Scope creep found later is appended to `## Decisions` with its source, not silently absorbed.
- post-release-watch feeds incidents back here (or into a new intent file) so Maintain loops back to Plan.

**Reply:** the restated goal, the done predicate(s), what you decided without asking (and why), and the routed next step.
