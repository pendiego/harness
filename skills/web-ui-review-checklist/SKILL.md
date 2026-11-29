---
name: web-ui-review-checklist
description: "Review UI code or pages against the Vercel Web Interface Guidelines (fetched live) with terse file:line findings. Use for review my UI, check accessibility, audit design, review UX, best practices."
---

# Web UI Review Checklist

Review files for compliance with the Web Interface Guidelines. The rules are not stored here: they live at the source below and change over time, so fetch them every review.

Argument: `<file-or-pattern>` (a file path, or a glob/pattern of files).

## How It Works

1. Fetch the latest guidelines from the source URL below.
2. Read the specified files (or ask the user which files/pattern to review, if none were given).
3. Check the code against all rules in the fetched guidelines.
4. Output findings in the terse `file:line` format the guidelines specify.

## Guidelines Source

Fetch fresh guidelines before each review:

```
https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md
```

In omp, fetch it with `read` on the URL (the equivalent of WebFetch). The fetched content contains all the rules and output format instructions; follow its format rather than inventing one.

If the fetch fails, say so and report the review as `Not verified` against the guidelines. Do not review from memory and present the result as compliance with the current rules.

## Usage

When a user provides a file or pattern argument:
1. Fetch guidelines from the source URL above.
2. Read the specified files.
3. Apply all rules from the fetched guidelines.
4. Output findings using the format specified in the guidelines.

If no files are specified, ask the user which files to review.

## Complements

- Pre-delivery UI checks (accessibility, touch targets, states, contrast): `ui-ux-pro-max`.
- Type scale, font pairing, text wrapping and truncation findings: `web-typography-guide`.
- Contrast measurement: `better-colors`. Spatial layout and logical properties: `better-layout`.

Run the specialist skill for its domain and report its findings in this review's `file:line` format when the user asks for a single combined review.
