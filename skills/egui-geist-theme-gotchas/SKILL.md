---
name: egui-geist-theme-gotchas
description: "Use for egui 0.37 Geist theme edits in theme.rs: style helpers, sizes, focus and checkbox states, font families, presets, and visual QA loops after UI changes."
---

# egui 0.37 Geist theme gotchas

## Helpers (theme.rs)
- `heading`, `icon_button`, `checkbox`, `modal`, `paint_surface`, `filled_button`, `primary_button`. Reuse them; do not add a second button style.

## Sizes
- `interact_size.y = 36`.
- `button_padding` 12 x 6.
- `icon_width` 16, `icon_spacing` 8.
- `indent` 24.

## Style API
- Use `global_style()`. `ctx.style()` does not exist in 0.37.
- Never set `menu_margin` or `window_margin` globally. Apply them only where needed.

## Visual states
- The `active` state covers both focus and press.
- Resting checkbox ring uses `border_strong`.
- Accent colour: `#0072F5`.

## Fonts and presets
- Font families: `geist`, `semibold`, `medium`.
- `Preset::ALL` is ordered lightest to heaviest. Call `.rev()` at display sites that expect heaviest first.

## Visual QA loop
1. Rebuild the app.
2. Capture each screen in light and dark, and compare against the reference.
3. Click through modals and focus rings; check spacing and hit areas.
4. Repeat until the screens match. Report the captured image paths.
