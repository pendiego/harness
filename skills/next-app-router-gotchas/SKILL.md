---
name: next-app-router-gotchas
description: "Use for Next.js 15 App Router i18n and build issues: cookie+Accept-Language locale switch on a prerendered app (hidden [locale] segment), a static export with URL-prefixed locales (route groups, two root layouts), or next lint failing on generated files like next-env.d.ts."
---

# Next.js 15 App Router: locales and lint artifacts

## A. Cookie locale switch, URLs unchanged, SSG kept

Use when UI language switches by cookie and the layout must not call `cookies()` (that opts every page out of prerendering).

### Architecture

1. **Zero-import locale core** (`lib/locale.ts`). No imports, because `middleware.ts` (edge) and the server layout both import it. Exports: `LOCALES`, `Locale`, `DEFAULT_LOCALE`, `LOCALE_COOKIE_KEY`, `isLocale`, `toLocale`, `ogLocale`, `resolveLocale(cookieValue, acceptLanguage)`, `stripLocalePrefix`, `activeLocale`, `storeLocale`.
   - `resolveLocale`: a valid cookie wins. Otherwise split `Accept-Language` on `,`, lowercase the tag before `;`, `q` defaults to 1, drop `q <= 0` and NaN, stable-sort by q desc, first `pt`/`pt-*` → pt-BR, first `en`/`en-*` → en, else default.
   - `storeLocale`: `document.cookie = \`${KEY}=${locale}; Path=/; Max-Age=31536000; SameSite=Lax\``, adding `; Secure` **only** when `location.protocol === "https:"`. Unconditional `Secure` breaks `next dev` on http.
2. **Hidden segment + middleware rewrite.** `git mv app/{layout,page,error,not-found,<routes>} app/[locale]/`; `generateStaticParams()` returns every locale. Middleware (no redirect, no `Vary`):
   ```ts
   url.pathname = `/${locale}${url.pathname === "/" ? "" : url.pathname}`;
   return NextResponse.rewrite(url);
   export const config = { matcher: ["/((?!api|_next|.*\\..*).*)"] };
   ```
   The query string survives, so deep links like `/device?code=…` keep working. Unmatched paths go to `app/[locale]/[...rest]/page.tsx`, which calls `notFound()`.
3. **Layout** stays `async` with `params: Promise<{locale}>`. `toLocale()` never throws, `<html lang={locale}>`, children wrapped in `LocaleProvider` (not `cookies()`). `metadata` → `generateMetadata({params})`; per-route helpers take `locale`.
4. **Catalog shape**: one file per area holding both languages, so `tsc` is the parity check:
   ```ts
   const ptBR = { selected: (n: number) => (n === 1 ? "…" : "…") };
   const en: typeof ptBR = { selected: (n) => (n === 1 ? "…" : "…") };
   export const shell = { "pt-BR": ptBR, en };
   ```
   `getMessages(locale)`, `activeMessages()`, `useLocale()`, `useT()`. No i18n dependency.

### Pitfalls

- **`not-found.tsx` and `error.tsx` do NOT get the segment layout's context.** The layout body renders (theme script, viewport), but the boundary's `useT()` throws and the 404 silently renders nothing. Fix: make `not-found.tsx` a server component that resolves the locale from `cookies()` + `headers()` (same `resolveLocale`) and mounts its own `LocaleProvider`. Also re-assert `document.documentElement.lang` in `LocaleProvider` via `useEffect`: Next's `html id="__next_error__"` shell ships without `lang`.
- **A boundary that depends on a hook gives a blank page, not an error.** If a special file renders nothing, suspect a swallowed throw; swap in a static probe to isolate it.
- **`activeMessages()` only outside render** (handlers, async results, module-level throws). On the server it returns the default locale, so hydration mismatches.
- **Module-level text builders take messages** (`githubErrorMessage(t, …)`, `formatDate(iso, locale)`), not the locale.
- **Never key logic off displayed text.** `result.message === TRANSPORT.offline` breaks once text is localized; use `result.reason === "offline" || result.reason === "timeout"`. Keep server API messages in the default language (API/CLI contract); the UI localizes by `code`.
- **`usePathname()` is the public path on the client but the rewritten `/[locale]/…` path during prerender.** Pass it through `stripLocalePrefix()` before `aria-current`/change detection, or hydration disagrees on `/en`.
- **`node --test` imports** need relative paths with the `.ts` extension (`from "./messages/index.ts"`). `@/` aliases resolve only inside Next.
- **Per-area message files** let slices run in parallel. Pre-fill a shared `common`/`shell`/`ui` file so slices read instead of duplicating. If a slice binds the catalog, bind the sub-object (`useT().repoScan`), not the root.

