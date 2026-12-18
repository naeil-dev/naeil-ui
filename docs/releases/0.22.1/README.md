# 0.22.1 release candidate — next-intl peer range

**Unpublished candidate.** Frozen source: `c30ba91768e2f5c71d3da80668b11f1d81cae660`. This archive-only commit adds the tgz, inventory and release declaration without replacing that source. Preserve both commits without squashing. Publication, tag/Release, hosted Docs and service adoption are recorded separately in STATUS.md.

`naeil-ui-0.22.1.tgz`: SHA-256 `98b5cc96de1921555da20de6b2cedafe7a1f2b26fdec2842ede7048c665821ce`; **8814670 compressed bytes**, **10136386 unpacked bytes**, **421 regular files**. SHA-1 `bc998b3c3ca8802b7f3749f5751035b473d6212b`; SRI `sha512-Bf9GYr0Y7KUCnQbxxB6nG4zQwHX74VItOznobzCEm1XF5/2tyOV55N+fXSTwgV1RMVrQW/IQr0pRgXDW9cRjKA==`. `archive.json` records every regular member's SHA-256. Intended source tag: `v0.22.1`; intended stable dist-tag: `latest`. The `published: false` field is this preparation snapshot; this declaration executes no publication.

## Scope and consumer change

Widen the optional `next-intl` peer from exactly `4.16.2` to `^4.16.2`. With 0.22.0, a Next service that already pins a later 4.x (Co-STORM-Lab on 4.16.3) gets an npm `ERESOLVE` peer conflict, which blocks its automatic patch update. The peer stays optional, so the host application still installs the one next-intl copy that the package and the app share. See [migration](../../design/v2-migration.md#0221-consumer-migration).

Against the 0.22.0 archive inventory: same 421 files apart from three renamed shared chunks; CSS, fonts and type declarations other than `ui-release.d.ts` are byte-identical. JavaScript differs only in the embedded version string (`uiRelease`) and the chunk names that follow from it. `package.json` changes only `version` and the `next-intl` peer; `CHANGELOG.md` and four packaged guides change.

## Verification boundary

Built in an isolated export of the committed source with `pnpm install --frozen-lockfile`, `pnpm build:pkg` and `npm pack --ignore-scripts --json`; a second pack from the working checkout produced the same SHA-256, and the npm pack integrity and shasum match this inventory. `NAEIL_UI_EXPECTED_ARCHIVE_SHA256=… pnpm check:package` passed locally (boundary plus clean React and Next consumers, webpack and turbopack). A separate clean copy of the Next fixture installed this tgz with npm 10.9.8 and no `--legacy-peer-deps`/`--force`: with `next-intl` 4.16.3 and with 4.16.2 the install reported no peer conflict, `npm ls` showed a single deduped next-intl copy, `next build` succeeded and `next start` served `/rsc` (`/naeil-locale`, `/client`, `/messages`, `/chrome`) and `/shell` with HTTP 200 and the expected shell markers. The same setup with the 0.22.0 archive and 4.16.3 fails with `ERESOLVE` on `peerOptional next-intl@"4.16.2"`. Final-head CI results are retained in the release PR. No native/manual certification or service deployment is claimed.
