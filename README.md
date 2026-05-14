# rn-ios-doctor

A small local diagnostic CLI for React Native / Expo iOS build failures, especially the Xcode 26-era problems Rocky hit while getting Expo/RN projects running on Charlie's Mac mini.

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
```

## Severity

- `FAIL`: likely blocking.
- `WARN`: likely risky or worth reviewing.
- `OK`: looks healthy.
- `INFO`: context only.

## Safety

This tool is a diagnostic assistant, not a magic fixer. Generated Pods and native project files are fragile; review changes manually before patching.
