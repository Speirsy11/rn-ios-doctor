#!/usr/bin/env node
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const cwdArg = process.argv[2] || process.cwd();
const projectRoot = path.resolve(cwdArg.replace(/^~/, os.homedir()));

const results = [];
const add = (severity, title, detail = '', fix = '') => results.push({ severity, title, detail, fix });
const run = (cmd, args = [], opts = {}) => {
  try {
    return execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], ...opts }).trim();
  } catch (err) {
    const out = `${err.stdout || ''}${err.stderr || ''}`.trim();
    return opts.allowFail ? out : null;
  }
};
const readJson = (file) => {
  try { return JSON.parse(readFileSync(file, 'utf8')); } catch { return null; }
};
const commandExists = (cmd) => spawnSync('/usr/bin/env', ['which', cmd], { encoding: 'utf8' }).status === 0;

function findFiles(dir, predicate, limit = 5000) {
  const found = [];
  const ignored = new Set(['node_modules', '.git', '.expo', 'build', 'DerivedData', '.turbo']);
  function walk(current) {
    if (found.length >= limit) return;
    let entries;
    try { entries = readdirSync(current, { withFileTypes: true }); } catch { return; }
    for (const entry of entries) {
      if (found.length >= limit) return;
      if (ignored.has(entry.name)) continue;
      const p = path.join(current, entry.name);
      if (entry.isDirectory()) walk(p);
      else if (predicate(p, entry.name)) found.push(p);
    }
  }
  walk(dir);
  return found;
}

function parseMajorMinor(versionText) {
  const match = versionText?.match(/(\d+)(?:\.(\d+))?/);
  if (!match) return null;
  return { major: Number(match[1]), minor: Number(match[2] || 0) };
}

function checkProject() {
  if (!existsSync(projectRoot)) {
    add('FAIL', 'Project path does not exist', projectRoot, 'Pass a valid React Native / Expo project path.');
    return;
  }
  const pkgPath = path.join(projectRoot, 'package.json');
  const pkg = readJson(pkgPath);
  if (!pkg) {
    add('FAIL', 'No package.json found at project root', pkgPath, 'Run from the app package, e.g. apps/mobile for monorepos.');
    return;
  }

  const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
  const expo = deps.expo;
  const rn = deps['react-native'];
  if (expo || rn) add('OK', 'React Native / Expo dependency detected', `expo=${expo || 'not found'}, react-native=${rn || 'not found'}`);
  else add('WARN', 'No Expo or React Native dependency at this package root', 'This may be a monorepo root rather than the mobile app package.', 'Try the app package path, e.g. apps/mobile.');

  const iosDir = path.join(projectRoot, 'ios');
  if (existsSync(iosDir)) add('OK', 'iOS native project exists', iosDir);
  else add('WARN', 'No ios/ directory found', 'Expo managed projects generate this during prebuild/run:ios.', 'For native builds, run `npx expo prebuild --platform ios` or `npx expo run:ios` when appropriate.');

  const podfile = path.join(iosDir, 'Podfile');
  if (existsSync(podfile)) add('OK', 'Podfile found', podfile);
  else if (existsSync(iosDir)) add('WARN', 'ios/ exists but Podfile missing', podfile);

  const envFiles = ['.env', '.env.local', '.env.development'].map(f => path.join(projectRoot, f)).filter(existsSync);
  for (const envFile of envFiles) {
    const body = readFileSync(envFile, 'utf8');
    if (body.includes('LOCAL_SIMULATOR_BYPASS_AUTH=1') || body.includes('BYPASS_AUTH=1')) {
      add('WARN', 'Local auth bypass env flag detected', envFile, 'Keep this local-only. Do not ship or commit production bypass flags.');
    }
  }

  const fmtBase = path.join(iosDir, 'Pods', 'fmt', 'include', 'fmt', 'base.h');
  if (existsSync(fmtBase)) {
    const body = readFileSync(fmtBase, 'utf8');
    const mentionsConsteval = body.includes('consteval') || body.includes('FMT_USE_CONSTEVAL');
    if (mentionsConsteval) {
      add('WARN', 'fmt pod contains consteval path', fmtBase, 'Under some Xcode 26 / RN combinations this can fail. Prefer upgrading RN/Expo/fmt; if blocked, patch generated Pods only as a local temporary workaround and never treat it as a production fix.');
    } else add('OK', 'fmt pod present without obvious consteval tokens', fmtBase);
  }

  if (commandExists('sips')) {
    const pngs = findFiles(projectRoot, (p, name) => name.toLowerCase().endsWith('.png'), 1000);
    let bad = [];
    for (const png of pngs) {
      const res = spawnSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', png], { encoding: 'utf8' });
      if (res.status !== 0) bad.push(png);
      if (bad.length >= 10) break;
    }
    if (bad.length) add('FAIL', 'Invalid/corrupt PNG assets detected', bad.join('\n'), 'Regenerate or replace invalid PNGs before Expo prebuild / Xcode asset catalog processing.');
    else add('OK', 'PNG assets pass macOS sips verification', `${pngs.length} PNG file(s) checked.`);
  } else add('INFO', 'sips not available; skipped PNG validation');
}

