---
name: video-reels-pipeline
description: "Use for short-form reel editing end to end (faster-whisper, beat and SFX timing, loudness, HyperFrames render settings), HyperFrames render gotchas, or shrinking UI MP4s before git or Pages."
---

# Reels and short-video pipeline

Merged from: video-edicao-reels-pipeline video-render-and-compress-gotchas. Each section below keeps one source skill in full.

## Source: video-edicao-reels-pipeline


### Reels editing pipeline (transcribe, cut, SFX, render, audio check)

#### Transcription
- Decode audio through ffmpeg to s16le PCM. Convert with `np.frombuffer(..., dtype=np.int16) / 32768`.
- `HF_HUB_OFFLINE=1` after the model is cached.
- Model `large-v3-turbo` on CPU with `compute_type="int8"`.

#### Cut timing
- `musica.py` detects beats. Keep `ATRASO_JANELA = 0.0743` for the audio-latency window used in the cut.
- `gerar_previa_corte.py` generates a preview cut for review before rendering.

#### SFX plan
- `sfx_plano.py` sets density. The "pouco" profile is about 12 sounds per 66 s.
- Mixkit SFX URL: `https://assets.mixkit.co/active_storage/sfx/<id>/<id>.wav`. Fallback: `-preview.mp3`.
- Download to a temp file and move into place only after success. Never write a partial file.

#### HyperFrames
- Pin HyperFrames to 0.9.42.
- Font: Poppins.
- Root `data-duration = (N - 0.5) / 30` for 30 fps (N = frame count).
- Motion start and end times must fall on whole frames.
- Render with `render --format mov --quality delivery` for ProRes 4444.

#### Timeline
- `timeline.place` snaps to frames. Follow with `timeline.move` at `round(start_s * 254016000000)` ticks.
- 1-frame fades: `applyAudioTransition`.
- Master limiter: `hard_limiter` with `{max: -1.5, boost: 0, lookahead: 5, release: 50}`.
- 4K raw clips: `clip.fillFrame` with scale 50.
- Volume automation: `clipMixer` keyframes; 254016000000 ticks per second.

#### Audio check
- Target loudness −14 LUFS integrated, true peak −1.5 dBTP. Measure with ffmpeg `ebur128`.

#### Project notes
- Tour-campus cut vetoes: fountain close-up v08 (about 86–89 s) and every guitar-player shot v07.
- Do not reference local draft or project file paths in shared notes.

## Source: video-render-and-compress-gotchas


### HyperFrames render gotchas, and shrinking UI videos for a repo

#### 1. Self-hosted Google Fonts: choose the right subset

Google Fonts CSS2 puts the `/* latin */` comment BEFORE its `@font-face` block. Grouping lines naively pairs a `src:` with the next comment and silently downloads `latin-ext`/`vietnamese` files: tiny woff2, missing glyphs, DejaVu fallback while `document.fonts` says `loaded`.
- Parse `/\*\s*([\w-]+)\s*\*/\s*@font-face\s*\{([^}]*)\}` and keep subset == `latin`.
- Verify in a snapshot by eye (EB Garamond italic vs sans oblique is obvious). `Fonts: N loaded` does NOT prove glyph coverage.

Compiler facts (hyperframes 0.8.x):
- Families that already have an in-HTML `@font-face` are left alone; missing ones are injected (bundled or fetched from Google, cached in `~/.cache/hyperframes/fonts`).
- Local `.ttf` referenced by relative path are embedded as data URIs ("Embedded local font file" in the log).
- Aliases: `DejaVu Sans`→Inter, `DejaVu Sans Mono`→JetBrains Mono, `DejaVu Serif`/Georgia/Times→EB Garamond.
- Debug the compiled HTML: `npx hyperframes render --debug` → `node_modules/.debug/<id>/compiled/index.html` in the npx cache.

#### 2. Canvases count as opaque occluders in `check`