### Narrow viewport (320px)

Adding a `--control-touch` (44px) control to a header can push `document.documentElement.scrollWidth` past the viewport. Measure with the control hidden first; the baseline may already overflow. Fix: lower the header gutter in `@media (max-width: 359px)`, or move the control to a drawer. Verify `scrollWidth <= viewport`.

### Verification battery

1. `npm test`, `tsc --noEmit`, `npm run lint`. Record the known lint findings first (`next lint` may already report triple-slash or unused-var), so a new one is visible.
2. `next build`: the route table lists locale routes as **● SSG** with every locale path. Any **ƒ** means a page or layout touched a dynamic API.
3. `next start` + curl: `Accept-Language: en-US` → `lang="en"`; unsupported tag → default; `Cookie: <key>=en` with default Accept-Language → localized `<title>`; 404 status and localized h1 in the body; `robots.txt` 200; deep link with query 200.
4. Browser: switch both directions (cookie written, reload, `lang` tracks), nav labels, `aria-current`, zero console errors on every route (`tab.console()` after `clearConsole`). For a non-default locale, assert `innerText` has no characters from the source language's accent set on routes without catalog content.
5. If a storage key is disclosed anywhere (privacy policy, `AGENTS.md`, a contract test), add the new cookie key to every list. Tests are usually literal-list equality, so one-sided edits fail.

### Slice discipline

For wide message migrations (~500 strings / 30+ files): dispatch per-area slices in one batch with the exact file list, message-file name, existing shared keys (reuse, never duplicate), the rule that catalog data stays in its source language with `lang="…"`, banned words, and "do not run build/test/lint": the parent runs one pass after all slices land. Expect 1–2 binding mistakes per slice (`useT()` bound too high, a key the slice forgot); `tsc` catches them together.

## B. Static export with URL-prefixed locales (`output: "export"`)

Use when the site has no runtime, middleware or cookies, so the URL must carry the locale. Reference: a bilingual site (PT at root, EN at `/en`).

### Shape

- **Default locale unprefixed** (`/docs/x`), every other locale one prefix (`/en/docs/x`). Never prefix the default: it breaks existing URLs, mirrors, sitemaps and negotiation routes.
- `lib/locale.ts` (zero imports, no cookie): `LOCALES`, `DEFAULT_LOCALE`, `LOCALE_PREFIX` (`""` or `"/en"`), `isLocale`/`toLocale`, `ogLocale`, `htmlLang`, `stripLocalePrefix(path)` (strips only a real segment: `/english` is not `/en/...`), `localizePath(path, locale)`, `activeLocale()`.
- **Two root layouts via route groups**: `git mv app/{page,layout,docs,…} app/(pt)/`, add `app/(en)/layout.tsx` and `app/(en)/en/**`. There must be **no** `app/layout.tsx`. Each group layout renders `<html lang>` (through a shared `SiteRoot`), the only way `lang` lands in the exported HTML rather than after hydration. Relative imports survive the move; keep `sitemap.ts`/`robots.ts` at the app root.
- One catalog per area (`lib/messages/<area>.ts`) with both languages (`const ptBR = {…}; const en: typeof ptBR = {…}`). Server components take a **required** `locale` prop: no default that silently renders the default language under the other prefix.
- Mirror data per language rather than translating at render: `content/docs/en/**` mirrors `content/docs/**` (same slugs, blocks, code bytes); `lib/data.en.ts` mirrors `lib/data.ts` (same ids, order, counts; translate labels and descriptions only). Guard both with structural parity tests.
- Client switcher is a **link**: `localizePath(stripLocalePrefix(usePathname()), next)`. Never a cookie write: the URL is the only state.

