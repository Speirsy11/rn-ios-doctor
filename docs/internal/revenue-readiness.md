# rn-ios-doctor revenue-readiness scan

_Last updated: 2026-05-15 11:01 BST. Internal planning note; do not publish as-is without review._

## Snapshot

`rn-ios-doctor` is a conservative local diagnostic CLI for React Native / Expo iOS build failures, especially Xcode 26-era breakage. It does not patch generated native files; it produces a prioritized report covering Xcode selection, CocoaPods/locale, package-manager context, Expo/RN versions, generated `ios/` state, risky `fmt` pod headers, PNG asset corruption, and local auth-bypass flags.

## Who might pay

1. **Solo founders / indie app builders using Expo**
   - Pain: app works in JS but iOS build suddenly fails after Xcode/macOS/Expo changes.
   - Buyer trigger: they need a TestFlight/App Store build quickly and do not understand native iOS tooling.
2. **Small agencies shipping RN/Expo apps**
   - Pain: hours lost to environment-specific macOS build failures across developers and CI.
   - Buyer trigger: a blocked client delivery or flaky onboarding for a new project.
3. **Non-iOS-leaning full-stack engineers**
   - Pain: CocoaPods/Xcode errors are opaque compared with web tooling.
   - Buyer trigger: paying for a one-off rescue is cheaper than learning the whole native stack under deadline.

## Revenue angle

Best first offer: **free/open CLI + paid RN/Expo iOS Build Rescue session**.

- The CLI is proof and lead qualification: users can paste a report instead of sending vague error screenshots.
- Paid work should be framed as diagnostics + build unblock, not a guarantee to fix every native dependency.
- Support pack can include a short written build-health report and a reproducible command checklist.

Suggested ladder:

- Free: CLI and Xcode 26 rescue guide.
- £99 async report review: user sends `rn-ios-doctor` output, package versions, and build error excerpt; Charlie returns likely root cause and next commands.
- £249 remote rescue call: 60-90 minutes screenshare to unblock local iOS build/TestFlight blocker.
- £499 agency/onboarding pack: project-specific build runbook + CI/local setup notes + one follow-up.

## Current friction

- **Install story is not npm-ready yet.** `package.json` has `bin`, but README only shows local `node ./bin/...` usage. Before publishing, add npm/npx usage and package metadata (`repository`, `bugs`, `homepage`, `files`).
- **Output format is human-only.** No `--json`/`--markdown`/`--ci` flags yet. Paid support and CI use would benefit from machine-readable output.
- **No fixtures/tests.** `test-fixtures/` is empty, and only `node --check` is available. Add tiny fixture projects for Expo/RN, monorepo-root warning, corrupt PNG simulation if feasible, and snapshot-ish report tests.
- **No README conversion path.** README explains checks but does not say who it is for, what to paste into issues/support, or how to request paid help.
- **Potential privacy concern.** Reports include absolute paths and environment hints. Add a redaction note before asking users to share output.

## Proof/evidence available now

- Built from real local pain: Xcode 26-era Expo/RN failures encountered while getting Charlie's projects running on a Mac mini.
- CLI already checks concrete failure classes: Command Line Tools vs full Xcode, non-UTF-8 locale, CocoaPods missing, generated iOS project state, `fmt` consteval risk, bad PNG assets, and auth-bypass env smell.
- Current lightweight verification passes: `npm run check` / `node --check ./bin/rn-ios-doctor.js`.

## Internal readiness verdict

**Promising but not publish-ready for npm.** It is strong enough to become a GitHub proof asset and support-offer lead magnet after a small hardening pass, but needs clearer install instructions, package metadata, output modes, and minimal tests before being positioned publicly.

## Approval-gated next steps

Before public GitHub/npm/outreach, ask Charlie to approve:

- Whether this should be published under `Speirsy11/rn-ios-doctor` or kept private while dogfooding.
- Whether paid support can be described as actively available.
- Whether pricing should be UK GBP-first (£99/£249/£499) or USD-first for wider RN market.
- Whether to publish npm package after adding tests/output flags, or keep as a GitHub-only script first.