`layout-audit` treats every CANVAS/IMG/VIDEO hit from `elementsFromPoint` as opaque. Pixel alpha is ignored; `pointer-events:none` is force-restored during the audit; `data-layout-ignore` / `allow-occlusion` on the canvas do nothing. `data-layout-allow-occlusion` works only on the covered TEXT element itself.

Fixes without waiving text:
- In the per-frame draw, set `canvas.style.visibility = drawing ? 'visible' : 'hidden'` for overlay canvases that are idle most of the time.
- For a canvas that paints one object (mascot, logo), set `clip-path: polygon(...)` to that object's bbox each frame. Hit-testing respects clip-path.
- `data-layout-allow-overlap` goes on each overlapping text element (not inherited). Rotated text blocks (tags) overlap their own sibling lines' bboxes.

#### 3. Driving canvas and DOM state

- Put all procedural state (canvas, typing, counters, 3D camera, slot tickers) in one pure `draw(t)` called from a single `tl.fromTo(D,{t:0},{t:DUR,duration:DUR,ease:'none',onUpdate:()=>draw(D.t)},0)`.
- Compute from `t` with `gsap.parseEase`, never from other tweened objects (child render order makes them stale).
- A zero-property `tl.to({}, …)` does not fire `onUpdate`.
- Raw-Chrome probing outside the runtime needs `window.__timelines = {}` via `evaluateOnNewDocument`.

#### 4. Glow, bloom and light sweep without gradients (strict palettes)

- **Bloom**: `filter: blur(100px+)` on a solid circle is clipped to the element's box in the headless render, leaving a visible rectangle. Use a small solid circle with `box-shadow: 0 0 260px 130px <accent>` and tween its opacity. Any `filter: blur` also forces the slower screenshot capture ("fast capture falls back" in the log).
- **Light sweep over a wordmark**: duplicate the text in an absolutely positioned child with `color:<accent>`. Animate a skewed band with `clip-path: polygon(x+50 0, x+200 0, x+150 100%, x 100%)` set in an `onUpdate` of a proxy object (`tl.fromTo(SW,{x:400},{x:1520,…,onUpdate:()=>band(SW.x)})`). Toggle the layer's opacity with `tl.set` at start and end.
- When the brief restricts the palette, grep the composition for `gradient` and stray hex colors.

#### 5. Asset hygiene and verification

- Vendor icons (e.g. `lucide-static` SVGs) inside the composition dir. Never read them from a scratch `node_modules` that gets cleaned: icons silently vanish from the render. Make the build fail on a missing icon.
- Verify final renders by extracting frames with ffmpeg at each beat and viewing them. This ffmpeg build lacks `-pattern_type glob`, so tile contact sheets with PIL.

#### 6. Shrinking a static UI MP4 before committing

Use when a rendered launch or demo video (screen captures, text-heavy cards) is about to enter a repo.

1. If the heavy commit is unpushed, `git fetch -q origin && git log --oneline origin/<branch>..<branch>` shows it. Replace the file and `git commit --amend --no-edit`, so the big blob never reaches the remote.
2. CRF sweep in a dir inside the repo workspace (outputs written to a different `/tmp` are easy to lose):
   `ffmpeg -i in.mp4 -c:v libx264 -preset veryslow -crf {26,30,33} -tune stillimage -pix_fmt yuv420p -r 30 -c:a aac -b:a 96k -movflags +faststart out_crf.mp4`
   Observed (45 s, 1080p30, static UI cards): 14.7 MB render → CRF 26 3.0 MB, CRF 30 2.2 MB, CRF 33 1.8 MB.
3. Compare full-resolution crops (not downscaled sheets) of the smallest text at 2–3 timestamps (modal lists, chat lines, end-card wordmark). Pick the smallest CRF with no visible text damage. CRF 30 was indistinguishable for a screen recording.
4. Verify with ffprobe (resolution, fps, duration unchanged). Delete the temp dir, then amend and commit.
5. GitHub READMEs cannot play a repo MP4 inline. Link a poster image (a `.webp` frame) to the GitHub Pages URL of the MP4. That URL only resolves after the Pages workflow publishes from its branch (often `main`).

