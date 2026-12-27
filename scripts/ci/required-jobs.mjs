import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const requiredNames = ['package-and-site', 'showcase', ...['chromium', 'firefox', 'webkit'].flatMap(browser =>
  ['other', 'pairs-1', 'pairs-2', 'pairs-3'].map(suite => `storybook-and-browser (${browser}, ${suite})`))];

export function requireSuccess(jobs) {
  for (const name of requiredNames) {
    const matches = jobs.filter(j => j.name === name);
    assert.equal(matches.length, 1, 'Expected exactly one current-run result for ' + name);
    assert(matches[0].status === 'completed' && matches[0].conclusion === 'success', name + ': ' + matches[0].conclusion);
  }
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  requireSuccess(JSON.parse(readFileSync(0, 'utf8')).jobs);
  console.log('All 14 required jobs succeeded in this run.');
}
