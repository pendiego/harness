---
name: web-fetch-scrape-and-download
description: "Use for web scraping with Scrapling (static fetch, JS-rendered pages via an external headless Chromium on CDP, CLI extract, MCP tools), or for picking a photo from a public Google Drive folder and downloading its original into a repo. Not for production sites that need auth."
---

# Web fetch: Scrapling scraping, and public Google Drive photos

## A. Scrapling

### Setup (cross-platform)

- Install in a venv: `uv venv venv`, then `uv pip install --python <venv python> "scrapling[all]"`. Venvs are not movable between machines or paths: recreate them rather than copying.
- Browser for JS pages: `npx @puppeteer/browsers install chrome-headless-shell@stable --path <dir>`. Do NOT run `scrapling install` (it downloads a full Chromium); point Scrapling at the shell instead.
- Start the shell as a CDP server with its own profile:
  `chrome-headless-shell --remote-debugging-port=9333 --user-data-dir=<profile>`.
- Lightpanda was tried and removed: no native Windows build, and omp and Scrapling/Playwright could not attach to it.

### Use

- CLI: `scrapling extract get <url> out.md --css-selector ".x"` (stealthy-fetch and other fetchers exist too).
- Python, static: `Fetcher.get(url)`.
- Python, JS-rendered: `StealthyFetcher.fetch(url, cdp_url="http://127.0.0.1:9333")` attaches to the external Chromium. Negative control: a wrong port fails instead of falling back to a different browser, so that failure is a real signal.
- Only the fetchers exist in this version (no `DynamicFetcher`).
- omp's `browser.cdpUrl` works with the same shell: `http://127.0.0.1:9333`.

### MCP

- Server entry `scrapling` in `~/.omp/agent/mcp.json`, running `scrapling-mcp --executable-path <chrome-headless-shell>`. Needs an omp restart to load.
- 16 tools: `make_request`, `browser_fetch_once`, `browser_open`, `browser_fetch`, `browser_extract`, `browser_actions`, `browser_screenshot`, network tools, etc.
- Check over stdio: `tools/list` should return 16. On `https://quotes.toscrape.com/js/` (JS-rendered), `make_request` and `browser_fetch_once` should both succeed.

### Gotcha

`example.com` has no `<h1>` now. Do not use it to test selectors.

## B. Photo from a public Google Drive folder

Use when the user shares a public Drive folder and wants a photo picked and placed into a site or repo. `read` on the folder URL returns only top-level names (no IDs, no files inside subfolders), so use the browser.

### 1. List folders and files (omp browser eval, JS)

```js
const d = await browser.open({ name: "drive", url: FOLDER_URL, app: { tern: false, relay: false }, viewport: { width: 1400, height: 900 } });
globalThis.listFolder = async (id) => {
  await d.goto(`https://drive.google.com/drive/folders/${id}`);
  await new Promise(r => setTimeout(r, 3500));
  for (let i = 0; i < 8; i++) { // lazy list: scroll the main scroller
    await d.evaluate(`(()=>{const s=[...document.querySelectorAll('[role="main"] *')].find(e=>e.scrollHeight>e.clientHeight+50&&getComputedStyle(e).overflowY!=='visible'); if(s) s.scrollTop=s.scrollHeight;})()`);
    await new Promise(r => setTimeout(r, 700));
  }
  const raw = await d.evaluate(`(() => [...document.querySelectorAll('[data-id]')].map(e => ({ id: e.getAttribute('data-id'), name: (e.innerText||'').split('\\n')[0].trim() })).filter(x => x.name && x.id.length>20))()`);
  return [...new Map(raw.filter(x => x.id !== id).map(x => [x.id, x])).values()]; // each row appears twice
};
```
- Items without a file extension are subfolders: recurse into them.
- Save the tree with `Bun.write` so Python can read it.

### 2. Contact sheet (omp eval, Python)

- Thumbnails need no auth: `https://drive.google.com/thumbnail?id=<id>&sz=w320`. Fetch them with a ThreadPoolExecutor of about 12 workers.
- Paste them into PIL sheets of about 48 images (8 columns, 220px each), with the index drawn under each image. `read` the sheets to view them.
- Look again at the shortlist at `sz=w900` before deciding.

### 3. Download the original

`https://drive.google.com/uc?export=download&id=<id>`
- Under about 100 MB there is no confirm page.
- Check that the result is a JPEG: magic bytes `\xff\xd8\xff`, or `Image.open(...).format == "JPEG"`.
- Write it into the repo under a descriptive name, e.g. `src/assets/fotos/encontro-equipe-2024.jpg`.

### Gotchas

- **Blank or badly exported user files**: check `getextrema()` in PIL. All 255 means pure white. Also check `exif_transpose`.
- **Odd filenames**: names can carry suffixes like `mundonevado..JPG`. Find them with `glob` or `find -iname`.
- **Children's faces**: do not pick photos of children unless the user confirms consent. Write the `alt` from what the photo actually shows.
- **Verify after the swap**: rebuild, screenshot at 1440 and 390. Check that `object-fit: cover` does not cut faces, and that decorative overlays do not sit on faces.
