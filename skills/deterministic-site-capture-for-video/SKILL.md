---
name: deterministic-site-capture-for-video
description: "Record a real website frame-by-frame (exact 30 fps, real mouse/hover/View Transitions, real slow motion) in headless Chrome for HyperFrames demo videos and vertical reels with a synced drawn cursor; gotchas for begin-frame mode"
---

# Deterministic site capture for demo videos

Use when a HyperFrames (or any) video must show a real website being used (hover, clicks, View Transitions, toasts) with a scripted cursor, and plain screencast is too choppy. Reference implementation: `~/Projetos/portfolio-redesign-video/capture/rec.mjs` + `shotlist.mjs` (16:9 film) / `shotlist-reels.mjs` (`node rec.mjs --reels`, DPR 2, output to `reels/`) + `film/tools/inject-cursor.mjs`.

## Recipe
- Chrome: HyperFrames' headless shell (`npx hyperframes browser ensure`, path under `~/.cache/hyperframes/chrome/...`). puppeteer-core from the npx hyperframes cache (symlink `capture/node_modules`).
- Flags: `--deterministic-mode --enable-begin-frame-control --disable-new-content-rendering-timeout --run-all-compositor-stages-before-draw --disable-threaded-animation --disable-threaded-scrolling --disable-checker-imaging --disable-image-animation-resync --enable-surface-synchronization --force-device-scale-factor=<DPR>` (DPR flag is required: beginFrame screenshots ignore setViewport DPR) and `--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4` (headless otherwise reports hover:none, so `@media (hover:hover)` styles never apply). For touch-device emulation use `primaryHoverType=1,primaryPointerType=2` + `isMobile/hasTouch` and non-awaited `Input.dispatchTouchEvent`.
- Per frame: `Emulation.setVirtualTimePolicy {policy:'pauseIfNetworkFetchesPending', budget:1000/30*scale}` → wait `virtualTimeBudgetExpired` → `HeadlessExperimental.beginFrame {frameTimeTicks += 33.33*scale, interval: 33.33*scale, screenshot:{format:'jpeg'}}`; reuse last image when screenshotData missing. ~90 ms/frame at 1440x900@1.5, ~140 ms at @2.
- Real slow motion: `scale` = 0.5 gives clean half-speed frames (one unique frame each); 0.3 produces duplicate frames (animations tick on ~16.7 ms virtual vsync).
- Mouse: `Input.dispatchMouseEvent` must NOT be awaited (ack needs a frame → deadlock). Same for scrolling: fire-and-forget `Runtime.evaluate('scrollTo(...)')`; awaiting `page.evaluate(scrollTo)` hangs.
- Log per frame `[x, y, elementFromPoint cursor==='pointer', pressed]`; hold the cursor shape ~0.7 s after a click (View Transition overlays break elementFromPoint).
- Script actions in film seconds (`until(T)` with shot `t0`), so footage arrives pre-synced to the edit. Encode JPEGs with ffmpeg (crf 14, -g 15).
- Theme seeding via `evaluateOnNewDocument` must run once per session (sessionStorage flag), or navigation resets the user's theme.
- Still "before" images: a 0.6 s shot, then `ffmpeg -sseof -0.05 -i shot.mp4 -frames:v 1 still.png`.

## Gotchas
- View Transition that "finishes instantly": when the page is visually idle after a click (no hover change, no animation), no frame is produced until the next input; the VT animation clock runs in virtual time meanwhile, so by the first frame it is already over. Fix: start a cursor move right after the click (`click(0.1)` then `move(...)`), which forces damage and a frame. Verify with ffmpeg `signalstats` YAVG per frame (`metadata=print:key=lavfi.signalstats.YAVG:file=...`): a real wipe ramps over ~5–15 frames.
- WebGL libs that reject software GL (e.g. Hazeglow: `failIfMajorPerformanceCaveat` + renderer regex /swiftshader/) won't render; spoofing them freezes frame production in begin-frame mode. Leave them out and don't claim them on screen.
- HyperFrames video frame mapping can lag ~1 frame; sync overlays (e.g. a ground flood matching a site wipe) by measuring onset frames, then a partial render (`render --start --end`) to check.
- Old builds of a repo: `git archive <sha> | tar -x -C /tmp/x`, symlink node_modules, serve `dist` with a clean-URL static server.

## Vertical (9:16) recomposition of a desktop capture
- `npx hyperframes check` safe zones at 1080x1920 (intersection of TikTok/Reels/Shorts): text inside x 120–888 and y 288–1248, and x ≤ 780 below y 840.
- The user prefers the end card truly centered in the frame (x 540, vertical middle) over strict TikTok right-rail compliance; accept that TikTok-only warning and note it in REVIEW.md. Measure centering on the render (raw gray row of the pill, min/max bright x).
- Clip the browser window to a band below the titles (e.g. y 600–1330, short mask fades) so punch-ins never put page content behind the text.
- Before/after: old screenshot over the live video, `clip-path: inset(0 Rpx 0 0)` driven by a divider line + knob, 0.6 s sweep.
- Share renders to the user's PC over Tailscale: symlink files into /tmp/share and `python3 -m http.server 8090 --bind <tailscale-ip>` as a named service.
