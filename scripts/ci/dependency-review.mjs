import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { parse } from 'yaml';
import semver from 'semver';

export function inventory(lock) {
  const data = parse(lock);
  assert.equal(data.lockfileVersion, '9.0', 'Unsupported pnpm lockfile');
  const packages = new Map();
  for (const key of Object.keys(data.packages)) {
    const split = key.lastIndexOf('@');
    const name = key.slice(0, split);
    const version = key.slice(split + 1);
    assert(split > 0 && semver.valid(version), 'Unsupported locked package: ' + key);
    if (!packages.has(name)) packages.set(name, new Set());
    packages.get(name).add(version);
  }
  assert(packages.size, 'Empty dependency inventory');
  return packages;
}

// npm returns advisories for the union of BOTH locked trees in one response.
// Evaluate each exact package/version against that same advisory snapshot.
export function compare(before, after, advisories) {
  assert(advisories && typeof advisories === 'object' && !Array.isArray(advisories), 'Missing audit response');
  const result = new Map();
  for (const [name, entries] of Object.entries(advisories)) {
    assert(before.has(name) || after.has(name), 'Unexpected advisory package: ' + name);
    assert(Array.isArray(entries) && entries.length, 'Missing advisory entries');
    for (const {severity, url, vulnerable_versions: range} of entries) {
      const id = /^https:\/\/github\.com\/advisories\/(GHSA-[\w-]+)$/.exec(url)?.[1];
      assert(id && typeof range === 'string' && range && semver.validRange(range), 'Incomplete advisory for ' + name);
      assert(['info','low','moderate','high','critical'].includes(severity), 'Triage unknown severity for ' + id);
      for (const version of after.get(name) || []) {
        if (!semver.satisfies(version, range, {includePrerelease: true})) continue;
        const key = [name, version, id].join(' ');
        result.set(key, {key, severity, introduced: !before.get(name)?.has(version)});
      }
    }
  }
  return [...result.values()];
}

async function review(path, before, after) {
  const union = new Map([...before, ...after]);
  const payload = Object.fromEntries([...union.keys()].map(name =>
    [name, [...new Set([...(before.get(name) || []), ...(after.get(name) || [])])]]));
  const response = await fetch('https://registry.npmjs.org/-/npm/v1/security/advisories/bulk', {
    method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(payload),
    signal: AbortSignal.timeout(60_000),
  });
  assert(response.ok, 'npm advisory query failed: ' + response.status);
  const findings = compare(before, after, await response.json());
  console.log(path + ': ' + before.size + ' base and ' + after.size + ' head package names');
  for (const {key, severity, introduced} of findings) console.log(introduced ? 'new' : 'existing', severity, key);
  assert(!findings.some(f => f.introduced && ['high','critical'].includes(f.severity)), 'New High/Critical dependency exposure');
}

// Standalone consumer examples have manifests but no committed lock. Resolve
// their old and new manifests in clean directories without running scripts.
// A release PR pins the unpublished @naeil/ui version; its own dependencies are
// reviewed through the root lockfile, so only third-party entries are resolved.
export function withoutOwnPackage(manifest) {
  const data = JSON.parse(manifest);
  for (const field of ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies']) delete data[field]?.['@naeil/ui'];
  return JSON.stringify(data);
}
function fixtureLock(manifest) {
  const dir = mkdtempSync(join(tmpdir(), 'ui-fixture-lock-'));
  try {
    writeFileSync(join(dir, 'package.json'), withoutOwnPackage(manifest));
    execFileSync('pnpm', ['install', '--lockfile-only', '--ignore-scripts', '--ignore-workspace'], {cwd: dir});
    return inventory(readFileSync(join(dir, 'pnpm-lock.yaml'), 'utf8'));
  } finally { rmSync(dir, {recursive: true, force: true}); }
}

export async function reviewDependencies(base, paths) {
  const readBase = path => execFileSync('git', ['show', base + ':' + path], {encoding: 'utf8', maxBuffer: 16 << 20});
  await review('pnpm-lock.yaml', inventory(readBase('pnpm-lock.yaml')), inventory(readFileSync('pnpm-lock.yaml','utf8')));
  const manifests = paths.filter(p => p.endsWith('/package.json'));
  for (const path of manifests) {
    const exists = relative => execFileSync('git', ['ls-tree', '-z', base, '--', relative]).length > 0;
    const before = exists(path) ? fixtureLock(readBase(path)) : new Map();
    const after = existsSync(path) ? fixtureLock(readFileSync(path, 'utf8')) : new Map();
    await review(dirname(path), before, after);
  }
}
