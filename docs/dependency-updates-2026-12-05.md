# December npm group follow-up

The [original 31-update proposal](https://github.com/naeil-dev/naeil-ui/pull/83) failed its [first verification run](https://github.com/naeil-dev/naeil-ui/actions/runs/46749877930). Revisit these versions on the next dependency review.

| Package | Selected version | Follow-up before adopting the proposed version |
| --- | --- | --- |
| TypeScript | 5.9.3 | Version 7.0.2 drops the compiler APIs used by the password-boundary import check, package validation and declaration rewriting. Migrate those callers together and run the existing boundary, type and packed-consumer checks. |
| ESLint | 9.39.3 | The React, import and JSX accessibility plugins installed by `eslint-config-next@16.4.6` declare peer support through ESLint 9. Revisit 10 with a compatible Next lint stack. |
| @supabase/ssr | 0.9.0 | Verify PKCE cookies from sign-in through callback and logout, including a flow started before the upgrade. Version 0.12.7 supports per-flow verifier cookies and requires supabase-js ≥2.114 within major 2. |
| @supabase/supabase-js | 2.98.0 | With 2.119.2 and SSR 0.12.7 the existing callback fixture makes zero exchange requests and rejects the successful callback. Exercise old and SDK-generated cookies and verify failed exchanges preserve the existing session and successful exchanges expire stale chunks. |
| @types/node | 22.20.7 | Node 22.23.2 runs verification. Types 22 match that runtime and satisfy Vitest 5's peer range. Revisit types 26 when the runtime moves to Node 26. |
| @playwright/test and the CI images | 1.64.1 | In [the 1.65.1 Firefox run](https://github.com/naeil-dev/naeil-ui/actions/runs/47476867350/job/145538291658), eight existing accessibility and focus cases lost the page. The same cases passed on 1.64.1 using the updated axe integration. Version 1.65.2 ships the same Firefox revision as 1.65.1. Check the existing Select, dialog, header and navigation cases with the next Firefox revision before moving both image digests and the package together. |
