---
name: omp-extension-parse-error-triage
description: "Use when omp reports \"Failed to load extension ... Failed to parse extension source for dependency rewriting\" for a ~/.omp/agent/extensions/*.ts file"
---

# omp extension parse-error triage

omp's message truncates the actual parser error. Get the exact location:

```bash
cd ~/.omp/agent/extensions && bun build --no-bundle <file>.ts >/dev/null && echo PARSE_OK
```

Bun prints line:col (e.g. `Expected ")" but found ";"`, `Expected "finally" but found end of file`).

## Known cause
Interrupted or overlapping writes leave a spliced line: one line cut off mid-identifier and followed by a copy of the block's opening lines. Example: `sessions.delete(ctx.sessionnknown>("session_shutdown", (_event, ctx) => {` at the end of a handler. Fix: delete only the spliced/garbage lines with `edit` (CUT the range) so the intact copy of the block is left. Don't rewrite the handler.

## Verify
Rerun the `bun build --no-bundle` command until it prints PARSE_OK. That checks syntax only; restart omp to load the extension for real. If other files were written at the same time, check them for the same splice.
