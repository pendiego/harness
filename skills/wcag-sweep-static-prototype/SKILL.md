---
name: wcag-sweep-static-prototype
description: "Use for WCAG 2.2 AA sweeps of static web prototypes in headless WebKit (axe per state, 1.4.10/1.4.12 at 320px, non-text contrast, focus return) and writing an a11y handoff with correct classifications."
x-omp-provenance:
  generator: manage_skill
  created: 2026-11-29T18:46:42.525Z
  updated: 2026-11-29T18:46:42.525Z
  sessions:
    - 01a227b3-18a2-77ed-ae71-bb725df558b7
  projects:
    - ~/Projetos/alagamentos-pelotas
---

# WCAG 2.2 AA sweep for a static prototype + handoff

## Automated (axe per state)
- Inject axe in the app tab: `https://cdnjs.cloudflare.com/ajax/libs/axe-core/4.10.2/axe.min.js`, then `axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']})`.
- Drive each state through the app's own functions (open sheet/menu/notification/demo, form errors, offline, search results, moderator items) and run axe after each. Existing harness pages usually cover only default screens; list the uncovered states explicitly.
- `target-size` (2.5.8) is included in wcag22aa.

## Manual checks (measure, don't assume)
- 1.4.11: compute contrast of map outlines/strokes vs map background (WCAG luminance formula) — need ≥3:1.
- 1.4.10: 320x640 tab, flag elements whose `getBoundingClientRect().right > innerWidth` (exclude map/carousel tracks). Re-check transient hits; offscreen toasts give false positives.
- 1.4.12: inject `*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}` at 320px; check overflow in sheets, stat rows, chip groups. Ligature icon fonts (Material Symbols) break into words — document as limitation or switch to SVG.
- Focus: open/close each overlay with real `press('Enter'/'Escape')`; confirm focus enters and returns to the trigger (also after re-render).
- 4.1.3: status containers need role=status/aria-live; check how notifications are announced.
- Timing/motion: toasts pause on hover and resume remaining time; animations end ≤5s; reduced-motion rules use !important when later rules set animation.

## Classification rules (common mistakes)
- axe `heading-order` is best practice, NOT a 1.3.1 failure by itself → label "Melhoria" unless manual review shows broken semantic hierarchy.
- 2.5.7: a map pannable only by dragging FAILS even with keyboard arrows, recenter button, search or list shortcuts — needs single-pointer pan/zoom controls (buttons). Record as failure with a tap-only verification step.
- Keyboard alternatives satisfy 2.1.1, not 2.5.7.

## Handoff doc
- No `file.js:NN` line refs (go stale); reference file + function/selector. Acceptance: `grep -nE '\.(js|html|css):[0-9]'` returns nothing.
- Top section: method, criteria table (Passa/Falha/Lacuna/Melhoria + measured evidence), numbered "A corrigir" items each with Onde / O que acontece / Correção / Como verificar; then per-screen sections; Pendências incl. harness coverage gaps.
- Delegating the rewrite: save measured findings to a local:// file first and tell the writer they are ground truth.
