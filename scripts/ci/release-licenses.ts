import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { installedNotice } from '../bundled-notices';

const report: Record<string, {name: string; paths: string[]}[]> = JSON.parse(
  execFileSync('pnpm', ['licenses', 'list', '--prod', '--json'], {encoding: 'utf8'}),
);
// These are the SPDX identifiers in the reviewed production tree. A new kind
// requires a redistribution review before adding it here.
const reviewed = new Set(['MIT', 'Apache-2.0', 'ISC', '0BSD']);
assert(Object.keys(report).length, 'Empty production license inventory');
for (const [license, packages] of Object.entries(report)) {
  for (const {name, paths} of packages) {
    assert(reviewed.has(license), 'Review production license: ' + name + ' ' + license);
    for (const path of paths) {
      const pkg = JSON.parse(readFileSync(join(path, 'package.json'), 'utf8'));
      assert.equal(pkg.license, license, 'Missing or inconsistent SPDX identifier: ' + name);
      // React's exact server-only marker declares MIT but ships no text.
      if (name === 'server-only' && pkg.version === '0.0.1') {
        assert.match(readFileSync('licenses/React-MIT.txt', 'utf8'), /Permission is hereby granted/);
      } else {
        assert(installedNotice(path).notices.every(n => n.text.trim()), 'Empty notice: ' + name);
      }
    }
  }
}
console.log('Verified production dependency license identifiers and notices.');
