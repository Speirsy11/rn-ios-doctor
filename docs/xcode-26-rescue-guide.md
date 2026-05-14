# React Native / Expo iOS rescue guide for Xcode 26

This is the human-facing checklist behind `rn-ios-doctor`.

## 1. Confirm full Xcode is selected

```bash
xcodebuild -version
xcode-select -p
```

Healthy output points at full Xcode, for example:

```text
/Applications/Xcode.app/Contents/Developer
```

If it points at Command Line Tools, either set it globally:

```bash
sudo xcode-select -s /Applications/Xcode.app/Contents/Developer
```

or use a per-command override:

```bash
export DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer
```

## 2. Force UTF-8 before CocoaPods

CocoaPods can fail in odd ways when locale is unset/non-UTF-8:

```bash
export LANG=en_US.UTF-8
export LC_ALL=en_US.UTF-8
pod install
```

## 3. Check Expo/RN/Xcode compatibility

Find versions:

```bash
node -p "require('./package.json').dependencies.expo"
node -p "require('./package.json').dependencies['react-native']"
```

If a project is on an older Expo SDK/RN release and Xcode just moved forward, prefer upgrading Expo/RN before patching generated native files.

## 4. Watch for `fmt` / `consteval` failures

Some Xcode 26-era RN builds fail inside the generated `fmt` pod headers. The safe order is:

1. Upgrade RN/Expo/fmt where possible.
2. Clear and reinstall Pods.
3. If blocked and only for local testing, patch generated Pods with a clear note that this is temporary.

Do **not** ship or commit generated Pod hacks as a real product fix without review.

## 5. Validate PNG assets

Expo prebuild/Xcode asset catalogs can fail on invalid placeholder PNGs. On macOS:

```bash
find . -name '*.png' -not -path './node_modules/*' -print0 \
  | xargs -0 -I{} sh -c 'sips -g pixelWidth -g pixelHeight "$1" >/dev/null || echo "BAD $1"' sh {}
```

Regenerate or replace invalid placeholder files.

## 6. Keep local auth bypasses local

Flags like `LOCAL_SIMULATOR_BYPASS_AUTH=1` are useful for simulator demos, but they must not ship. Keep them in local `.env` files and review before commit/deploy.

## Known-good commands from Charlie's Mac mini

```bash
export DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer
export LANG=en_US.UTF-8
export LC_ALL=en_US.UTF-8
pnpm install
pnpm --filter @finance/mobile ios
```

## What `rn-ios-doctor` does not do

- It does not run destructive cleanup.
- It does not patch Pods automatically.
- It does not submit issues or publish anything.
- It does not handle secrets or production credentials.
