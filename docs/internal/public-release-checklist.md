# rn-ios-doctor public release checklist

_Internal approval checklist. Keep this private unless Charlie intentionally publishes it as project governance._

## Public-safe files for first GitHub release

These can be included in a public repository after the final verification gate:

- `README.md` — usage, checks, redacted output modes, and public-safe docs links.
- `bin/rn-ios-doctor.js` — diagnostic CLI.
- `package.json` — package metadata, scripts, keywords, license, and bin mapping.
- `test/` and `test-fixtures/` — local fixture tests.
- `docs/xcode-26-rescue-guide.md` — neutral troubleshooting guide.
- `docs/support-bundle-guide.md` — public-safe sharing instructions and sample redacted output.
- `LICENSE` if one is added and Charlie approves the copyright/name.

## Internal-only files before public release

Keep these out of a public repo, or move them to a private planning folder before publishing:

- `docs/revenue-readiness.md` — pricing, buyer segments, and monetisation strategy.
- `docs/support-offer.md` — service tiers, public CTA draft, and support boundaries.
- `docs/publish-readiness.md` — internal approval packet and unpublished launch path.
- `docs/public-release-checklist.md` — this internal split/checklist, unless intentionally kept as governance.
- Any future launch copy, outreach drafts, sales notes, or Charlie-specific project history.

## README/link policy

Before public release, ensure README links only public-safe docs by default. It may mention that support/paid-help docs are internal in a private branch, but public README should not expose pricing or availability until Charlie approves it.

Recommended public docs list:

- Xcode 26 rescue guide
- Support bundle guide

## Exact pre-publish checklist

1. Confirm public route:
   - GitHub owner/repo URL.
   - npm package name and whether npm is in scope now or later.
2. Confirm support posture:
   - no paid support mentioned publicly yet, or approved wording/pricing.
   - no guarantees of fixes; keep claims to diagnostics and triage.
3. Remove or exclude internal-only docs listed above.
4. Add npm metadata only after repo route is approved:
   - `repository`
   - `bugs`
   - `homepage`
   - `files` allowlist
5. Run local verification:
   - `npm run check`
   - `npm test`
   - `git diff --check`
   - `node ./bin/rn-ios-doctor.js --support-bundle test-fixtures/basic-expo-app`
6. Inspect package contents before npm:
   - `npm pack --dry-run`
7. Do a final redaction scan with available tools:
   - search for tokens, private keys, `.env`, Apple credentials, local usernames, and strategy/pricing terms.
8. Publish only after explicit Charlie approval:
   - no `git push`, `npm login`, `npm publish`, public posts, outreach, or submissions without approval.

## Recommended first public shape

Start with a free diagnostic CLI and public troubleshooting docs. Keep monetisation strategy private until Charlie confirms that RN/Expo iOS rescue support is actively available and how it should be priced/positioned.
