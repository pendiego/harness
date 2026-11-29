---
name: material-symbols-icons
description: "Use to replace MUI @mui/icons-material (or inline SVG/emoji icons) with the Material Symbols font in React/Vite apps, or to add Material Symbols icons to a static prototype's bundled woff2 font. Not for MUI internal icons alone or for non-icon fonts."
---

# Material Symbols icons (M3)

## A. React + MUI app: swap `@mui/icons-material` for the font

1. **Find usage**: grep `@mui/icons-material`, inline `<svg`, Leaflet `DivIcon` HTML, emoji.
2. **Install**: `npm i material-symbols`; add `import 'material-symbols/outlined.css'` in `main.jsx`. The font is bundled, so no Google Fonts request.
3. **Icon factory** `src/components/icons.jsx`: `symbol(name, filled)` returns `<Box component="span" className="material-symbols-outlined">` with:
   - `fontSize` map: small 1.25rem, medium 1.5rem, large 2.1875rem, inherit;
   - `color` → `${color}.main`;
   - `fontVariationSettings: 'FILL' 0|1`;
   - `aria-hidden`.
   Export the **same names** as the old MUI icons, so call sites change only their imports.
4. **Rewrite imports** with a script: collapse per-file `import XIcon from '@mui/icons-material/X'` into one `import { … } from '<rel>/icons'`. Merge duplicates (AccessTime → Schedule).
5. **Name mapping gotchas**: BookmarkBorder → `bookmark`, Email → `mail`, DirectionsBusFilled → `directions_bus` with FILL 1; Error, CheckCircle and Star are filled variants.
6. **Inline SVG inside a Leaflet DivIcon** → `<span class="material-symbols-outlined" style="font-size:18px;font-variation-settings:'FILL' 1">name</span>`.
7. `npm uninstall @mui/icons-material`; `npx vite build`; grep for leftovers.
8. **Not covered**: MUI internal icons (Select arrow, Alert icons) need theme `slots` / `iconMapping`. PWA PNG icons are images; leave them.
9. Verify visually in a browser (not done on the first run).

## B. Static prototype: add an icon to the bundled font

- Add the name to `icon_names` (alphabetical) in the Google Fonts URL at the end of `README.md`.
- Fetch the CSS with a Chrome User-Agent, or Google serves a different format:
  `curl -sfA "Mozilla/5.0 … Chrome/120 Safari/537.36" "<URL>"`.
- The `src` URL in the CSS has NO `.woff2` suffix (`https://fonts.gstatic.com/l/font?kit=…`). Extract it with `grep -o 'url([^)]*)'`, not by grepping for `.woff2`.
- Download to a temp name inside `fonts/`, check the file starts with `wOF2`, then `mv -f` over `fonts/material-symbols-outlined.woff2`.