### Pitfalls

- **`app/not-found.tsx` renders outside every root layout** once route groups exist. It cannot use the layout's context, so it must mount its own provider. Its `useT()` throw shows at build time as a prerender error (`useLocale fora do LocaleProvider`), not at runtime.
- **The exported `404.html` degrades to Next's bare shell** (no `lang`, title, stylesheets) once the section moves into groups. Fix: a real `/404` route per tree (`app/(pt)/404/page.tsx`, `app/(en)/en/404/page.tsx`, `noindex`). The default one is what the export uses for `404.html`. Add a test asserting it exists.
- **Language-specific 404s on Vercel**: `routes` run before the filesystem, so append `{ "handle": "filesystem" }`, then `{ "src": "/en/(.*)", "status": 404, "dest": "/en/404" }`. `rewrites` cannot set a status. No catch-all for the default language: Vercel's default 404 already serves `404.html`.
- **Content negotiation doubles per locale**: `acceptNegotiation.ts` becomes `LOCALES.flatMap(...)`; `vercel.json` needs one route plus `Vary: Accept` per locale pair.
- **`node --test` cannot resolve `@/`**: anything a test imports (including via `app/sitemap.ts`) uses relative `.ts` imports. `import type { … } from "@/…"` is fine (erased).
- **`as const` labels block a translated catalog**: `typeof pt.CATEGORIES` freezes literals. Widen the EN type (`Omit<typeof pt, "CATEGORIES"> & { CATEGORIES: ReadonlyArray<{ label: string; key: string }> }`) rather than cast; pin identity with a parity test.
- **Source-path tests break on the move**: update every `app/<route>/page.tsx` string to the group path in the same change. Watch false positives: `/MIT\b/i` matches "limit" (use `\bMIT\b`); an unescaped `(` in a template-built `RegExp` throws "Unterminated group"; a "must be translated" check is wrong for identifiers (`messages.json`, `Claude Code`). Assert on prose ≥ 40 chars instead.
- A translated value equal to the Portuguese source is a smell: list keys where `en === ptBR && length > 24` and confirm each is identifier-like.

### Verification

1. `npm test` (add: locale round-trip, pt↔en parity of docs/catalog, sitemap hreflang, per-tree page-source assertions), `tsc --noEmit`, `npm run lint`, `npm run build`.
2. Build output: pages `○`/`●`, never `ƒ`; `out/<lang>/*.html` exists for every route.
3. Leak scan over `out/`: strip `<script>/<pre>/<code>`, then grep each locale's pages for the other language's markers and accents. Zero hits outside code.
4. Serve the export and drive a browser: `lang`, title, nav hrefs prefixed, switcher href points to the other language (shown, not current), 320px `scrollWidth <= innerWidth`, both themes, per-locale search index, per-locale 404 with `noindex`.

## C. `next lint` fails on gitignored generated files

Symptom (Next 15 App Router):
```
ESLint: 1 errors, 0 warnings in 1 files
@typescript-eslint/triple-slash-reference (1x) -> next-env.d.ts
```
`next-env.d.ts` is gitignored and regenerated by `next dev`/`next build`. A stale copy from an older Next version can carry `/// <reference ...>` lines that the flat ESLint config does not ignore (`eslint.config.mjs` typically ignores only `.next/*`, `out/*`, `node_modules/*`).

Decisive check: `mv next-env.d.ts /tmp/nev.bak && npm run lint`. Clean ⇒ artifact, not code. `next lint` does not recreate the file, so a fresh clone (CI: `npm ci && next lint`) never sees it. Do not fix it by editing eslint config or committing the file. Delete the stale file and let the next build regenerate it.

Attributing lint or test noise to a merge: generated and ignored files are the usual source of false "pre-existing" failures. Check whether the path is in the diff at all:
```bash
git diff --stat <before>..<after>        # is the file there?
git ls-files --error-unmatch <path>      # tracked? (fails ⇒ ignored)
```
If it is gitignored and absent from the diff, the merge did not cause it.
