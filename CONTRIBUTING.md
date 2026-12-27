# Contributing

The repository is maintained by the naeil-dev organization at https://github.com/naeil-dev/naeil-ui. Use GitHub issues for reproducible bugs and scoped proposals, and pull requests for changes. For security concerns follow [SECURITY.md](SECURITY.md). No support response time is guaranteed.

Read [AGENTS.md](AGENTS.md), [DESIGN.md](DESIGN.md), the [shared UI specification](docs/superpowers/specs/2026-09-29-shared-ui-v2-design.md), and the [consumer guide](docs/design/v2-migration.md). Preserve public imports and consumer overrides. Discuss API removals or a new visual direction before implementing them.

Use Node.js 22+ and pnpm. Run `pnpm install --frozen-lockfile`. Shared UI work can be developed with `pnpm storybook` without API keys. [Site auth setup](docs/site-development.md) and [agent tooling](docs/design/frontend-tooling.md) are separate paths.

For CI parity, use the Node version in `.node-version` and pnpm from `package.json`. Run `make install-hooks` once per checkout after the frozen install. The hook checks staged whitespace, JSON/YAML, ESLint and secrets. It downloads checksum-pinned gitleaks on first use. The project uses Git whitespace checks and its existing ESLint rules for formatting.

Run `CI_BASE_SHA=$(git merge-base origin/main HEAD) make ci-fast` for the committed change range. This checks dependencies on manifest/lock changes and runs pinned actionlint on workflow changes. The npm advisory comparison covers exact direct and transitive versions using one advisory response for both revisions. Unknown severity, unreadable inventories and new High/Critical exposures fail. Any exception requires the advisory, reason, affected package/version, owner, expiry and Jay's approval. Existing advisories remain visible in the job log.

`make ci-full` also builds the site and Storybook, installs the packed consumers, tests the compiled invitation boundary and runs browser journeys. Install the Playwright browsers first. GitHub runs these checks in the pinned Playwright image and retains its 13 parallel checks with 40-minute limits. The public repository owns its aggregate in `.github/workflows/verify.yml`. Merge requires all checks and that workflow's `ci / ci-required` result on the current PR head. The merge operator pins the verified SHA with `--match-head-commit`. See the [test adequacy review](docs/testing-review.md).

Keep numeric foundations in `src/tokens/*.json`, regenerate using `pnpm build:tokens`, and place shared behavior styles in `src/styles/`. Product art and site-only styles stay outside shared foundations.

For package behavior changes, run `pnpm test`, `pnpm lint`, `pnpm check:contrast`, `pnpm build:pkg`, `pnpm check:package`, `pnpm build:storybook`, and `pnpm test:browser`. Install the configured engines with `pnpm exec playwright install chromium firefox webkit` when needed. Local Firefox currently fails at launch with `Could not find profile folder`; run available Chromium/WebKit locally and retain the Firefox CI path without claiming a local pass. Inspect the actual affected Storybook compositions in light/dark themes and relevant languages/viewports. Record manual, unverified, and inherited findings separately. Scope checks to the change for documentation-only fixes.

The packed-consumer installs (`check:package`, `ci-paint`, `consumer-font-notices.test.mjs`, `measure-ui-bundles.ts`) have no lockfile, so they pass npm `--before` and accept only third-party releases at least seven days old. If a fixture needs a younger release for an urgent security fix, npm stops with `ETARGET` and names the package. Exempt only that release: use its registry tarball URL in `examples/react/package.json` and `scripts/fixtures/next/package.json`, link the advisory in the PR, and remove it once the release is seven days old. Every other package still waits, including the exempted release's own dependencies, which need their own entry if they are also young. Do not drop `--before` or retry without it.

```jsonc
// Direct dependency of the fixture: replace its range.
"dependencies": { "PKG": "https://registry.npmjs.org/PKG/-/PKG-1.2.3.tgz" }
// Dependency of another package (for a scoped one: .../@scope/name/-/name-1.2.3.tgz).
"overrides": { "PKG": "https://registry.npmjs.org/PKG/-/PKG-1.2.3.tgz" }
```

For workflow helper edits run the relevant tests in `skills/frontend-reference-workflow/tests/`; see [tooling setup](docs/design/frontend-tooling.md). Attribute adopted code and preserve required license notices. Do not include credentials, personal absolute paths, private session identifiers, or inaccessible local evidence links in public documentation.

Chrome fixture tests and the standalone navigation sample share `NAEIL_UI_FIXTURE_PORT`; its default is defined in [`scripts/chrome-fixture-config.ts`](scripts/chrome-fixture-config.ts). For concurrent runs, choose a different port for each run. See the [fixture test commands](docs/package-release.md#checks) for fixture-only runs and output isolation.

A pull request should explain the trigger and resulting behavior, consumer compatibility, validation scope, and remaining limits. Keep generated files synchronized. Publishing an npm package and deploying the website are separate maintainer actions; a successful local build is not either action.

Keep new verification evidence as CI artifacts or GitHub Release attachments, with source SHA, commands, results and limitations recorded in the release/contributing record. Link to that evidence instead of committing screenshots, traces, generated report/viewer copies or logs. Preserve already-committed evidence and frozen archives unchanged; this retention rule applies to new evidence.
