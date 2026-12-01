---
name: browser-qa-harness
description: "Use for headless browser QA of UI via the omp browser tool: static-export checks, Tab-focus audits, localhost vs 127.0.0.1 refusals, HTML or markdown to PNG or A4 PDF, README rendering."
---

# Browser QA harness

Merged from: omp-browser-qa browser-ui-qa-headless markdown-html-preview-and-pdf. Each section below keeps one source skill in full.

## Source: omp-browser-qa


### omp browser QA

Harness-side traps are the harness's fault, not the page's. Check them before blaming the page.

#### Helpers and scope (eval `browser` object)
- `log(...)` may print nothing. Use `display(value)` or `print(value)` for evidence.
- `tab.run` runs in the Node-side tab runtime, not the page. `tab.evaluate` runs DOM code. `tab.run` gives Puppeteer/CDP `page.*`. Closures are NOT captured in `tab.run`: pass data through `args`.
- `await tab.url()` is a method; `tab.url` is not the string.
- `browser.open` takes an options object: `browser.open({url, viewport:{width,height}})`, or `{name, url}`, or `{app:'chromium'}`. Always `await tab.close()`.
- `tab.press` takes the key first: `await tab.press("Escape")`, or `await tab.press("Escape", {selector: "dialog"})`. `(selector, key)` is invalid.
- A string passed to `tab.waitFor` is a SELECTOR, not a JS predicate. For predicates use `tab.run` with `await page.waitForFunction(() => ...)`.
- Before a native-dialog screenshot, wait for the opening animation to settle (computed opacity `1`); immediate captures show faded text.
- `tab.screenshot({ format: "png" })` returns a temp file path; the default can return base64. `tab.screenshot({path})` may save WebP despite a `.png` name.
- Globals persist across eval cells in the same session; pass them explicitly into `tab.run`.

#### Cookies
`tab.setCookies({name, value, domain})` can produce malformed input. Set a simple cookie from the page, then reload when middleware must read it:
```js
await tab.evaluate(() => { document.cookie = "key=value; path=/"; });
await tab.reload({ waitUntil: "networkidle0" });
```

#### Viewport and device emulation
- `page.setViewport` changing `isMobile` can reload the document and drop step/tab/accordion state. Re-navigate in the same call, then measure.
- Touch: set `hasTouch: true, isMobile: true`, add raw CDP in the same call, and assert `matchMedia("(pointer: coarse)").matches` before trusting touch-target measurements. See skill `cdp-touch-emulation-viewport-reset`.
- Measure overflow with `document.documentElement.scrollWidth <= innerWidth` (run after `setViewport`, e.g. 390 and 1280).
- Mobile design crops are often older than desktop. Desktop copy wins; mobile only decides layout, so mobile heights may exceed the crop legitimately.

#### Serving the page under test
- Use `127.0.0.1`, not `localhost`. On this stack `localhost` gave ERR_CONNECTION_REFUSED (IPv6). `file://` does not work in the shared Chromium.
- Serve as a named supervised service with a port probe, not a backgrounded `( cmd & )` (it dies when the bash call returns): `bunx serve -l 8000 .` with `ready:{port:8000}`. Stopping it with `pkill -f "serve -l 8000"` reports "failed with exit code 1": expected.
- Astro `preview`/`dev` may bind IPv6 only (`[::1]`). If `127.0.0.1` and `localhost` refuse, use `http://[::1]:<port>`. Check with `ss -ltnp` (Windows: `netstat -ano`). Astro dev also needs `--background` or a named service. A `ready: {port}` probe can time out for the same IPv6 reason while the server is up.
- If `npx next start -p 3100` says unknown option, run the local binary:
  `PORT=3100 MALETA_SKIP_AUTH_ENV_CHECK=1 ./node_modules/.bin/next start`
