---
name: align-design-against-reference-repo
description: "Use when asked to revise/review an existing implementation against an external reference repo or design (GitHub project, spec, article): extract the reference's mechanisms, map them to host surfaces here, implement the missing host-side checks, and verify with a mock plus one live run. Not for greenfield design."
---

# Align an implementation against a reference repo

Trigger: "revise com base nesse repo", "review X against Y", a spec/article/repo that is supposed to be the
standard. The reference is a **spec of invariants and validation mechanisms**, not prose to restate.

## 1. Read the reference's mechanics, not its README

Clone it (`git clone --depth 1 <url> /tmp/<name>`) and read the files that *decide* things:
types, validators, and the code path that applies a decision. The README states intent; the types state
the contract. Grep for the nouns: `struct|enum|fn`, `validate|reject|fallback|abstain`.

Kind of file that pays: `…/engine/src/<feature>_routing.rs`, `…/core/src/lib.rs` (input/output types),
`…/workflow.rs` (preconditions, rejection reasons, outcome recording). Read the validation function in
full — its branch order IS the specification.

## 2. Build a mapping table before touching code

`reference mechanism → host surface here → present | missing | deliberately different`. Keep the row
count small; each row becomes either a diff or a documented refusal. This table is the deliverable that
makes the review falsifiable.

Worked example (porting Keel's selector contract into an omp extension):

| Reference | Host surface | Gap found |
|---|---|---|
| `SelectionInput { state, candidates[{id, description}] }` | request state + config-derived candidates | answers were free labels, not host-prepared options |
| `validate_selected()` → `invalid_id \| stale_revision \| expired \| stale_read_set \| unauthorized` | apply-time resolve of the chosen target | no fingerprint, no TTL, no revision check |
| `FallbackReason` enum | log records | free-text error, uncountable |
| `with_observed_outcome()` | post-execution hook | decision logged, outcome never |
| "a selector result never grants permission" | host permission gate | verify that the ported code only *adds* objections |

## 3. Host-side checks are the port; the model call is not

The reference's value is almost never in the prompt. It is in: identity of the payload, freshness
(revision / read-set fingerprint / expiry), eligibility, abstention thresholds, and typed fallbacks.
Implement those first; they are pure functions and cheap to test.

Two rules learned the hard way:

- **Identity is the exact payload, never a normalized or redacted form.** A cache key or an approval
  must not be reusable for different arguments (a write to the same path with different content is a
  different action). Redaction is for the outbound copy only.
- **A refusal must not be sticky.** Cache approvals, re-decide refusals — otherwise one false positive
  repeats for the whole TTL with no escape.

## 4. Verify with a mock, then once live

- Deterministic scenarios against a local mock endpoint (marker strings in the payload select the
  answer), pointing the config's endpoint at it. Prove each branch: accepted choice, unknown choice,
  low-confidence abstention, refusal, and the outcome record.
- Then one live run against the real dependency, and read the structured log rather than the UI.
- Re-run the project's own gate (tests + build + typecheck + secret scan) and re-run the strict
  typecheck *after* the last edit: a runtime test runner (`bun test`) does not typecheck, and a missing
  field on a state type only shows up in `tsc`.

## 5. Write the invariants into the code and the tests

Every imported invariant gets one comment where it is enforced and, where possible, one test that fails
if it stops holding (`unknown candidate id → rejected`; `refusal is not cached`; `revert ≠ manual
choice`). Put the mapping table in the README with a link to the reference, so the next reader sees why
the shape is what it is.

## 6. Say what you did not port, and why

A reference with more mechanisms than the host can honour needs an explicit "deliberately not ported"
list with the cost of porting it (e.g. swapping the tool catalog per turn invalidates the prompt cache;
a technique that needs an interception point the host lacks). Silence here reads as an oversight.

Also state which of your own earlier claims the reference proved wrong — that is the point of the review,
and it is the part a reader trusts.

## Boundaries

- Never widen what leaves the machine as a side effect of "aligning": a new outbound field is a new
  data class, so it ships behind its own config flag with its own redaction.
- Never let the ported check become the sole authorization for a destructive action: the host's
  deterministic rule stays in front.
