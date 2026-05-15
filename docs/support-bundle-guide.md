# Support bundle guide

`rn-ios-doctor` can print redacted reports that are safer to paste into GitHub issues, support requests, or internal team chats.

## Generate a paste-friendly report

From this repository:

```bash
node ./bin/rn-ios-doctor.js --support-bundle /path/to/react-native-project
```

To save the report as an attachment instead of copying from the terminal:

```bash
node ./bin/rn-ios-doctor.js --support-bundle --output rn-ios-doctor-report.md /path/to/react-native-project
node ./bin/rn-ios-doctor.js --json --output rn-ios-doctor-report.json /path/to/react-native-project
```

After npm publication, the intended commands will be:

```bash
npx rn-ios-doctor --support-bundle /path/to/react-native-project
npx rn-ios-doctor --support-bundle --output rn-ios-doctor-report.md /path/to/react-native-project
```

`--support-bundle` is an alias for redacted Markdown output. If you need machine-readable output, use `--json` instead. `--output <file>` writes only to a new file and refuses to overwrite an existing file.

## What gets redacted automatically

The support bundle replaces:

- the inspected project root with `<project>`
- your home directory with `~`

This removes the most common local path leaks while keeping the report useful.

## What you must still review manually

This is not a secret scanner. Before sharing a report publicly, remove or replace:

- tokens, API keys, passwords, and `.env` values
- Apple account, signing, certificate, or provisioning profile details
- proprietary app, client, company, or package names if they are sensitive
- private build logs that include credentials or customer data
- NDA-sensitive native error excerpts

## What to include with a support request

A useful request usually includes:

- the redacted support bundle
- the exact failing command, for example `npx expo run:ios` or `pod install`
- the first relevant error excerpt, not the entire build log
- what changed recently: Xcode, macOS, Expo/RN, dependency, new Mac, or CI image
- whether this is Expo managed, Expo prebuild, or bare React Native

## Example redacted excerpt

```markdown
# rn-ios-doctor report

- Project: <project>
- Host: darwin 25.5.0 arm64
- Summary: 0 fail, 2 warn, 7 ok, 4 info

## [WARN] xcode-select points at Command Line Tools

  /Library/Developer/CommandLineTools

  Fix: Use `sudo xcode-select -s /Applications/Xcode.app/Contents/Developer` or set `DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer` per command.

## [WARN] No ios/ directory found

  Expo managed projects generate this during prebuild/run:ios.

  Fix: For native builds, run `npx expo prebuild --platform ios` or `npx expo run:ios` when appropriate.
```
