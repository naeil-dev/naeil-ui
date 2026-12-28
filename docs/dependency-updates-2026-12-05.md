# December npm group follow-up

The [original 31-update proposal](https://github.com/naeil-dev/naeil-ui/pull/83) failed its [first verification run](https://github.com/naeil-dev/naeil-ui/actions/runs/46749877930). The table tracks the versions selected in [#118](https://github.com/naeil-dev/naeil-ui/pull/118) against [main at `021c4a5`](https://github.com/naeil-dev/naeil-ui/blob/021c4a58a5d8fe63b5938117d2f9d78e763eb95b/pnpm-lock.yaml). The verification column lists checks for these updates and earlier results where relevant.

| Package | Selected version | Verification and remaining work |
| --- | --- | --- |
| TypeScript | 5.9.3 | `eslint-config-next@16.5.3` and `@typescript-eslint/parser@8.76.0` require TypeScript `>=4.8.4 <6.1.0`. Version 7.0.2 drops the compiler APIs used by the password-boundary import check, package validation and declaration rewriting. Update the parser and migrate those callers together, then run the boundary, type and packed-consumer checks. |
| ESLint | 9.39.3 | `eslint-config-next@16.5.3` accepts ESLint `>=9.0.0`. Its locked plugins support ESLint through major 9 (`eslint-plugin-import@2.32.0` and `eslint-plugin-jsx-a11y@6.10.2` include `^9`, `eslint-plugin-react@7.37.5` includes `^9.7`). Revisit 10 when all three support it. |
| `@supabase/ssr` | 0.12.7 | [#88](https://github.com/naeil-dev/naeil-ui/pull/88) upgraded SSR, which requires `@supabase/supabase-js@^2.114.0`. [CI passed](https://github.com/naeil-dev/naeil-ui/actions/runs/47760187609), including all 9 `site-session.test.ts` cases covering cookie scope, logout cleanup and session expiry. The manual PKCE sign-in, callback and logout check remains open for both a new flow and one started before the upgrade. |
| `@supabase/supabase-js` | 2.120.1 | [#109](https://github.com/naeil-dev/naeil-ui/pull/109) selected 2.120.0 on main. #118 updates the SDK to 2.120.1. [#88](https://github.com/naeil-dev/naeil-ui/pull/88) updated the lockfile within `^2.98.0` and encoded the fixture’s PKCE verifier cookie. [All 3 `callback-session.test.ts` cases passed](https://github.com/naeil-dev/naeil-ui/actions/runs/47760187609/job/146432621828) with the real SDK and mocked network. Missing or rejected codes preserve the session. A successful exchange writes a fresh session and expires stale chunks. |
| `@types/node` | 22.20.8 | #109 selected this version on main. The types match the major version of Node 22.23.2 in `.node-version`. Vitest 5.1.2 accepts Node types for 22.x or 24 and later. Revisit types 26 when the runtime moves to Node 26. |
| `@playwright/test` and CI images | 1.66.1 | #118 moves from 1.66.0 to `mcr.microsoft.com/playwright:v1.66.1-noble` in all three jobs. [Verify](../.github/workflows/verify.yml) pins the image index by digest and checks Chromium, Firefox and WebKit. The eight Firefox cases that lost the page on 1.65.1 [passed on 1.66.0](https://github.com/naeil-dev/naeil-ui/actions/runs/48935918165). The Chromium reference step uses `scripts/ci/install-image-python.sh` for checksum-pinned Noble packages, introduced when 1.66.0 dropped Python. |
| `lucide-react` | 1.94.0 | From 1.91.0. Check icons in Storybook and the paired navigation renders. |
| `radix-ui` | 1.8.1 | Held after 1.9.1 failed the signed-in and signed-out mobile comparisons. See [the comparison results](../STATUS.md#current-state). |
| `next`, `@next/mdx`, `eslint-config-next` | 16.5.3 | From 16.5.1. Check lint, the website build and packed Next consumers with both bundlers. |
| `next-intl` | 4.17.4 | From 4.17.2. Check the built-site locale journeys. |
| `@types/react` | 19.3.4 | From 19.3.3. Check types and packed consumer declarations. |
| `style-dictionary` | 5.8.1 | From 5.8.0. Regenerate tokens and compare the generated CSS with source control. |
| `tw-animate-css` | 1.5.0 | From 1.4.0. Check packed styles and browser comparisons for menus and dialogs. |
| `vite` | 8.4.4 | From 8.4.2. Check the Storybook build and packed Vite theme paint. |
