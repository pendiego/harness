---
name: tauri-release-and-selfupdate
description: "Use for Tauri 2 desktop apps: scaffolds, release profile and hardening, icon swap, deep links, GitHub or Nexus publishing, and self-update tests against throwaway GitHub releases with rollback."
---

# Tauri release and self-update tests

Merged from: tauri-desktop-release-smoke github-release-self-update-test. Each section below keeps one source skill in full.

## Source: tauri-desktop-release-smoke


### Tauri 2 desktop: scaffold, icon, deep links, release

#### Scaffold (SvelteKit)
- `npx create-tauri-app@latest <Name> --template svelte-ts --manager npm --identifier <id> --yes --force`. `--force` is needed when the target dir exists, even if empty. Then `npm install`.
- The template ships `src/routes/+layout.ts` with `ssr = false` and adapter-static.
- Plugins: add the crate (for example `tauri-plugin-dialog = "2"`), call `.plugin(...init())` in `lib.rs`, add the permission (`dialog:default`) to `src-tauri/capabilities/default.json`, and install the npm package. The opener npm package is not installed automatically if you import `openUrl`; check `package.json`.
- Slim release profile: `codegen-units=1, lto=true, opt-level="s", panic="abort", strip=true`. Set `bundle.targets` to only what you ship (for example `["nsis"]`).
- Crates with C++ build steps (for example `unrar`) need a C++ toolchain.
- Cold `npm run tauri build` can take several minutes. Run it in the background and wait.

#### Verify
- `cd src-tauri && cargo test` (`-- --ignored` for network tests); `npm run check` for svelte-check.
- Launch the release binary and check the process is alive and the app wrote its backend cache/data file. This proves launch and backend startup only; UI click-through is not automated.

#### Icon swap
1. `npx tauri icon <1024.png>` regenerates `src-tauri/icons`. Delete `android/` and `ios/` if you only build desktop bundles.
2. Cargo may not re-embed the Windows icon when only `icon.ico` changes. Add `println!("cargo:rerun-if-changed=icons");` to `src-tauri/build.rs`, or `touch src-tauri/build.rs` before the build.
3. Verify the embed: read `icon.ico` (ICONDIR count at offset 4; 16-byte entries from offset 6; size at +8; offset at +12). Take the first 4096 bytes of the largest frame and check `exe.indexOf(chunk) >= 0` in the built binary. Do not trust `ExtractAssociatedIcon` (it returned a blank bitmap).
4. Installer size and SHA-256 change on every rebuild. Update any docs quoting the hash after the LAST build.
5. The OS icon cache can keep the old icon. That is not a build bug.

#### Deep links (custom schemes such as `nxm://`)
- `tauri-plugin-deep-link` 2.6.x: `app.deep_link().register("x")` alone is not enough on Windows or Linux. Declare the scheme in `tauri.conf.json`:
  `"plugins": { "deep-link": { "desktop": { "schemes": ["nxm"] } } }`
- Capability `deep-link:default`. `tauri_plugin_single_instance::init(..)` must be the FIRST plugin.
- Frontend: `getCurrent()` for cold start, `onOpenUrl()` for an already-running instance.
- Test without real credentials: start the dev app with a remote-debug port, then (a) for a running instance, listen for `deep-link://new-url` and launch the binary with a synthetic URL, checking the payload arrives and only one process remains; (b) for a cold start, kill the app and launch it with the URL argument. Assert on UI state, not toasts (toasts vanish).

#### Release hardening
- Set a real CSP in `tauri.conf.json`. Restrict `opener:allow-open-url` to the needed schemes (for example `https://**`).
- Bundled font (fontsource OFL): copy `node_modules/@fontsource-variable/<font>/LICENSE` to `src-tauri/licenses/` and add `"resources": ["licenses/*"]` under `bundle`.
- Screenshots for listings: set the viewport to 1280x800 first; avoid account names in captures.

#### Smoke-test hygiene
- Before any smoke test that installs/uninstalls mods or changes the game dir, copy the app data files (`mods.json`, `settings.json`) to a temp dir and restore them after, verifying with `cmp`.
- localStorage-driven UI state (lang, onboarded, toured) persists; set it explicitly before clicking by text.

#### Publishing
- Nexus Mods quarantines self-extracting `.exe`; ship a portable zip (binary + LICENSE + licenses/). Keep the portable dist folder gitignored.
- Scan the exact released file on VirusTotal. A hash from an older build proves nothing.
- GitHub push rejected for email privacy: set repo-local `user.email` to `<id>+<login>@users.noreply.github.com` (get the id and login from `gh api user`; check which account owns the repo).
- Protected branch guard: push the release branch in its own call, then have the user merge to `main` outside omp if the guard blocks it.
- `git add -A` only after `.gitignore` covers build output, generated icons, portable dist, and screenshots with personal data.

## Source: github-release-self-update-test


### Self-update E2E against a throwaway GitHub release

App model: checks `releases/latest`, verifies the asset's API `digest` (sha256), swaps the running binary (rename old, move new in, spawn), and rolls back on spawn failure.

#### Setup
1. `gh auth status`. The repo owner account must be active (`gh auth switch`). Deleting the temp repo needs `delete_repo` scope: `gh auth refresh -h github.com -s delete_repo`.
2. Build two distinct binaries by changing the version string. Touch a source file so the build reruns. Confirm the version string is inside each binary. Restore the version afterwards.
3. `gh repo create <owner>/<name>-updtest --public`. An empty repo rejects releases (HTTP 422). Seed a commit first: `gh api -X PUT repos/<r>/contents/README.md -f message=seed -f content=dGVzdA==`.
4. Publish releases from a script with list-argument subprocess calls, not shell strings (paths with spaces or backslashes break).
5. Wait about 5 s after creating a release before checking `releases/latest`. It can be stale for a few seconds and report "up to date".

#### Tests
Run a temp copy of the old build in its own folder. Use a portable config file next to the binary.
- Happy path: start the old version, trigger the update check from its UI, confirm. Assert:
  - the installed binary's sha256 equals the release asset's digest;
  - the old PID is gone and exactly one instance is running;
  - the config file bytes are unchanged;
  - no `.old` or `.new` leftovers.
- Rollback: publish a later tag whose asset is an unrunnable file (for example the bytes `MZ-not-a-real-executable`). Its digest is correct, so it passes verification and fails at spawn. Assert: the binary sha is unchanged, the same PID is alive, an error is shown, and no leftovers remain.
- Not covered by this recipe: tampered download (hash mismatch) and read-only install folder. Add separate checks.

#### Pitfalls
- Kill stray instances before each run. Single-instance locks make a second launch exit silently.
- Text-mode writes can double carriage returns (`\r\n` becomes `\r\r\n`). Compare bytes against what was written.
- Cleanup: delete the temp repo and its releases when done, or tell the user to do it manually if the scope is missing.