function checkToolchain() {
  const xcodebuildVersion = run('xcodebuild', ['-version'], { allowFail: true });
  if (!xcodebuildVersion) add('FAIL', 'xcodebuild unavailable', '', 'Install full Xcode, open it once, and accept/install components.');
  else {
    const parsed = parseMajorMinor(xcodebuildVersion);
    add('OK', 'xcodebuild available', xcodebuildVersion);
    if (parsed?.major >= 26) add('INFO', 'Xcode 26+ detected', 'Expect more RN/CocoaPods compatibility churn; prefer latest Expo/RN patches where possible.');
  }

  const selected = run('xcode-select', ['-p'], { allowFail: true });
  if (selected) {
    if (selected.includes('CommandLineTools')) add('WARN', 'xcode-select points at Command Line Tools', selected, 'Use `sudo xcode-select -s /Applications/Xcode.app/Contents/Developer` or set `DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer` per command.');
    else add('OK', 'xcode-select points at full developer directory', selected);
  } else add('WARN', 'Could not read xcode-select path');

  if (process.env.DEVELOPER_DIR) add('INFO', 'DEVELOPER_DIR override is set', process.env.DEVELOPER_DIR);

  const lang = process.env.LANG || '';
  const lcAll = process.env.LC_ALL || '';
  if (`${lang} ${lcAll}`.toUpperCase().includes('UTF-8')) add('OK', 'UTF-8 locale present', `LANG=${lang || '(unset)'} LC_ALL=${lcAll || '(unset)'}`);
  else add('WARN', 'UTF-8 locale not detected', `LANG=${lang || '(unset)'} LC_ALL=${lcAll || '(unset)'}`, 'CocoaPods can fail on non-UTF-8 locales. Try `export LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8`.');

  const pod = run('pod', ['--version'], { allowFail: true });
  if (pod) add('OK', 'CocoaPods available', pod);
  else add('WARN', 'CocoaPods not found', '', 'Install with Homebrew/RubyGems, e.g. `brew install cocoapods`.');

  const node = run('node', ['--version'], { allowFail: true });
  if (node) add('OK', 'Node available', node);
  else add('FAIL', 'Node not found');
  for (const pm of ['pnpm', 'npm', 'yarn']) {
    const v = run(pm, ['--version'], { allowFail: true });
    if (v) add('INFO', `${pm} available`, v);
  }
}

function printReport() {
  const order = { FAIL: 0, WARN: 1, OK: 2, INFO: 3 };
  const sorted = [...results].sort((a, b) => order[a.severity] - order[b.severity]);
  console.log(`rn-ios-doctor report`);
  console.log(`Project: ${projectRoot}`);
  console.log(`Host: ${os.platform()} ${os.release()} ${os.arch()}`);
  console.log('');
  for (const r of sorted) {
    console.log(`[${r.severity}] ${r.title}`);
    if (r.detail) console.log(indent(r.detail));
    if (r.fix) console.log(indent(`Fix: ${r.fix}`));
    console.log('');
  }
  const counts = results.reduce((acc, r) => (acc[r.severity] = (acc[r.severity] || 0) + 1, acc), {});
  console.log(`Summary: ${counts.FAIL || 0} fail, ${counts.WARN || 0} warn, ${counts.OK || 0} ok, ${counts.INFO || 0} info`);
  process.exitCode = counts.FAIL ? 2 : counts.WARN ? 1 : 0;
}
const indent = (s) => String(s).split('\n').map(line => `  ${line}`).join('\n');

checkToolchain();
checkProject();
printReport();
