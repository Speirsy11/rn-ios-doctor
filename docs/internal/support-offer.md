# RN / Expo iOS Build Rescue support offer

_Internal draft. Do not post or send without Charlie approval._

## Positioning

React Native and Expo iOS builds often fail at the seam between JavaScript tooling, CocoaPods, Xcode, generated native projects, and local macOS state. `rn-ios-doctor` gives users a safe first diagnostic pass, then paid support turns the report into a concrete unblock plan.

Short public angle:

> Stuck on an Expo / React Native iOS build after an Xcode update? Run `rn-ios-doctor`, send the report, and get a focused rescue plan instead of guessing through CocoaPods and Xcode errors.

## Ideal customer

- Has a React Native or Expo app.
- Can run commands locally on macOS.
- Is blocked on `expo run:ios`, `pod install`, Xcode archive, TestFlight prep, or a similar iOS build step.
- Values a practical unblock over a broad consulting engagement.

Not a fit:

- Native iOS-only Swift/Obj-C apps.
- Full app rewrites or undefined feature work.
- Requests involving production secrets, account takeover, or shipping unsafe auth bypasses.

## Offer tiers

### 1. Async build report review — £99

Customer sends:

- `rn-ios-doctor` output with secrets/paths redacted as needed.
- Relevant build error excerpt.
- `package.json`, Expo SDK/RN version, Xcode version, and whether the app uses Expo managed/prebuild/bare.

Charlie returns:

- Likely root cause(s), ranked by confidence.
- Safe next commands/checks.
- Red flags that should not be patched blindly.
- Whether a live rescue call is recommended.

Boundary: no repo access required; no guarantee of complete fix.

### 2. Live iOS build rescue call — £249

60-90 minute remote session focused on one app and one build blocker.

Deliverables:

- Walk through `rn-ios-doctor` report and current build error.
- Fix or isolate local setup blockers where possible.
- Produce a short command/runbook note for the project.
- Identify when the right answer is an Expo/RN/dependency upgrade rather than a local patch.

Boundary: one app, one primary iOS build path, no production credential handling.

### 3. Agency/project build runbook — £499

For teams repeatedly losing time to local iOS setup.

Deliverables:

- Project-specific setup checklist.
- Known-good macOS/Xcode/Node/CocoaPods commands.
- CI/local parity notes where available.
- Build failure triage checklist based on `rn-ios-doctor`.
- One follow-up review after the team tries the runbook.

Boundary: advisory/runbook work, not ongoing app maintenance.

## Support intake checklist

Ask for these before accepting a job:

- Is this Expo managed, Expo prebuild, bare RN, or unknown?
- What exact command fails?
- What changed recently: Xcode/macOS/Expo/RN/dependency upgrade/new Mac/new CI?
- Can they reproduce from a clean checkout?
- Are they willing to avoid sharing production secrets and rotate anything accidentally exposed?

## Redaction note for users

Before sharing output, remove or replace:

- Home directory names if private.
- App/company names if under NDA.
- Tokens, API keys, `.env` values, Apple account details, provisioning profile secrets.

`rn-ios-doctor --support-bundle` now produces redacted Markdown by replacing the inspected project root with `<project>` and the home directory with `~`. Users still need to remove tokens, `.env` values, Apple account details, and NDA-sensitive names before sharing.

## Public CTA draft

> If this report points at a blocker and you want help, I can review your RN/Expo iOS build failure asynchronously or on a short rescue call. Send the redacted report, the failing command, and the first relevant build error. I’ll tell you whether it looks like local setup, dependency/Xcode compatibility, or a project-specific native issue.

## Next product improvements that strengthen the offer

- `--json` and `--markdown` output.
- File export support for `--support-bundle ./report.md` or `--output report.md` if users prefer attachments over copy/paste.
- `--ci` mode with stable exit codes and no noisy local-only checks.
- Fixture-based tests for common findings.
- README section: “Paste this in a support request.”
