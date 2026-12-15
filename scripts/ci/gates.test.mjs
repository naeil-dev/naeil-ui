import assert from 'node:assert/strict';
import test from 'node:test';
import { compare, inventory, withoutOwnPackage } from './dependency-review.mjs';
import { requireSuccess, requiredNames } from './required-jobs.mjs';

test('requires every named result and rejects omissions, duplicates and non-success conclusions', () => {
  const jobs = requiredNames.map(name => ({name, status: 'completed', conclusion: 'success'}));
  assert.equal(jobs.length, 13);
  requireSuccess(jobs);
  for (const job of jobs) {
    assert.throws(() => requireSuccess(jobs.filter(j => j !== job)));
    assert.throws(() => requireSuccess([...jobs, job]));
    for (const conclusion of ['cancelled', 'skipped', 'failure', 'neutral', null]) {
      assert.throws(() => requireSuccess(jobs.map(j => j === job ? {...j, conclusion} : j)));
    }
  }
});
test('one advisory snapshot distinguishes existing, newly vulnerable, patched and removed versions', () => {
  const base = new Map([['sample', new Set(['1.0.0', '1.0.1'])]]);
  const head = new Map([['sample', new Set(['1.0.1', '1.0.2', '2.0.0'])]]);
  const finding = {severity: 'high', url: 'https://github.com/advisories/GHSA-test', vulnerable_versions: '<2'};
  const results = compare(base, head, {sample: [finding, finding]});
  assert.deepEqual(results.map(f => [f.key, f.introduced]), [
    ['sample 1.0.1 GHSA-test', false], ['sample 1.0.2 GHSA-test', true],
  ]);
  assert.throws(() => compare(base, head, {sample: [{...finding, severity: 'unknown'}]}));
  assert.throws(() => compare(base, head, null));
  assert.throws(() => inventory('lockfileVersion: "9.0"\npackages: {}'));
});
test('fixture review resolves third-party dependencies without the unpublished own package', () => {
  const manifest = JSON.stringify({dependencies: {'@naeil/ui': '0.21.0', react: '^19'}, devDependencies: {vite: '^8'}});
  assert.deepEqual(JSON.parse(withoutOwnPackage(manifest)), {dependencies: {react: '^19'}, devDependencies: {vite: '^8'}});
});
