# rn-ios-doctor

A small local diagnostic CLI for React Native / Expo iOS build failures, especially the Xcode 26-era problems that can appear when moving Expo/RN projects onto a fresh Mac or Xcode install.

It is deliberately conservative: it detects and explains problems. It does **not** patch Pods or generated native files automatically.

## Checks

- Xcode installation and selected developer directory.
- `xcode-select` pointing at Command Line Tools instead of full Xcode.
- `DEVELOPER_DIR` override.
- CocoaPods availability and UTF-8 locale (`LANG` / `LC_ALL`).
- Node, pnpm, npm versions.
- Expo / React Native package versions.
- Presence of generated `ios/` project and Podfile.
- Known `fmt` pod consteval risk under Xcode 26.
- Corrupt PNG assets using `sips` verification on macOS.
- Local simulator auth-bypass env smell, so it does not accidentally ship.

## Usage

```bash
node ./bin/rn-ios-doctor.js /path/to/react-native-project
# or from inside a project
node /path/to/rn-ios-doctor/bin/rn-ios-doctor.js

# redacted support bundles
node ./bin/rn-ios-doctor.js --json /path/to/react-native-project
node ./bin/rn-ios-doctor.js --markdown /path/to/react-native-project
node ./bin/rn-ios-doctor.js --support-bundle /path/to/react-native-project

# write a redacted report file; refuses to overwrite existing files
node ./bin/rn-ios-doctor.js --support-bundle --output rn-ios-doctor-report.md /path/to/react-native-project
```

## Docs

- [Xcode 26 rescue guide](docs/xcode-26-rescue-guide.md)
- [Support bundle guide](docs/support-bundle-guide.md)

Internal monetisation and release-planning notes may exist in local working copies; exclude them from public releases unless intentionally approved.

## Output modes

Default text output is intended for local terminal use. `--json`, `--markdown`, and `--support-bundle` produce redacted support bundles: project paths are replaced with `<project>` and home-directory paths with `~`, making them safer to paste into support requests. Use `--support-bundle` when asking for paid help or opening an issue because it defaults to paste-friendly Markdown.

Add `--output <file>` (or `-o <file>`) with `--json`, `--markdown`, or `--support-bundle` to save the redacted report as an attachment. The CLI writes only to a new file and refuses to overwrite an existing one.

## Severity

- `FAIL`: likely blocking.
- `WARN`: likely risky or worth reviewing.
- `OK`: looks healthy.
- `INFO`: context only.

## Safety

This tool is a diagnostic assistant, not a magic fixer. Generated Pods and native project files are fragile; review changes manually before patching.
