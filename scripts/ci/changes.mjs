import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { reviewDependencies } from './dependency-review.mjs';

const staged = process.argv.includes('--staged');
assert.equal(process.versions.node, readFileSync('.node-version', 'utf8').trim(), 'Use the CI Node version');
const base = process.env.CI_BASE_SHA || 'HEAD';
const head = process.env.CI_HEAD_SHA || 'HEAD';
const git = args => execFileSync('git', args, {encoding: 'utf8', maxBuffer: 32 << 20});
const run = (command, args) => execFileSync(command, args, {stdio: 'inherit'});
const diff = staged ? ['--cached'] : [base];
const paths = filter => git(['diff', ...diff, '--no-renames', '--name-only', '-z', '--diff-filter=' + filter]).split('\0').filter(Boolean);

run('git', ['diff', ...diff, '--check']);
if (staged) {
  run('scripts/ci/tool', ['gitleaks', 'git', '--pre-commit', '--staged', '--redact', '--no-banner', '.']);
} else if (process.env.CI_BASE_SHA) {
  // Use the actual PR head, including intermediate commits and merge resolutions.
  run('scripts/ci/tool', ['gitleaks', 'git', '--redact', '--no-banner', '--log-opts=--diff-merges=first-parent ' + base + '..' + head, '.']);
} else {
  run('scripts/ci/tool', ['gitleaks', 'git', '--redact', '--no-banner', '--log-opts=--diff-merges=first-parent -1 HEAD', '.']);
}
const changed = paths('ACDMRT');
const present = paths('ACMRT');
for (const path of present.filter(p => /\.(?:ya?ml|json)$/.test(p))) {
  const content = staged ? git(['show', ':' + path]) : readFileSync(path, 'utf8');
  if (/\.ya?ml$/.test(path)) parse(content);
  else if (/(^|\/)tsconfig[^/]*\.json$/.test(path)) {
    const ts = (await import('typescript')).default;
    assert(!ts.parseConfigFileTextToJson(path, content).error, 'Invalid ' + path);
  } else JSON.parse(content);
}
if (staged) {
  const sources = present.filter(p => /\.[cm]?[jt]sx?$/.test(p));
  if (sources.length) {
    const {ESLint} = await import('eslint');
    const lint = new ESLint();
    const results = [];
    for (const filePath of sources) {
      results.push(...await lint.lintText(git(['show', ':' + filePath]), {filePath}));
    }
    console.log((await lint.loadFormatter('stylish')).format(results));
    assert(results.every(r => r.errorCount === 0), 'Staged ESLint errors');
  }
} else {
  if (changed.some(p => p.startsWith('.github/workflows/'))) run('scripts/ci/tool', ['actionlint']);
  if (changed.some(p => /(^|\/)(package\.json|pnpm-lock\.yaml|pnpm-workspace\.yaml)$/.test(p))) {
    await reviewDependencies(base, changed);
  }
}
