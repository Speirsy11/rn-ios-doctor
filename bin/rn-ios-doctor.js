#!/usr/bin/env node
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';

function parseArgs(argv) {
  const parsed = { format: 'text', pathArg: null, output: null };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--json') parsed.format = 'json';
    else if (arg === '--markdown' || arg === '--md' || arg === '--support-bundle') parsed.format = 'markdown';
    else if (arg === '--output' || arg === '-o') {
      const value = argv[i + 1];
      if (!value || value.startsWith('--')) parsed.error = '--output requires a file path';
      else {
        parsed.output = value;
        i += 1;
      }
    } else if (arg === '--help' || arg === '-h') parsed.help = true;
    else if (!parsed.pathArg) parsed.pathArg = arg;
    else parsed.extra = [...(parsed.extra || []), arg];
  }
  return parsed;
}

const options = parseArgs(process.argv.slice(2));
const cwdArg = options.pathArg || process.cwd();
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

function sortedResults() {
  const order = { FAIL: 0, WARN: 1, OK: 2, INFO: 3 };
  return [...results].sort((a, b) => order[a.severity] - order[b.severity]);
}

function summarize(items = results) {
  return items.reduce((acc, r) => (acc[r.severity] = (acc[r.severity] || 0) + 1, acc), {});
}

function exitCodeFor(counts) {
  return counts.FAIL ? 2 : counts.WARN ? 1 : 0;
}

function redact(value) {
  if (typeof value !== 'string') return value;
  let safe = value;
  if (projectRoot) safe = safe.split(projectRoot).join('<project>');
  const home = os.homedir();
  if (home && home !== '/') safe = safe.split(home).join('~');
  return safe;
}

function safeResult(r) {
  return {
    severity: r.severity,
    title: r.title,
    detail: redact(r.detail),
    fix: redact(r.fix),
  };
}

function reportPayload() {
  const sorted = sortedResults().map(safeResult);
  const counts = summarize(sorted);
  return {
    tool: 'rn-ios-doctor',
    project: '<project>',
    projectPathRedacted: redact(projectRoot),
    host: {
      platform: os.platform(),
      release: os.release(),
      arch: os.arch(),
    },
    summary: {
      fail: counts.FAIL || 0,
      warn: counts.WARN || 0,
      ok: counts.OK || 0,
      info: counts.INFO || 0,
    },
    exitCode: exitCodeFor(counts),
    results: sorted,
  };
}

function printTextReport() {
  const sorted = sortedResults();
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
  const counts = summarize(sorted);
  console.log(`Summary: ${counts.FAIL || 0} fail, ${counts.WARN || 0} warn, ${counts.OK || 0} ok, ${counts.INFO || 0} info`);
  process.exitCode = exitCodeFor(counts);
}

function jsonReport() {
  return JSON.stringify(reportPayload(), null, 2);
}

function markdownReport() {
  const payload = reportPayload();
  const lines = [
    '# rn-ios-doctor report',
    '',
    `- Project: ${payload.project}`,
    `- Host: ${payload.host.platform} ${payload.host.release} ${payload.host.arch}`,
    `- Summary: ${payload.summary.fail} fail, ${payload.summary.warn} warn, ${payload.summary.ok} ok, ${payload.summary.info} info`,
    '',
  ];
  for (const r of payload.results) {
    lines.push(`## [${r.severity}] ${r.title}`);
    if (r.detail) lines.push('', indent(r.detail));
    if (r.fix) lines.push('', indent(`Fix: ${r.fix}`));
    lines.push('');
  }
  return lines.join('\n');
}

function writeOrPrint(content) {
  if (!options.output) {
    console.log(content);
    return;
  }
  const target = path.resolve(options.output.replace(/^~/, os.homedir()));
  try {
    writeFileSync(target, `${content}\n`, { encoding: 'utf8', flag: 'wx' });
    console.error(`Wrote rn-ios-doctor report to ${target}`);
  } catch (err) {
    if (err?.code === 'EEXIST') {
      console.error(`Refusing to overwrite existing output file: ${target}`);
      process.exitCode = 64;
      process.exit();
    }
    throw err;
  }
}

function printJsonReport() {
  const payload = reportPayload();
  writeOrPrint(jsonReport());
  process.exitCode = payload.exitCode;
}

function printMarkdownReport() {
  const payload = reportPayload();
  writeOrPrint(markdownReport());
  process.exitCode = payload.exitCode;
}

function printHelp() {
  console.log(`Usage: rn-ios-doctor [--json|--markdown|--support-bundle] [--output file] [project-path]\n\nOptions:\n  --json            Print a redacted JSON support bundle.\n  --markdown, --md  Print a redacted Markdown support bundle.\n  --support-bundle  Alias for --markdown; best for pasting into support requests.\n  --output, -o      Write JSON/Markdown support output to a new file; refuses to overwrite.\n  -h, --help        Show this help.`);
}

const indent = (s) => String(s).split('\n').map(line => `  ${line}`).join('\n');

if (options.help) {
  printHelp();
} else if (options.error) {
  console.error(options.error);
  process.exitCode = 64;
} else if (options.output && options.format === 'text') {
  console.error('--output is only supported with --json, --markdown, or --support-bundle');
  process.exitCode = 64;
} else {
  checkToolchain();
  checkProject();
  if (options.format === 'json') printJsonReport();
  else if (options.format === 'markdown') printMarkdownReport();
  else printTextReport();
}
