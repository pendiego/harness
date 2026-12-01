---
name: git-history-and-repo-ops
description: "Use for git sync and [gone] branch pruning, GH007 private-email push rejections, publishing a folder to a new GitHub repo, importing a repo subdir with history, or shrinking repo history."
---

# Git history and repo operations

Guard-blocked pushes, merges to main and branch deletions under omp: see `omp-git-release-and-landing`. Commands below are generic; run them outside omp's guard only with the user's approval.

## 1. Sync local repo and prune gone branches
```bash
git fetch --all --prune
git branch -vv                           # look for [origin/...: gone]
git checkout main && git pull --ff-only
git checkout dev && git pull --ff-only   # if the repo has dev
git branch -d <branch>                   # [gone] only: delete only if merged, or the user asked
```
Gone = merged or deleted on GitHub. Do not delete without confirmation.

## 2. GH007 "push would publish a private email address"
Symptom: `remote: error: GH007: Your push would publish a private email address.`

Prevent (new repo, before first commit):
```bash
id=$(gh api user --jq .id); login=$(gh api user --jq .login)
git config user.email "$id+$login@users.noreply.github.com"
```
If already committed: `git commit --amend --reset-author --no-edit`.

Fix (rewrite only unpushed commits):
```bash
E=<id>+<login>@users.noreply.github.com
export GIT_AUTHOR_EMAIL=$E GIT_COMMITTER_EMAIL=$E GIT_COMMITTER_NAME=<login>
git rebase origin/<base> --exec 'git commit --amend --no-edit --reset-author'
git log origin/<base>..HEAD --format='%h %ae|%ce'   # verify, then push
```
- `gh api user --jq .id,.login` works without the `user` scope; `gh api user/emails` needs it: skip.
- Put `git -c user.email=...` before rebase args only if you know it; placing it after `rebase` args is parsed wrongly. Env vars are reliable.
- Hashes change; other local branches still hold the private email: tell the user. `git config user.email` change is not done automatically; suggest it (ask first).
- Multiple accounts on `gh`: the active one owns the repo.

## 3. Publish a local non-git folder as a new GitHub repo
1. `git init -q -b main`. Write `.gitignore` FIRST. Tauri/SvelteKit example: `/src-tauri/target`, `/src-tauri/gen/schemas`, `node_modules`, `/build`, `/.svelte-kit`, `.env*`. Then `git add -A` and check no `target`/`node_modules` is staged.
2. Set noreply email before the first commit (section 2).
3. Brand-new repo has no main, so no PR is possible. Use `git checkout -b initial-import` (own call), then `gh repo create <name> --public --source . --description "..."` WITHOUT `--push`, then `git push -u origin initial-import`.
4. Ask the user to run `git push origin initial-import:main` outside omp. Then `gh repo edit OWNER/REPO --default-branch main` and `gh api -X DELETE repos/OWNER/REPO/git/refs/heads/initial-import`.
5. Do not evade the guard with `HEAD:refs/heads/main`.
- README: match the app UI language (user's projects are Portuguese-UI). Read Cargo.toml/package.json/module headers for facts; flag unverified claims in the final message.

## 4. Import another repo into `<prefix>/` keeping history
Pitfall: `git subtree add --prefix=<p> <remote> <ref>` keeps original hashes, but `git log -- <p>/` and `git blame <p>/file` stop at the merge commit. For per-file log/blame, rewrite paths instead. Tell the user: rewritten hashes differ from the source; `git subtree pull/split` no longer applies.

1. Pick the ref deliberately: `git -C <src> fetch origin`; compare local vs `origin/<branch>` vs `main` (`rev-list --count`, `^{tree}`). Local branches are often stale.
2. Work in a temp clone (never rewrite the source checkout):
   ```bash
   T=$(mktemp -d); git clone -q --single-branch --branch <ref> <src> $T/src
   ```
3. If git-filter-repo is missing and `pip install --user` is blocked (PEP 668) and venv lacks ensurepip:
   ```bash
   pip download -q --no-deps -d /tmp/gfrdl git-filter-repo
   cd /tmp/gfrdl && python3 -m zipfile -e git_filter_repo-*.whl x
   cd $T/src && python3 /tmp/gfrdl/x/git_filter_repo.py --to-subdirectory-filter <prefix> --force
   ```
4. Merge: `git fetch -q $T/src <ref>` then `git merge --allow-unrelated-histories --no-ff -m "chore(<prefix>): import <repo> history into <prefix>/" FETCH_HEAD`.
5. Verify: `git log --oneline -- <prefix>/ | wc -l` = source commit count; `git blame <prefix>/package.json` shows original commits.
6. Clean up `$T` and `/tmp/gfrdl`.

Follow-ups that usually apply:
- Move `<prefix>/.github/workflows/*` to root with `paths: ['<prefix>/**', '<workflow file>']`, `defaults.run.working-directory`, prefixed script paths. Add `paths-ignore` for `<prefix>/**` to other workflows ONLY if no branch protection/ruleset requires their checks (`gh api repos/O/R/branches/B/protection`, `gh api repos/O/R/rulesets`).
- Root recursive linters (e.g. `Invoke-ScriptAnalyzer -Path . -Recurse`) will now scan `<prefix>/`.
- With npm workspaces at root, keep the imported app out of them with its own lockfile unless asked.
- An output filter (rtk) can hide `log`/`blame` output: use `/usr/bin/git --no-pager ... | cat`.
- Commit hook may enforce subject ≤ 72 chars.

## 5. Shrink a bloated repo (rewrite history, keep only HEAD's paths)
Worked on pendiego/portfolio: 105 MB → 5.5 MiB pack, tree identical.
1. Land pending normal changes first. Fix GH007 (section 2) if the push fails.
2. `gh pr merge N --squash --delete-branch` also checks out main and fast-forwards locally; the local feature branch may not exist afterwards.
3. Record `git rev-parse origin/main` and `HEAD^{tree}`. Backup: `git bundle create "$TMPDIR/x.bundle" --all` then `git bundle verify`.
4. Keep list: `git -c core.quotepath=off ls-tree -r --name-only HEAD > $TMPDIR/keep-paths.txt` (UTF-8, LF). Check its line count equals `ls-tree | wc -l`.
5. `uvx git-filter-repo --paths-from-file "$TMPDIR/keep-paths.txt" --force` (removes the origin remote). Then `git reflog expire --expire=now --all; git gc --prune=now --aggressive`. Check the tree hash is unchanged, `git count-objects -vH`, `git fsck --full`.
6. `git remote add origin <url>`; force-push with lease: `git push --force-with-lease=main:<OLD_SHA> origin main:refs/heads/main`.

Gotchas:
- Untracked dirs (e.g. `.omp/`) are untouched by filter-repo.
- The bigpowers guard blocks any `push --force*` (regex `/push\s+--force/`), and the bash tool has no `env` for `GIT_BIGPOWERS_LAND`. Do NOT bypass (e.g. `+main`); hand the exact command to the user.
- Rewritten history keeps old author emails (e.g. a private address): GH007 may return. Rewrite authors with `--mailmap` or `--email-callback` to noreply.
- Other clones become incompatible: tell the user to re-clone. GitHub's displayed disk usage drops only after its GC.
- Run test scripts directly (`npm test` hides output under omp).
