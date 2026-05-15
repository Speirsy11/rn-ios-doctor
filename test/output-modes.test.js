import assert from 'node:assert/strict';
import test from 'node:test';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const cli = resolve(repoRoot, 'bin/rn-ios-doctor.js');
const fixture = resolve(repoRoot, 'test-fixtures/minimal-rn');

function run(args) {
  return spawnSync(process.execPath, [cli, ...args, fixture], {
    cwd: repoRoot,
    encoding: 'utf8',
  });
}

function tmpFile(name) {
  return join(mkdtempSync(join(tmpdir(), 'rn-ios-doctor-test-')), name);
}

test('json output is parseable and redacts project paths', () => {
  const res = run(['--json']);
  assert.equal(res.stderr, '');
  const payload = JSON.parse(res.stdout);
  assert.equal(payload.tool, 'rn-ios-doctor');
  assert.equal(payload.project, '<project>');
  assert.equal(payload.projectPathRedacted, '<project>');
  assert.equal(typeof payload.exitCode, 'number');
  assert.ok(Array.isArray(payload.results));
  assert.ok(payload.results.length > 0);
  assert.ok(!res.stdout.includes(fixture), 'JSON support bundle should not leak absolute project path');
});

test('markdown output is support-friendly and redacted', () => {
  const res = run(['--markdown']);
  assert.equal(res.stderr, '');
  assert.match(res.stdout, /^# rn-ios-doctor report/);
  assert.match(res.stdout, /- Project: <project>/);
  assert.match(res.stdout, /- Summary: \d+ fail, \d+ warn, \d+ ok, \d+ info/);
  assert.ok(!res.stdout.includes(fixture), 'Markdown support bundle should not leak absolute project path');
});


test('support-bundle alias emits redacted markdown', () => {
  const res = run(['--support-bundle']);
  assert.equal(res.stderr, '');
  assert.match(res.stdout, /^# rn-ios-doctor report/);
  assert.match(res.stdout, /- Project: <project>/);
  assert.ok(!res.stdout.includes(fixture), 'Support bundle should not leak absolute project path');
});

test('output writes redacted support bundle to a new file', () => {
  const out = tmpFile('report.md');
  const res = run(['--support-bundle', '--output', out]);
  assert.equal(res.stdout, '');
  assert.match(res.stderr, /Wrote rn-ios-doctor report to /);
  assert.ok(existsSync(out));
  const body = readFileSync(out, 'utf8');
  assert.match(body, /^# rn-ios-doctor report/);
  assert.match(body, /- Project: <project>/);
  assert.ok(!body.includes(fixture), 'Written support bundle should not leak absolute project path');
});

test('output refuses to overwrite an existing file', () => {
  const out = tmpFile('existing.md');
  writeFileSync(out, 'keep me', 'utf8');
  const res = run(['--markdown', '--output', out]);
  assert.equal(res.status, 64);
  assert.match(res.stderr, /Refusing to overwrite existing output file/);
  assert.equal(readFileSync(out, 'utf8'), 'keep me');
});

test('output requires a redacted report mode', () => {
  const out = tmpFile('text.txt');
  const res = run(['--output', out]);
  assert.equal(res.status, 64);
  assert.match(res.stderr, /--output is only supported with --json, --markdown, or --support-bundle/);
  assert.equal(existsSync(out), false);
});
