# rn-ios-doctor publish readiness packet

_Last updated: 2026-05-15 final audit. Internal approval packet; do not publish as-is._

## Readiness verdict

**Locally launch-ready after Charlie approval; npm/GitHub publish not yet approved.**

The CLI now has a coherent free-tool + paid-support shape: conservative local diagnostics, redacted JSON/Markdown support output, a `--support-bundle` alias, fixture tests, README usage notes, an Xcode 26 rescue guide, and internal revenue/support docs.

## Final audit update — 2026-05-15 chunk 10

Local final gate passed after a small public-copy cleanup that removed Charlie-specific wording from public-safe README/Xcode guide text.

Passed checks:

```bash
npm run check
npm test
git diff --check
node ./bin/rn-ios-doctor.js --support-bundle test-fixtures/minimal-rn
npm pack --dry-run
```

Results:

- 6/6 tests passed.
- Support-bundle smoke output redacted the fixture path to `<project>` and leaked no home path/project path by grep check.
- `npm pack --dry-run` included only 5 public-safe files: `README.md`, `bin/rn-ios-doctor.js`, `docs/support-bundle-guide.md`, `docs/xcode-26-rescue-guide.md`, and `package.json`.
- Repo-level grep still finds Charlie/strategy references only in internal docs (`docs/revenue-readiness.md`, `docs/support-offer.md`, `docs/public-release-checklist.md`) and approval text; these should be excluded/moved before public GitHub release.

## What is ready

- CLI entrypoint and `bin` package mapping are present.
- Local text report still works for terminal use.
- Redacted shareable report modes:
  - `--json`
  - `--markdown` / `--md`
  - `--support-bundle` (paste-friendly Markdown alias)
- Minimal fixture tests cover JSON, Markdown, and support-bundle redaction.
- README explains output modes and links docs.
- Existing support/revenue drafts define a plausible first paid offer without taking any external action.


## Public/private documentation split

Public-safe for first GitHub release after final review:

- `README.md`
- `docs/xcode-26-rescue-guide.md`
- `docs/support-bundle-guide.md`
- CLI source, package metadata, tests, and fixtures

Internal-only before public release:

- `docs/revenue-readiness.md`
- `docs/support-offer.md`
- `docs/publish-readiness.md`
- `docs/public-release-checklist.md`

See `docs/public-release-checklist.md` for the exact pre-publish gate.

## Public metadata still needed before npm

Add only after Charlie confirms public repo/package route:

- `repository` URL.
- `bugs` URL.
- `homepage` URL.
- `files` allowlist, likely `bin/`, `docs/xcode-26-rescue-guide.md`, `README.md`, `LICENSE`, `package.json`.
- Optional npm `publishConfig.access` if publishing scoped/private variants.
- Confirm npm package name availability/ownership; do not run `npm publish` or `npm login` without approval.

## Claims and pricing needing approval

Do not publicly claim these until Charlie approves availability and wording:

- Paid RN/Expo iOS rescue support is actively available.
- Prices: £99 async report review, £249 live rescue call, £499 agency/runbook pack.
- Any guarantee-like wording. Keep claims to diagnostics, triage, and practical unblock support, not guaranteed fixes.
- Whether GBP-first or USD-first pricing fits the target market.
- Whether internal docs (`revenue-readiness.md`, `support-offer.md`, this packet) should remain private or be excluded from a public release.

## Privacy/redaction position

`--json`, `--markdown`, and `--support-bundle` redact the inspected project root to `<project>` and the user's home directory to `~`. This is safer for support sharing, but not a full secret scanner. Public instructions should still tell users to remove tokens, `.env` values, Apple account details, proprietary app names, and NDA-sensitive excerpts before posting.

## Approval-gated next commands

Only run after explicit Charlie approval and after final metadata decisions:

```bash
# local final gate
npm run check
npm test
git diff --check
node ./bin/rn-ios-doctor.js --support-bundle /path/to/react-native-project

# inspect package contents; safe local dry-run, but still best after metadata review
npm pack --dry-run

# if Charlie approves git publication
# git add README.md package.json bin/rn-ios-doctor.js docs test test-fixtures
# git commit -m "Prepare rn-ios-doctor launch readiness"
# git remote add origin <approved-public-repo-url>
# git push -u origin main

# if Charlie separately approves npm publishing
# npm login
# npm publish
```

## Recommended launch path

1. Keep internal strategy docs private or move them out before public release.
2. Publish GitHub first with README, CLI, tests, Xcode guide, and license.
3. Dogfood on one or two local RN/Expo projects using `--support-bundle`.
4. Add npm metadata and run `npm pack --dry-run`.
5. Publish npm only after Charlie confirms package name, support availability, and pricing posture.