- Stop the dev server before a production build: both write `.next/`. Build-artifact tests may fail after only a dev run and pass after a real build. Read their skip conditions first.
- `npm create astro@latest -- . --template minimal ...` in a non-empty dir can create a random-named subfolder (e.g. `beneficial-bar/`). Move its contents up (`cp -r sub/. .`), delete it, rename `name` in package.json, then `npm i`. `npx astro check` needs `@astrojs/check` and `typescript`.

#### Keyboard / focus audit (static HTML prototypes)
1. Reset state per run: `tab.emulate({viewport})`, `localStorage.clear()`, set any onboarding-skip key, `tab.reload()`, wait ~1.8 s for skeleton loading.
2. Use real `tab.click`, `tab.drag`, `tab.press('Tab')` so blocked input shows. `elementFromPoint` ignores `pointer-events:none` (e.g. toasts): judge those by screenshot.
3. Hidden layers (closed sheets, menus, collapsed cards) that use only opacity/transform/pointer-events stay Tab-focusable. Set the `inert` property wherever show/hide state changes, including class-only state-sync functions. A collapsible legend needs both the card and its reopen button toggled.
4. Tab audit: blur, press Tab ~18 times in each state (closed, collapsed, reopened, menu open). For each focused element record min opacity over itself and ancestors and whether its rect leaves the app rect. Off-screen SVG map markers still show as OUT: that is content, report it.

#### Rendering HTML to PNG (OG image, static page check)
1. `const tab = await browser.open({name:"x", url:"about:blank"})`.
2. Load HTML via raw Puppeteer, with an explicit viewport:
   ```js
   await tab.run(async ({page}, html, out) => {
     await page.setViewport({width:1200, height:630, deviceScaleFactor:1});
     await page.setContent(html);
     await page.screenshot({path: out, type:"png"});
   }, {args:[html, outPath]});
   ```
