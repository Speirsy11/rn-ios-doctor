# rn-ios-doctor GitHub-first release plan

_Internal approval-gated plan. Do not publish this file._

## Verdict

`rn-ios-doctor` is ready for a **GitHub-first public release after Charlie approval**, provided the internal docs below are moved/excluded before any public push. npm can wait; the package `files` allowlist already keeps npm tarball contents public-safe, but GitHub exposes the repository tree, so the public/private doc split matters first.

## Files safe for public GitHub

Include exactly these current files for the first public repository commit:

- `README.md` — public positioning, checks, usage, redacted output modes, and public docs links.
- `package.json` — package name/version/bin/scripts/keywords/license/files allowlist.
- `bin/rn-ios-doctor.js` — diagnostic CLI source.
- `docs/xcode-26-rescue-guide.md` — public troubleshooting guide.
- `docs/support-bundle-guide.md` — public-safe sharing/redaction guide.
- `test/output-modes.test.js` — local tests for JSON/Markdown/support-bundle/output behavior.
- `test-fixtures/minimal-rn/package.json` — minimal fixture for tests.

Optional before public release, if Charlie wants it in the first commit:

- `LICENSE` — add only after Charlie confirms copyright/name posture.

## Files to exclude or move before public GitHub release

Move these out of the repo or leave them untracked and outside the public branch before creating/pushing a public GitHub repo:

- `docs/revenue-readiness.md` — internal buyer/pricing/monetisation strategy.
- `docs/support-offer.md` — internal paid-support tiers and CTA draft.
- `docs/publish-readiness.md` — internal approval packet and unpublished route.
- `docs/public-release-checklist.md` — internal public/private split checklist.
- `docs/github-first-release-plan.md` — this internal release plan.

Do not publish future files containing launch strategy, outreach copy, sales notes, Charlie-specific history, approval packets, or private pricing unless explicitly approved.

## Exact local commands after Charlie approval

Run from the repo root:

```bash
cd /Users/charliespeirs/Developer/rn-ios-doctor

# 1) Preserve internal planning docs outside the public repo tree.
mkdir -p ../rn-ios-doctor-internal-docs-2026-05-15
mv docs/revenue-readiness.md \
  docs/support-offer.md \
  docs/publish-readiness.md \
  docs/public-release-checklist.md \
  docs/github-first-release-plan.md \
  ../rn-ios-doctor-internal-docs-2026-05-15/

# 2) Re-run local release gates.
npm run check
npm test
git diff --check
node ./bin/rn-ios-doctor.js --support-bundle test-fixtures/minimal-rn >/tmp/rn-ios-doctor-support-bundle.md
npm pack --dry-run

# 3) Review public-only tree and staged diff.
git status --short
find . -maxdepth 3 -type f ! -path './.git/*' | sort

git add README.md \
  package.json \
  bin/rn-ios-doctor.js \
  docs/support-bundle-guide.md \
  docs/xcode-26-rescue-guide.md \
  test/output-modes.test.js \
  test-fixtures/minimal-rn/package.json

git diff --cached --check
git diff --cached --stat
git diff --cached -- README.md package.json bin/rn-ios-doctor.js docs test test-fixtures

# 4) Commit locally only.
git commit -m "Prepare rn-ios-doctor GitHub-first release"
```

Only after a separate explicit approval for public GitHub actions:

```bash
# Replace with the approved repo URL if Charlie chooses a different owner/name.
git remote add origin git@github.com:Speirsy11/rn-ios-doctor.git
git branch -M main
git push -u origin main
```

Do **not** run `git push`, `gh repo create`, `npm login`, `npm publish`, public posts, outreach, or support-offer publication without separate approval.

## Suggested GitHub repository metadata

Do not set this yet; use it as the approval packet.

- Repository name: `rn-ios-doctor`
- Description: `Local React Native / Expo iOS build diagnostics for Xcode and CocoaPods failures.`
- Visibility: public, after internal docs are excluded/moved.
- Topics:
  - `react-native`
  - `expo`
  - `ios`
  - `xcode`
  - `cocoapods`
  - `cli`
  - `diagnostics`
  - `troubleshooting`
  - `developer-tools`

## Launch copy variants

### 1) Developer tool

`rn-ios-doctor` is a small local CLI for React Native and Expo iOS build diagnostics. It checks Xcode selection, CocoaPods/locale issues, Expo/RN versions, generated iOS project state, risky Pods, PNG asset problems, and support-bundle redaction.

### 2) Xcode 26 rescue

Moved a React Native or Expo app onto a new Mac/Xcode and iOS builds started failing? `rn-ios-doctor` gives you a conservative local report before you start deleting Pods, patching generated files, or guessing through Xcode errors.

### 3) Support bundle

Need help with an RN/Expo iOS build failure? Run `rn-ios-doctor --support-bundle` to create a redacted Markdown report you can paste into an issue, team chat, or support request without leaking the most common local paths.

## Final approval checklist

Charlie should approve or decide these before any public GitHub release:

- [ ] Public repo owner/name: default suggestion `Speirsy11/rn-ios-doctor`.
- [ ] GitHub-first only, with npm publication deferred.
- [ ] Whether to add a `LICENSE` file now and what copyright name to use.
- [ ] Whether package metadata should include `repository`, `bugs`, and `homepage` before first commit or after repo creation.
- [ ] Internal docs moved/excluded: revenue, support offer, publish readiness, public checklist, and this plan.
- [ ] Paid support is **not** publicly advertised yet, unless Charlie separately approves exact wording/pricing.
- [ ] Local gates pass: `npm run check`, `npm test`, `git diff --check`, support-bundle smoke, and `npm pack --dry-run`.
- [ ] Final staged diff contains only public-safe files.
- [ ] Separate approval granted before `git push` or any GitHub repo creation.
- [ ] Separate approval granted before `npm login`, `npm publish`, public posts, outreach, or taking paid-support inquiries.
