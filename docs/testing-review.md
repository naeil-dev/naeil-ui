# Test adequacy review

Reviewed 2026-11-30 on `79d3d1b`. Six production behaviors were sampled in an isolated copy of that revision using the frozen pnpm dependencies. The tests and their assertions stayed unchanged. Each row ran three times with `pnpm exec vitest run <test-file> -t '<filter>'`. Counts are for the selected cases. The middle run changed only the implementation named in that row. No fault was committed.

| User or consumer action | Test file and name filter | Temporary production fault and observed failure | Normal → fault → restored |
|---|---|---|---|
| Skip repeated navigation to the main region | `src/lib/design/__tests__/naeil-shell.test.tsx` · `renders ordered canonical regions` | In `naeil-shell-core.tsx`, changed the skip destination from `#main` to a missing ID. The SSR link failed the expected destination on five service shells. | 5 pass → 5 fail → 5 pass |
| Use the action in a page header | `src/lib/design/__tests__/page-header.test.ts` · `renders the shared title` | In `typography.tsx`, removed the action children. The rendered header lost its action button. | 1 pass → 1 fail → 1 pass |
| Open the page with storage denied and get the dark first paint | `src/lib/theme/preference.test.ts` · `within the first bootstrap` | In `preference.ts` (theme), changed the storage-error fallback to light. The bootstrap applied the wrong class. | 7 pass → 1 fail, 6 pass → 7 pass |
| Switch languages and commit only the current navigation intent | `src/naeil-locale/preference.test.ts` · `does not commit merely` | In `intent.ts`, removed the arrival token comparison. A stale completion returned a committed Korean intent. | 1 pass → 1 fail → 1 pass |
| Retry login and return to the original localized page | `src/lib/auth/__tests__/return-location.test.ts` · `preserves the localized route` | In `return-location.ts`, wrote `/` into the retry URL. The original Japanese blog path, query and fragment were lost. | 1 pass → 1 fail → 1 pass |
| Install the intended UI release in an example app | `src/lib/design/__tests__/consumer-version.test.ts` · `rejects a stale or ambiguous` | In `consumer-version.ts`, accepted every nonempty version. Four obsolete or ambiguous references passed the implementation guard. | 5 pass → 4 fail, 1 pass → 5 pass |

## Recent regressions and follow-up

Reviewed the default-branch fix history since 2026-08-30, the repository issue list and the locale journey incident. These are representative incidents with identifiable regressions.

| Incident | Integration or browser coverage |
|---|---|
| A narrow footer split its link groups across rows (`502bfcf`) | `e2e/naeil-footer.spec.ts` checks the narrow full footer. Paired frame tests retain the historical comparison. |
| Page measurement lost equal-bottom grid edges and measured text inside summary controls (`8398198`, `f9618fb`) | `e2e/naeil-conformance-r4.spec.ts` runs the installed CLI on both grid orders and on the flex summary fixture. |
| Dark first paint with unavailable storage (`e103ad1`, `c5e22af`) | The bootstrap row above and the packed Next/Vite paint test (`pnpm test:theme-paint`) cover separate boundaries. |
| Sender-on locale journey raced the unrelated cookie assertion on main | [First failing main run](https://github.com/naeil-dev/naeil-ui/actions/runs/44656971670), [fix PR #80](https://github.com/naeil-dev/naeil-ui/pull/80), [successful fix run](https://github.com/naeil-dev/naeil-ui/actions/runs/46132293325). These are different commits. The design-system maintainer tracks the fix before merging a PR that reproduces the failure. |

`e2e/naeil-shell.spec.ts` also verifies focus transfer, theme persistence and the account control. `e2e/component-usage.spec.ts` exercises keyboard and axe checks. `e2e/chrome-pairs.spec.ts` compares geometry, styling and navigation under fixed browser, font, theme, locale and viewport combinations. The PR author supplies paired captures and changed-state evidence for components outside the frozen frame comparisons. Reviewers assess intended differences and sample keyboard and assistive-technology behavior. The package job installs the actual tarball in Next and Vite.

**Follow-up.** The design-system maintainer reviews existing dependency findings by 2026-12-07, triages a production-critical alert the day it arrives, and records the fix or follow-up date. Independent Review should replay one row and record the date and verdict here at adoption. Repeat all rows by 2027-02-28 and after a major feature addition. For a flaky run, preserve the first log and the single diagnostic rerun at the same SHA, and hold the merge until the owner explains the cause.