3. Embed local images as `data:image/png;base64,...` (file:// is unavailable); inline SVG for icons.
4. Verify with `file out.png`, then `read` the PNG.
5. In the same `tab.run`, check title/meta lengths, hreflang count, JSON-LD (`JSON.parse`). Check local src/href existence with fs in the outer cell.

#### Publishing the test site
The protected-branch guard blocks pushes to main: use a feature/initial-import branch (see `omp-git-release-and-landing`). `commit.draft()` refuses a brand-new repo with everything staged: use plain `git commit` for the initial commit.

## Source: browser-ui-qa-headless


### Headless browser QA for UI changes (omp `browser` tool)

Assume a passing build is not visual QA. Verify on the served build, never the dev server.

#### 0. Harness plumbing (costs round trips if forgotten)

- `browser.open({ name, url, viewport, persist: true })`; then `tab.run(async ({ page }) => …, { args, timeout })`. The options object is mandatory: `tab.run(fn, a, b)` throws `tab.run() expects an options object`. Extra values go in `args` and arrive as the 2nd+ parameters. Callbacks do NOT close over outer variables (`ReferenceError`).
- `browser.open({ viewport })` does not always take effect: call `page.setViewport` inside `tab.run`. Set it again after any `goto`.
- Payloads from `tab.run` / `page.evaluate` must be JSON-safe. `null`/`undefined` aborts the call (`TypeError … evaluateHandle`). Use `String(x ?? "")`, or build the payload in-page with `JSON.stringify` and `JSON.parse` it on the way out.
- Don't return screenshots or buffers from `tab.run`. Save to disk and return only the path or metrics. `tab.screenshot({format:"png"})` returns a file path, not base64; without `format` it returns base64 (WebP encoded regardless of the extension).
- `page.locator(sel).screenshot` does not exist here. Use `page.screenshot({ clip })`, with **document** coordinates (add `scrollX`/`scrollY`), or a negative `y` silently gives a blank image.
- `clip` and `fullPage` are mutually exclusive.
- Save bytes from base64: `await page.screenshot({ type:"png", clip, encoding:"base64" })`, then `Bun.write(path, Buffer.from(b64, "base64"))`.
- Form input: `tab.press(key, {selector})` (key first). `tab.fill(sel, "")` does not fire React `onChange`: use Backspace presses. Two synchronous `.click()` calls in one evaluate batch: use separate `tab.click` calls. Controls inside a closed `<dialog>` time out: open the trigger first.
- After `localStorage.clear()`, set any onboarding flag the app checks (e.g. `localStorage.onb='1'`), or overlays make the page inert and fills and clicks fail silently.
- Close what you open. Stop servers you started (`hub start`, `npx serve out -l 4311`, `python -m http.server`).

#### 1. Verify a static-export UI change

1. `npm run build` → `out/`. Serve it (`npx serve out -l 4311`, or `python3 -m http.server PORT --directory out`; `/builder` 404s on that server, so use `/builder.html`). Wait for the port.
2. **Real data flowed**: parse `<pre><code>` in the rendered HTML, decode entities (`&quot; &lt; &gt; &amp; &#x27;`), and compare byte-exact with the same source of truth the tests pin (e.g. `JSON.stringify(fixture, null, 2)`).
3. **Removed code is gone**: grep the built HTML and CSS for old class names; expect 0.
4. **Layout**: loop widths with `page.setViewport({ width, height, deviceScaleFactor: 1 })`. Assert `documentElement.scrollWidth <= clientWidth` and per-element `getBoundingClientRect().right <= clientWidth + 1`. Read `getComputedStyle(el).gridTemplateColumns` / `fontSize` to prove each breakpoint switched. Feature-detect nodes first: a missing node throws `parameter 1 is not of type 'Element'`.
5. **Theme**: click the real toggle, then read `document.documentElement.dataset.theme` and the computed surface/border/ink colors in both themes. Toggle back. A stored choice survives `goto`, so read the theme before clicking.
6. **Keyboard**: `page.goto` to reload before testing Tab order (a prior click leaves focus mid-page). Tab a few times; assert the skip link is first, and that disabled controls are never focused (`document.activeElement.disabled`).
7. **Reduced motion**: `page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }])`; assert animation names `none` and transition durations `0s`.
8. **Hit areas**: read `getBoundingClientRect().width` of links and buttons. A grid-child link stretches to the track unless `justify-self: start`. A 1000px-wide text link is a defect a screenshot can hide.
9. **Sizing before editing**: inject a candidate rule with `page.addStyleTag({ content })`, re-measure container, track and child heights. This catches `align-content: stretch` inflating children. Remove it by reloading.
10. **Pseudo-elements are readable**: `getComputedStyle(el, "::before")` returns real values (`content`, `left`). Assert numerals and gutters in JS and take one clipped screenshot for painting and clipping.
11. Full-page screenshots can wipe small components (e.g. a logo ticker reads blank under `content-visibility: auto`). Scroll the section into view and take element-clipped shots before calling it broken.
12. Check `performance.getEntriesByType("resource")` for `responseStatus >= 400`. A static export with `@vercel/analytics` legitimately 404s `/_vercel/insights/script.js`.

##### Known limits

- **Hover cannot be tested here.** `matchMedia("(hover: hover)").matches === false`. `emulateMediaFeatures` with hover throws `Unsupported media feature: hover`; CDP `Emulation.setEmulatedMedia` accepts it but has no effect. Verify `@media (hover: hover)` rules by grepping the built CSS, and state the limit in the report.
- **Clipboard writes are denied.** `navigator.clipboard.writeText` rejects with `NotAllowedError` even with `overridePermissions` and `bringToFront`. `document.execCommand("copy")` returns true. Exercise the copy handler's feedback state, and report that the write itself was unverifiable instead of calling copy broken.

#### 2. Measure a baseline for UI that no longer exists

Use when a before/after delta (height, weight, structure) must be proven for a block already removed from the tree. Git stash and a baseline worktree are slower and riskier than reconstructing it in-page.

1. **Capture the old CSS before editing.** Paste the replaced rules verbatim as a template literal into the probe, including shared selector-group rules (`.old h2, .compat h2`), since the built sheet no longer has them.
2. **Rebuild the old DOM from the real primitives.** Read `components/ui/*.tsx` for exact classes (`ui-card`, `ui-row-list`/`ui-row-item`/`ui-row__…`, `ui-badge ui-badge--muted`, `ui-code`/`ui-code__head`/`ui-code__copy`, `ui-text-link`). A placeholder `<svg width="14" height="14">` stands in for an icon when only box metrics matter.
3. **Inject, measure, remove, in one run.** Add `<style id="probe-css">` to `<head>`, `insertAdjacentHTML("beforeend", html)` into the same parent as the real section (so rhythm rules like `.home-main > * + *` apply), measure both `getBoundingClientRect().height`, remove both nodes, and re-measure to confirm nothing was left. Loop viewports (1440, 390) within one `tab.run`. Re-check `scrollWidth - clientWidth` while the probe is in.
4. Report the delta in the same units and viewport as the new measurement (e.g. `642px → 146px` desktop, `714px → 283px` mobile).
5. Assertions worth making: equal-width stages `Math.abs(a.width - b.width) <= 1`; a divider is `borderLeftWidth === "1px"` on the second child and `"0px"` on the first; compact breakpoint swap `borderLeftWidth === "0px"` plus `borderTopWidth === "1px"`; a removed primitive gives `querySelectorAll("<scope> .ui-code").length === 0`.
6. No language server is configured for this repo, so `lsp rename` is unavailable. Rename with `mv`, then grep the old symbol, class prefix and copy strings repo-wide, and say so in the report.
7. PIL and ffmpeg may be absent: measure from the live page, and read PNGs only for visual confirmation.

#### 3. Touch emulation: keep `pointer: coarse` alive

Symptom: after forcing coarse pointer over CDP and confirming `matchMedia("(pointer: coarse)").matches === true`, a later `page.setViewport({width,height})` or `page.goto` silently resets it to fine. Touch-target audits then show the unfixed sizes, a false positive.

Cause: Puppeteer's `setViewport` calls `Emulation.setDeviceMetricsOverride` and derives `hasTouch` from its options, clobbering earlier raw CDP touch state.

Fix:
1. Every `setViewport` call in a coarse-pointer session passes `hasTouch: true, isMobile: true`.
2. Reapply CDP touch emulation **after** `setViewport`, not before:
   ```js
   await page.setViewport({ width: w, height: h, hasTouch: true, isMobile: true });
   const c = await page.createCDPSession();
   await c.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
   await c.send("Emulation.setEmitTouchEventsForMouse", { enabled: true, configuration: "mobile" });
   ```
3. After `goto`, reapply before any `pointer: coarse` / `hover: hover` check. Do not assume touch state survives navigation.
4. Put viewport and CDP setup at the top of the same `tab.run` / `evaluate` as the measurement. Do not split them across calls.
5. Return `matchMedia("(pointer: coarse)").matches` with every audit, and assert `true` before trusting it.
6. To simulate fine pointer: `Emulation.setEmitTouchEventsForMouse({enabled:false,…})`, then `Emulation.setTouchEmulationEnabled({enabled:false, maxTouchPoints:1})`. `maxTouchPoints: 0` throws `Touch points must be between 1 and 16`, even when disabling.

#### 4. React/Next app under Google Translate

Symptom: `removeChild`, `insertBefore`, `NotFoundError` after auto-translate, which wraps text nodes in `<font>`.

**Guard** (inline script, after the theme script in `<body>`; never on `html`/`body`):
```js
(function(){if(typeof Node!=="function")return;var p=Node.prototype,r=p.removeChild,i=p.insertBefore;p.removeChild=function(c){if(c.parentNode!==this)return c;return r.apply(this,arguments)};p.insertBefore=function(n,ref){if(ref&&ref.parentNode!==this)return n;return i.apply(this,arguments)}})();
```
Mark `<pre>`, `<code>`, identifiers and the wordmark `translate="no"`.

**Simulation** (on a built server, not dev): wrap every text node outside `translate="no"`, `script` and `style` in `<font>`, then exercise state changes:
```js
(()=>{window.__errs=[];addEventListener("error",e=>__errs.push(String(e.message)));const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.nodeValue.trim()&&!n.parentElement.closest('[translate="no"],script,style')?1:3});const ns=[];while(w.nextNode())ns.push(w.currentNode);ns.forEach(n=>{const f=document.createElement("font");f.textContent="«"+n.nodeValue+"»";n.replaceWith(f)});return ns.length})()
```
Assert `__errs` is empty AND dynamic text updates.

**Stale text** (guard hides the crash, but a counter freezes at `«9 …»`): make the element's children a single template-string child (`` {`${a}${b}`} ``). React then sets textContent, which replaces the `<font>` nodes.

Compare against an untranslated baseline before blaming the app. Subagent test reports can be wrong: rerun `npm test` and read `ℹ fail`.

#### 5. Exact-size WebP screenshots of live sites (no image tools)

Use when `cwebp`, `magick`, `sips` and PIL are all absent, and a repo needs captures at exact pixel sizes (gallery, listing card, og:image). Capture in one `tab.run`, writing straight to the repo path:

```js
const t = await browser.open({ name: 'shots', url: 'about:blank' });
const out = await t.run(async ({ page }, dir) => {
  await page.emulateMediaFeatures([{ name:'prefers-color-scheme', value:'dark' }, { name:'prefers-reduced-motion', value:'reduce' }]);
  const fresh = async (url) => {
    await page.goto(url, { waitUntil:'networkidle0' });
    await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
    await page.goto(url, { waitUntil:'networkidle0' });   // reload picks up the emulated scheme
    await page.evaluate(() => document.fonts.ready);
    await new Promise(r => setTimeout(r, 800));
    return page.evaluate(() => ({ theme: document.documentElement.getAttribute('data-theme'), h1: document.querySelector('h1')?.textContent.trim() }));
  };
  const shot = async (url, viewport, file) => {
    await page.setViewport(viewport);
    const state = await fresh(url);
    await page.screenshot({ path: dir + file, type:'webp', quality:90 });
    return { file, ...state };
  };
  return [
    await shot('https://site.example/', { width:1600, height:900, deviceScaleFactor:1 }, 'home.webp'),
    await shot('https://site.example/', { width:1280, height:800, deviceScaleFactor:0.625 }, 'card.webp'),   // 800×500 slot
  ];
}, { args: ['/abs/path/to/repo/src/<section>/'], timeout: 120000 });
await t.close();
```

- Output pixels = viewport × deviceScaleFactor. Never resize afterwards.
- Emulated `prefers-color-scheme` wins only on a clean load: sites that persist theme in `localStorage` need `clear()` + reload. Assert `theme` in the payload. To list toggle labels, use `document.querySelectorAll('header button')` and `aria-label`.
- Long-cache assets: a new basename beats an overwrite, since overwriting only the bytes keeps serving the stale image until the TTL lapses.
- A repo's orphan-asset guard fails if the replaced file is deleted but still referenced, or kept but unreferenced. Grep for the old basename before deleting.
- Verify without libraries, reading the header bytes (check `RIFF`/`WEBP` magic first):
  ```python
  d = open(f,'rb').read(64); k = d[12:16]
  if k == b'VP8X': w = int.from_bytes(d[24:27],'little')+1; h = int.from_bytes(d[27:30],'little')+1
  elif k == b'VP8 ': w = int.from_bytes(d[26:28],'little') & 0x3fff; h = int.from_bytes(d[28:30],'little') & 0x3fff
  else: b = int.from_bytes(d[21:25],'little'); w = (b & 0x3fff)+1; h = ((b >> 14) & 0x3fff)+1
  ```
- Then on the served build: `naturalWidth` matches the declared `width`; galleries with ≥2 images build their carousel (counter `1 / 2` → `2 / 2` after next); cards are `complete === true`; `scrollWidth === innerWidth` at mobile width. Look at the images themselves (`read` the `.webp`): a wrong page or maintenance overlay is invisible to DOM assertions.

#### 6. Monospace font swap: fallout checklist

Wider glyphs and UA defaults break things no font-loading test catches. Verified on a portfolio switching to JetBrains Mono (variable woff2 400/500/600/700). Font acquisition, `@font-face`, preloads and CSP are a separate concern (repo-specific self-host skill, not in this set).

| Symptom | Cause | Fix |
|---|---|---|
| Form controls show `Arial` | UA stylesheet gives controls their own font | `button, input, select, textarea { font-family: inherit }` |
| `<code>`/`<pre>` show `monospace` | UA default | `code, kbd, pre, samp { font-family: var(--font-mono) }` |
| Icon glued to label ("←Voltar") | Flex drops whitespace text nodes | `gap` on the flex link, in its own rule; never in a shared button+link selector, or button icon gaps collapse from 8px to 4px |
| Long URL/e-mail overflows only at 320–360px | Mono is ~1.6× wider | `overflow-wrap: anywhere` on prose `p` rules (inline links inherit) |
| A glyph renders in another face | Char outside the subset's `unicode-range` | Replace with an icon (e.g. `ph-arrow-left`) rather than ship a fallback |

**Coverage audit**: scan every non-ASCII char in HTML, and in CSS too (literal arrows hide in `content:`), against the subset. Google's `latin` subset includes U+2191/U+2193 but NOT `←` (U+2190). pt-BR needs only `latin`: Latin-1 covers á ã ç é ê í ó õ ú; U+2000–206F covers – — … “ ”. Ranges of the `latin` subset:
```python
latin = [(0x0000,0x00FF),(0x0131,0x0131),(0x0152,0x0153),(0x02BB,0x02BC),(0x02C6,0x02C6),
         (0x02DA,0x02DA),(0x02DC,0x02DC),(0x0304,0x0304),(0x0308,0x0308),(0x0329,0x0329),
         (0x2000,0x206F),(0x20AC,0x20AC),(0x2122,0x2122),(0x2191,0x2191),(0x2193,0x2193),
         (0x2212,0x2212),(0x2215,0x2215),(0xFEFF,0xFEFF),(0xFFFD,0xFFFD)]
```

**Do not "fix" fixed-width print sheets**: a `width: 210mm; min-height: 297mm` page overflows viewports under ~800px and lights up a mobile sweep. Check `git diff` before touching it; it is pre-existing for an unlinked `noindex` utility page.

**Verification set**:
1. Computed-family sweep over `body *`: every text-bearing element must be the new family or the icon font. Icon-only buttons keep the UA font until the form-control fix.
2. Overflow sweep at 1366/390/360/320, one payload per page including `title`, so a truncated run cannot pass as clean.
3. Print media: `page.emulateMediaType('print')` inside one `tab.run` (a later `emulate`/`goto` resets it), then screenshot bold and italic.
4. A pre-rendered PDF regenerated from HTML can silently change content: diff the extracted text of old and new before replacing a published artifact.

#### 7. Form pages with axe (static prototypes, e.g. alagamentos)

- Serve with `python -m http.server 8765`; open `/tests/a11y.html`. The title becomes `OK: 0 violações` when axe passes.
- A `keydown` handler that calls `rerender()` (moving focus) MUST call `e.preventDefault()`, or Enter's default activates the newly focused Back button.
- A `#toast` over the bottom CTA intercepts `tab.click`: click via `evaluate("document.querySelector(...).click()")` instead.

## Source: markdown-html-preview-and-pdf


### Markdown/HTML preview and PDF through the omp browser

#### A. Markdown or HTML → A4 PDF

Use when `which pandoc wkhtmltopdf` finds nothing and the Python `markdown` module is missing.

1. Markdown: make a temp dir, `npm init -y && npm i marked`, then `marked.parse(md)` (`node -e`). Otherwise write the HTML directly.
2. HTML: `<meta charset=utf-8>` and an inline `<style>`:
   - `@page{size:A4;margin:16mm 14mm}`; a body font of 10–11 pt.
   - Headings: `page-break-after:avoid`. Rows and cards: `page-break-inside:avoid`.
   - Table borders; `word-break:break-all` on long links.
   - Without `@page size:A4`, Chromium prints Letter.
3. Render in the omp browser (eval js):
   - Read the HTML with `Bun.file(...).text()`.
   - `browser.open({name:'pdf', url:'about:blank', app:'chromium'})`. `app` is a string; an object errors.
   - `tab.evaluate("document.open();document.write(<JSON.stringify(html)>);document.close();1")`.
   - `tab.pdf({path, format:'A4', printBackground:true, margin:{…}})`, then `tab.close()`.
   - `file://` URLs fail in the omp browser: always inject into `about:blank`.
4. Fallback if the shared browser daemon fails ("Shared browser daemon unavailable"): a Chromium-family headless binary directly, `--headless=new --disable-gpu --no-pdf-header-footer --print-to-pdf=<out> file://<html>`. Flags were used on Windows Edge; not verified on Linux Chrome 128+.
5. Accessibility report variant: add `--generate-pdf-document-outline` to get a tagged PDF (`/StructTreeRoot`) with an outline and clickable links. Unverified on Linux.
6. Verify:
   - `pymupdf.open(pdf)`: `page_count`, page rect (A4 ≈ 595×842).
   - `page.get_pixmap(dpi=70).save('pg.png')`, then `read` it. To check layout across pages, render at dpi 55 and tile them with PIL.
   - `page.get_links()` confirms links are clickable.
   - Text extraction alone does not prove layout.
   - Delete throwaway PNGs.
7. Regenerate the PDF every time the source changes.

#### B. Verify a GitHub README locally

1. Render GFM via the API: `Bun.$\`gh api -X POST markdown -f mode=gfm -f context=<owner>/<repo> -F text=@README.md\`.cwd(repo).text()`.
2. Don't use `file://` with `allow_file_access` (it needs a process-local Chromium on the shared browser). Serve instead: `Bun.serve({port, fetch})` returns the HTML at `/` and `Bun.file(repo + pathname)` for other paths. Keep the server in `globalThis.srv`; stop it at the end.
3. Wrapper: `<meta charset="utf-8">` (without it, accents show as mojibake: a preview artefact, not a README bug), `https://cdn.jsdelivr.net/npm/github-markdown-css/github-markdown.min.css`, and `<article class="markdown-body">`.
4. `browser.open({name, url:"http://localhost:PORT/", viewport})`, then `tab.evaluate("(()=>{…})()")` (an expression string; no top-level `return`). Check: local `img` `naturalWidth > 0`; all `details.open` false; table `td` left offsets for side-by-side layouts; screenshot.
5. The browser runs in dark scheme, so `<picture>` picks the `-dark` source. The light image is not exercised: check it separately.
6. Mermaid: a separate tab on a tiny served page. In an async IIFE in `tab.evaluate`: `await import('https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs')`, `mermaid.parse(src)`, `mermaid.render('m', src)`, inject the SVG, screenshot. Extract `src` from the README with a regex on the ```` ```mermaid ```` fence.
7. Cleanup: `srv.stop(true)`, `browser.close({all:true})`.

**Limits**: the GFM API emits no heading ids, so `#anchor` links cannot be verified. `[!TIP]`/`[!NOTE]` alerts and mermaid do not render through the API.

#### Gotchas

- Reading a PDF with `read` checks only text, not layout. Always view a rendered page.
- Subagents with read-only tools cannot write `local://` files, and children cannot see `local://` either. Copy digests to a real temp dir before handing them off.

