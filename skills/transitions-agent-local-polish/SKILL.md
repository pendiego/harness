---
name: transitions-agent-local-polish
description: "Use for running transitions.dev's transitions-agent motion scanner locally without signup/license and applying the polish fixes yourself; also its install quirks and headless-WebKit motion QA traps."
---

# transitions-agent locally (no signup)

The `fix` command sends files to api.transitions.dev and needs a license (signup opens a browser). The scanner itself is local, free, and deterministic. To avoid signup: scan locally, apply polish by hand following the `transitions-polish` skill, re-scan to verify.

## Install
- Global `npm i -g` fails without root. Instead:
  ```bash
  git clone --depth 1 https://github.com/Jakubantalik/transitions.dev /tmp/tdev
  cp -r /tmp/tdev ~/.local/share/transitions.dev
  ln -sf ~/.local/share/transitions.dev/agent/bin/transitions-agent.mjs ~/.local/bin/transitions-agent
  for s in transitions-dev transitions-polish transitions-ui-generation; do cp -r /tmp/tdev/skills/$s ~/.omp/agent/skills/$s; done
  ```
- `transitions-agent skill --dir <path>` writes SKILL.md directly INTO `<path>` (not `<path>/transitions-agent/`). Create the folder yourself and move the file.
- Running `npx transitions-agent` once also auto-installs `~/.claude/skills/transitions-agent/` and appends a managed block to `~/.codex/AGENTS.md`. Tell the user.

## Workflow
1. `transitions-agent --json > /tmp/scan.json` (parse with python; jq may be wrapped). Report score, components, findings.
2. Polish per `~/.omp/agent/skills/transitions-polish/SKILL.md`: match tokens by usage. Close faster than open (dropdown/modal 250→150, toast 350 open/250 close per the agent's recipeSpec, scale 0.97, 16px travel). Accordion/tabs/page stay symmetric at 250. Add the token scale to the project's existing token file. Don't import `_root.css` if the project already has `--ease-out`/`--ease-in-out` with different values: name collision.
3. Expected false positives: `::-webkit-scrollbar-thumb:hover`; hover rules that set the same value as the base; literal "transition: all" text inside docs HTML; standalone pages without tokens; 1s cursor-blink `steps()`.
4. "recipe-available" findings carry no penalty (that's revamp mode, paid Business tier).
5. JS-created elements that get the state class in the same frame (e.g. toast `.show`) pop in. Fix with CSS `@starting-style` on the shown state.

## QA traps (omp headless WebKit)
- `python -m http.server` doesn't do cleanUrls: use `/sobre.html`, not `/sobre`.
- Screenshots right after load/navigation can render only a fixed background canvas. Wait ~2.5s before `tab.screenshot`. `page.screenshot({path})` inside `tab.run` doesn't land on the host: return base64 or use `tab.screenshot`.
- `page.emulateMediaFeatures` doesn't exist there. To test reduced motion, copy the inner rules of `@media (prefers-reduced-motion: reduce)` blocks into the sheet with `insertRule` via CSSOM.
- Verify animation by sampling `getComputedStyle` per rAF, not by a single screenshot.
- Other agents may rebuild `dist/` mid-QA: check mtimes before blaming your change for layout breakage.
