# Status

## Current state

As of 2027-01-02, `/projects/co-storm-lab` tells its story as a debate in Korean, Japanese and English: AI experts debate your question, you can join in, and a report keeps why they disagreed and what to check next. The card on `/projects`, the home row and the Projects menus use the new words. The app pictures come from one Korean debate of the fictional car case, recorded on 2027-01-01 in the real app; the Japanese and English screens show the same recording with its words translated. The films are unchanged. Site changes only; no package API, token, dependency or version change. The live site shows it from the first deployment that includes this change. See the [storm page guide](docs/showcase/README.md#storm-page).

2026-12-29 — On naeil.dev, `storm`, `jev test` and `naeil-ui` share one catalog and a common card on the project list. Home keeps its compact rows and uses the same project names as the menus and metadata. The two film pages show the name, one-line introduction and film in that order. They share the larger name and introduction sizes with `/design`, which alone keeps a picture in its heading. Status and access stay on cards. Wide section content follows the header edges while each part keeps its own layout. See [Project pages on naeil.dev](DESIGN.md#project-pages-on-naeildev). Site changes only. Deployment is separate.

[#122](https://github.com/naeil-dev/naeil-ui/pull/122) removed the wait for the auth provider on public pages and set the site functions to run in `hnd1`.

As of 2026-12-31, `/projects/co-storm-lab` opens with the Opus 5.6 film (49.4 seconds) and offers GPT 6.3 Astra (52.933 seconds) and Fable 5.2 (44.138 seconds) in Korean, Japanese and English. The first film also supplies the poster and length on the `/projects` card. On 2026-12-28 the wording of the GPT 6.3 Astra and Fable 5.2 Korean films on `/projects/jev` was corrected. `jev test` still opens with its original film. The live site picks up the changes on the first deployment that includes them. See the [storm film guide](docs/showcase/README.md#storm-page) for the source files and timing.

[December 28 npm group #118](https://github.com/naeil-dev/naeil-ui/pull/118) keeps 11 of 12 updates. With `radix-ui` 1.9.1, Chromium again serialized the mobile sheet’s `style` and `aria-labelledby` attributes in different orders for the 0.7.2 reference and current navigation. Both Korean light-mode comparisons at 390 px failed (four differences signed in, three signed out). The paired comparison now sorts attributes on cloned elements. Both mobile cases passed locally in Chromium with the locked 1.8.1 and, in a separate checkout, 1.9.1. The public range is unchanged. The Radix upgrade remains a separate dependency update.

On 2026-12-28 all four service repositories pinned `@naeil/ui` 0.22.1 on `main` — [jev](https://github.com/naeil-dev/jev/blob/3fbc5c70b43651ee4f74b09292499a7f6bf9553d/package.json), [abestimate](https://github.com/naeil-dev/abestimate/blob/a82d047aa8307411eb0e978e36c20c1a3d70b092/package.json), [Co-STORM-Lab](https://github.com/naeil-dev/Co-STORM-Lab/blob/954ba0df473050db677b0126e24998d3277c56e0/web/package.json) and [naeil-home](https://github.com/naeil-dev/naeil-home/blob/2ab3a3b94a8dc4083e9437feb456103fda08e580/frontend/package.json). Deployment status was not checked.

As of 2026-12-28, visitors to `/projects/jev` can choose among three films in Korean, Japanese and English from the maker menu beside the transcript. The original film opens first. Projects with one film keep the same player without a menu. No package API, token, dependency or version change. The live site shows it from the first deployment that includes this change. See the [jev test page guide](docs/showcase/README.md#jev-test-page).

As of 2026-12-27, `/projects/jev` is one page in Korean, Japanese and English, with a film, captions and app pictures for each language. Its card stands after `storm` on home, `/projects`, both Projects menus and the sitemap in every language. No package API, token, dependency or version change. The live site shows it from the first deployment that includes this change; its [manifest](https://naeil.dev/.well-known/naeil-ui.json) names the source revision it serves. See the [showcase guide](docs/showcase/README.md) and the [parts guide](docs/showcase/parts.md).

As of 2026-12-27, `/projects/co-storm-lab` has no side notes in Korean, Japanese and English: the lines beside the film, under the worries, under the drawing of the debate and under the expert roles are gone, and the company's answer is only the sentence itself. “가상 사례” stays under the film, the app screen and the report, and “법률 자문이 아니에요” under the report. The conditions are recorded in the [showcase guide](docs/showcase/README.md#storm-page). No package API, token, dependency or version change.

As of 2026-12-27 ([#112](https://github.com/naeil-dev/naeil-ui/pull/112)), the site adopted the then-current name `.naeil storm` (previously Co-STORM-Lab) in the home Projects section, both menus, `/projects`, the project page and its metadata, in Korean, Japanese and English; running sentences say `storm`. The Korean page has reworded sentences, and the `/projects` card and the menus have new description lines in all three languages. The page uses only the design system's colours. On a phone the film's play button is lower and leaves the poster's last line free. The address `/projects/co-storm-lab`, the repository name, and the `abstorm` id and address are unchanged. No package API, token, dependency or version change. naeil.dev's [manifest](https://naeil.dev/.well-known/naeil-ui.json) names the source revision it serves.

As of 2026-12-25, `/projects/co-storm-lab` is one page in Korean, Japanese and English, with a film, captions and app pictures for each language. Its line on the `/projects` card is now the page title. A gallery of 117 page sections, from which project pages are built, is in the repository as a local tool: it needs `NAEIL_PARTS_GALLERY=1` and a production build has neither its route nor its code. No package API, token, dependency or version change. naeil.dev [serves it](https://naeil.dev/.well-known/naeil-ui.json) since [#111](https://github.com/naeil-dev/naeil-ui/pull/111), source `e9b51d7`. See the [showcase guide](docs/showcase/README.md) and the [parts guide](docs/showcase/parts.md).

[December 21 npm group #109](https://github.com/naeil-dev/naeil-ui/pull/109) retains 13 of the 14 proposed updates. Storybook now collects notices for direct imports even when Vite omits the package entry point from chunks. It held `radix-ui` at 1.8.1 after the paired mobile comparisons failed on 1.8.4.

As of 2026-12-20, [#101](https://github.com/naeil-dev/naeil-ui/pull/101) merged as `310c9c1` with the naeil.dev showcase template at `/projects/<slug>`, the `storm` page (then named Co-STORM-Lab) and its card on `/projects`. [#107](https://github.com/naeil-dev/naeil-ui/pull/107) merged as `079eb59` and added the registry to the desktop and mobile Projects menus. [#108](https://github.com/naeil-dev/naeil-ui/pull/108) merged as `16ff4af` and added the same showcases to the home Projects section. Home, both menus, `/projects` and the sitemap list showcases in registry order before naeil-ui. No package API or version change. naeil.dev serves all three. See the [showcase guide](docs/showcase/README.md).

As of 2026-12-18, `@naeil/ui@0.22.1` is published as `latest`, replacing `latest=0.22.0` ([publish-npm.yml run 50223024167](https://github.com/naeil-dev/naeil-ui/actions/runs/50223024167), registry time 2026-12-18T04:16:08.579Z; registry tarball byte-identical to the [frozen archive](docs/releases/0.22.1/README.md), SHA-256 `98b5cc96…5821ce`). Annotated tag `v0.22.1` (source `c30ba91`) and its [GitHub Release](https://github.com/naeil-dev/naeil-ui/releases/tag/v0.22.1) with the tgz and `archive.json` exist; merged as `0fa1914` ([#105](https://github.com/naeil-dev/naeil-ui/pull/105)). It widens the optional `next-intl` peer from exactly `4.16.2` to `^4.16.2`, because Co-STORM-Lab pins next-intl 4.16.3 and the exact peer blocked its automatic update; there is no code, style or export change (see the [0.22.1 migration](docs/design/v2-migration.md#0221-consumer-migration)). Hosted Docs serve 0.22.1 ([publish-docs-manual run 50226737208](https://github.com/naeil-dev/naeil-ui/actions/runs/50226737208), reviewed source `0fa1914` with [verify run 50223018197](https://github.com/naeil-dev/naeil-ui/actions/runs/50223018197), 2026-12-18). Rollback is `npm dist-tag add @naeil/ui@0.22.0 latest`.

As of 2026-12-17, `@naeil/ui@0.22.0` is published as `latest`, replacing `latest=0.21.0` ([publish-npm.yml run 49973389186](https://github.com/naeil-dev/naeil-ui/actions/runs/49973389186), registry time 2026-12-17T04:13:17.113Z; registry tarball byte-identical to the [frozen archive](docs/releases/0.22.0/README.md), SHA-256 `18796f11…aca64b`). Annotated tag `v0.22.0` (source `664e416`) and its [GitHub Release](https://github.com/naeil-dev/naeil-ui/releases/tag/v0.22.0) with the tgz and `archive.json` exist; merged as `4cc1a2c` ([#103](https://github.com/naeil-dev/naeil-ui/pull/103)). It adds the shell's opt-in `layout="workspace"` for tool screens, the `WorkspaceBar` work bar and runtime conformance `--workspace`; existing props, exports and defaults are unchanged (see [workspace screens](docs/components/naeil-shell.md#workspace-screens-0220) and the [0.22.0 migration](docs/design/v2-migration.md#0220-consumer-migration)). The owner approved merge and publication ("머지하고 발행해", Consulting Deck item 895). Hosted Docs serve 0.22.0 ([publish-docs-manual run 49977302186](https://github.com/naeil-dev/naeil-ui/actions/runs/49977302186), reviewed source `4cc1a2c`, 2026-12-17), including the Deck workspace `NaeilServiceShell` story. Consulting Deck has received the usage; no service has adopted 0.22.0 yet, and the four services still pin 0.20.0. Rollback is `npm dist-tag add @naeil/ui@0.21.0 latest`.

As of 2026-12-16, `@naeil/ui@0.21.0` is published as `latest`, replacing `latest=0.20.0` ([publish-npm.yml run 49672857415](https://github.com/naeil-dev/naeil-ui/actions/runs/49672857415), registry time 2026-12-15T23:28:17.451Z; registry tarball byte-identical to the [frozen archive](docs/releases/0.21.0/README.md), SHA-256 `e675252c…eecb60`). Annotated tag `v0.21.0` (source `18baa27`) and its [GitHub Release](https://github.com/naeil-dev/naeil-ui/releases/tag/v0.21.0) with the tgz and `archive.json` exist; merged as `08da178` ([#99](https://github.com/naeil-dev/naeil-ui/pull/99)). It adds the owned service id `deck` (`.naeil deck`, `https://deck.naeil.dev`), documents mounting the shell as a React island in server-rendered pages, and ships the dependency updates merged since 0.20.0, including the exact `next-intl` peer 4.14.8 → 4.16.2 (see the [0.21.0 migration](docs/design/v2-migration.md#0210-consumer-migration)). Hosted Docs serve 0.21.0 ([publish-docs-manual run 49709821104](https://github.com/naeil-dev/naeil-ui/actions/runs/49709821104), reviewed source `925738a`, 2026-12-16), including the deck `NaeilServiceShell` story. The four services still pin 0.20.0; storm, jev and estimate move `next-intl` to 4.16.2 together with the package. Rollback is `npm dist-tag add @naeil/ui@0.20.0 latest`.

As of 2026-12-12, `@naeil/ui@0.20.0` is still `latest`, unchanged since 2026-11-20. The stale `next` dist-tag (0.13.0) was removed on 2026-12-12, leaving only `latest=0.20.0`. naeil.dev [serves main `2875fe9` with UI 0.20.0](https://naeil.dev/.well-known/naeil-ui.json). Hosted Docs still serve 0.20.0 from reviewed main `d4794e2` ([December 12 publish](https://github.com/naeil-dev/naeil-ui/actions/runs/48922889116)). No Storybook Docs content has changed since then. All four services pin `@naeil/ui` 0.20.0 in their manifests (jev `package.json` at `4ca56d5`, abestimate `package.json` at `4c2fc85`, storm `web/package.json` at `ef8ab83`, Home `frontend/package.json` at `10b07e0`). Several changes have merged since 0.20.0 and remain unreleased on npm. CI requires `ci / ci-required` over all 13 jobs ([#81](https://github.com/naeil-dev/naeil-ui/pull/81)). Dependabot runs weekly in groups, limited to minor and patch updates for npm and GitHub Actions, with `@types/node` majors ignored ([#87](https://github.com/naeil-dev/naeil-ui/pull/87), [#90](https://github.com/naeil-dev/naeil-ui/pull/90)). Dependency security fixes ([#85](https://github.com/naeil-dev/naeil-ui/pull/85), [#90](https://github.com/naeil-dev/naeil-ui/pull/90), [#93](https://github.com/naeil-dev/naeil-ui/pull/93)) leave 0 open Dependabot alerts and 0 `pnpm audit` findings. The shared-login return allowlist deployed on naeil.dev now includes `deck.naeil.dev` ([#91](https://github.com/naeil-dev/naeil-ui/pull/91)). [#92](https://github.com/naeil-dev/naeil-ui/pull/92) updated `actions/setup-node`. [#95](https://github.com/naeil-dev/naeil-ui/pull/95) upgraded Playwright and both CI images to 1.66.0, moving Firefox from r1572 (159.0) to r1586 (162.0). All eight Firefox cases that lost the page on 1.65.1 [now pass](https://github.com/naeil-dev/naeil-ui/actions/runs/48935918165/job/150509086687). `scripts/ci/install-image-python.sh` supplies `python3` for the reference-workflow step. In `src/styles/fonts.css`, Noto Sans JP moved to 5.3.1 and the Latin Extended `unicode-range` expanded from `U+20AD-20C0` to `U+20AD-20C4`. Consumers can stay on 0.20.0 without a new release. See the [December dependency updates](docs/dependency-updates-2026-12-05.md) for adopted versions and remaining checks.

As of 2026-11-20: `@naeil/ui@0.20.0` is published as `latest` ([run 44653147000](https://github.com/naeil-dev/naeil-ui/actions/runs/44653147000), registry tarball byte-identical to the [frozen archive](docs/releases/0.20.0/README.md), SHA-256 `25210846…ca4cd`); tag `v0.20.0` (source `6483fb4`) and its GitHub Release exist; merged as `ad1003f`; naeil.dev serves 0.20.0. It removes the legacy `Nav`/`Footer` adapters with their two deep exports, the shell's `header.authSlot` input and retired site sources. Hosted Docs still serve 0.19.1. The four services have not adopted 0.20.0; none uses a removed API (checked at storm `4393a87`, jev `4903e2a`, estimate `03feab8`, Home `0c70eb3`), so adoption is a version bump.

As of 2026-11-19: `@naeil/ui@0.19.1` is published as `latest` ([run 44477216651](https://github.com/naeil-dev/naeil-ui/actions/runs/44477216651), registry tarball byte-identical to the [frozen archive](docs/releases/0.19.1/README.md), SHA-256 `d1918aa2…effbb`); tag `v0.19.1` (source `9101855`) and its GitHub Release exist; merged as `67c5d2a`; hosted Docs serve 0.19.1 ([run 44480965580](https://github.com/naeil-dev/naeil-ui/actions/runs/44480965580)). It fixes runtime-conformance measurement of equal-bottom grid/flex items found by the storm deployment check; no rendering change.

As of 2026-11-19: `@naeil/ui@0.19.0` is published as `latest` ([run 44453447082](https://github.com/naeil-dev/naeil-ui/actions/runs/44453447082), re-run after a Sigstore TLOG 409 that stopped before upload; registry tarball byte-identical to the [frozen archive](docs/releases/0.19.0/README.md), SHA-256 `5a149eb9…5031`); tag `v0.19.0` (source `f9618fb`) and its GitHub Release exist; merged as `c1e0a59`; hosted Docs serve 0.19.0 ([run 44456910851](https://github.com/naeil-dev/naeil-ui/actions/runs/44456910851)); naeil.dev runs `c1e0a59`. It adds the service id `storm` for the abstorm rename (`abstorm` stays valid) and treats `<summary>` as a control boundary in runtime conformance. The renamed service has not switched yet; the other services have not adopted 0.19.0.

As of 2026-11-18: `@naeil/ui@0.18.2` is published as `latest` ([run 44313235781](https://github.com/naeil-dev/naeil-ui/actions/runs/44313235781), registry tarball byte-identical to the [frozen archive](docs/releases/0.18.2/README.md), SHA-256 `350488ae…74ed`); tag `v0.18.2` (source `d7a919a`) and its GitHub Release exist; merged to main as `f46cbfd`. It keeps narrow full-footer link groups together (abstorm visual QA V18) and needs no consumer migration. Hosted Docs serve 0.18.2 ([run 44392061494](https://github.com/naeil-dev/naeil-ui/actions/runs/44392061494), reviewed `f4d70ed`); naeil.dev runs `f46cbfd` (UI 0.18.2). The four owned services have not adopted 0.18.2 yet.

As of 2026-11-17: `@naeil/ui@0.18.1` is published as `latest` ([run 44007534157](https://github.com/naeil-dev/naeil-ui/actions/runs/44007534157), registry tarball byte-identical to the [frozen archive](docs/releases/0.18.1/README.md)); tags `v0.18.0` and `v0.18.1` and their GitHub Releases exist; hosted Docs serve 0.18.1 ([run 44014023321](https://github.com/naeil-dev/naeil-ui/actions/runs/44014023321)). 0.18.0 shipped a blank pre-content background frame in the wrong scheme; 0.18.1 removes it and adds the head bootstrap.

All five sites run UI 0.18.1 with the head bootstrap: naeil.dev, abstorm `75b30ac`, jev `254772d`, abestimate `5fe98df`, naeil-home `a5e35fc`. Hosted CI was not run for the service repositories (Actions unavailable); their suites ran locally. The live source revision of naeil.dev is reported by `/.well-known/naeil-ui.json`.

**Measured on 2026-11-17.**
- Painted frames (CDP screencast, signed out, real origins, six stored/OS theme conditions): abstorm 30 → 0 wrong frames, jev 21 → 0, estimate 0, Home 0. naeil.dev was sampled on a local production build only (0).
- Signed-in screens, read-only in the owner's browser session (Chromium, 1440×900 and 390×844, 22 conditions across the five sites): frame element, 16/25 body, 32/42 title, 96px content-to-footer on long pages, footer on the viewport bottom on short pages, equal footer height, no footer meta row, account control signed in. Rendered-font identity and pixel comparison were not part of that measurement.
- Signed-out comparison of the five addresses users open (2026-11-16): zero differences in the measured items.

Open: theme is shared across naeil.dev sites through the `naeil_theme_v1` cookie, written only on an explicit choice — a site with an older per-origin value keeps it until the owner chooses a theme once. Home runs on another host and keeps its own preference. Not measured: Firefox and WebKit, real devices.

## Dated records

The entries below are unchanged historical snapshots, including preparation states that were later superseded. Only “Current state” above describes current publication, Docs and service adoption status.

---

# Status — 2026-11-17 0.17.0 publication and service checkpoint

As of 2026-11-17: `@naeil/ui@0.17.0` is published as `latest` ([run 43770011113](https://github.com/naeil-dev/naeil-ui/actions/runs/43770011113), registry tarball byte-identical to the [frozen archive](docs/releases/0.17.0/README.md)); tag `v0.17.0` and its [GitHub Release](https://github.com/naeil-dev/naeil-ui/releases/tag/v0.17.0) exist. naeil.dev production runs `b2aac59`. Hosted Docs serve 0.17.0 from `24e2553` ([run 43823533355](https://github.com/naeil-dev/naeil-ui/actions/runs/43823533355)).

All four owned services run UI 0.17.0: abstorm `e431b79`, jev `cfd3d63` (deploy → rollback → redeploy rehearsed from the repository runbook), abestimate `e387ff5`, naeil-home `8413ff7` with a replaced console proxy that forwards `/icon.svg` and `/apple-icon.png`. Hosted CI was not run for the service repositories (Actions unavailable); their suites ran locally.

**Live comparison, owner-reviewed on 2026-11-16 evening.** The five addresses users actually open (Home through its private-network address), signed out, Chrome 157, ko/ja/en, 1440×900 and 390×844, OS light and dark: zero differences in the measured items. Home now serves the app's framed not-found screen. Home's footer version line was masked in that comparison; removing it is pending deployment of the separate Home change.

Not measured: signed-in screens (including service long pages), Firefox and WebKit, real devices. Locale-layer fallback documents use their reduced contract (dark colours, declared stack, 16/25, home links).


---

# Status — 2026-11-16 shared UI 0.17.0 candidate prepared

Stage 1 is merged and deployed: [PR #59](https://github.com/naeil-dev/naeil-ui/pull/59) → `cf28ee1`; production reports Next 16.4.6 (owner/main-agent receipt). Storybook 10.6.7 and the security/fact corrections are included.

`@naeil/ui@0.17.0` is a prepared, **unpublished candidate** on [PR #60](https://github.com/naeil-dev/naeil-ui/pull/60), awaiting owner approval. D1/D2 preview visuals are owner-approved. The candidate includes the shared screen frame, packaged fonts and post-audit fixes; [migration notes](docs/design/v2-migration.md#0170-required-consumer-migration) list required consumer changes. Merge, npm publication, source tag/GitHub Release, hosted Docs and deployment each require separate approval. Published baseline remains `latest=0.16.0`, `next=0.13.0`.

Four-service migration, live zero-difference comparison and service automation changes remain later stages; service parity is not yet claimed. See the [release procedure](docs/package-release.md#release-procedure) and DESIGN.md's screen frame contract.

---

# Status — 2026-11-15 shared UI 0.16.0 published and services deployed

`@naeil/ui@0.16.0` is published from frozen source `efb6f104eba93c76bf48afd85e2c9c77517320dd`; [PR #57](https://github.com/naeil-dev/naeil-ui/pull/57) merged as `5df4933`. Verified tags: **`latest=0.16.0`, `next=0.13.0`**. Chrome contract 1 remains unchanged.

| Version | npm publication | GitHub tag / Release | Hosted Docs |
| --- | --- | --- | --- |
| 0.16.0 | Owner-approved `npm-publish` environment; [run 43643495809](https://github.com/naeil-dev/naeil-ui/actions/runs/43643495809), OIDC + provenance, success | `v0.16.0` → frozen source `efb6f10`; [Release](https://github.com/naeil-dev/naeil-ui/releases/tag/v0.16.0) with SHA-256-verified tgz and `archive.json` | Completed: [run 43650333623](https://github.com/naeil-dev/naeil-ui/actions/runs/43650333623), reviewed source `09f4f97`. |

- Registry tarball returned 200 immediately and is byte-identical to the frozen tgz: SHA-256 `1c36fcd5aa3147a75e83c60b1e2e1b4289898e0d8d868f758f55b0e963d8321e`, SHA-1 `172271a96da66bf02644a4a6d021ba5ede9bc228`, 303066 bytes / 200 files. Full identities are in [publication receipts](docs/package-release.md#publication-receipts); evidence commit `aad2136` and frozen source/tag remain unchanged.
- naeil.dev production reports `sourceRevision=5df4933`, UI 0.16.0. Owner-approved merges/deployments: Co-STORM-Lab #62 → `0332f23` (abstorm web image `2fb27eb6`, API unchanged); jev #9 → `7a948bd` (release `manual-016-20261114T220954Z`); abestimate #12 → `42b2cb2` (release `42b2cb27bc92-9d248f4c77ee`); naeil-home #217 → `0374b07` (U container `naeil-home-u-current-data-20261115-01`). All static conformance had 0 issues / 0 ignores; runtime passed abstorm 52/52, jev 24/24, estimate 44/44 and Home 36/36.
- Main-agent live checks with fresh Chrome confirmed signed-out login on naeil.dev, abstorm `/ko/unknown`, estimate `/ko/access-denied` and jev `/ko/login?state=denied`: visible at 1440px and inside the menu at 390px. Home's login gate shows none because it is the login route. Shell screens had header→h1 48px, h1 32px/42px/600, h1→description 12px, content→footer 96px, body 16px, dark default and UI 0.16.0. These live observations cover signed-out screens; authenticated coverage comes from service runtime fixtures.

Hosted 0.15.0 Docs completed in [run 43602056254](https://github.com/naeil-dev/naeil-ui/actions/runs/43602056254), reviewed source `85b1461`, after rerunning the flaky WebKit job. Hosted 0.16.0 Docs completed in [run 43650333623](https://github.com/naeil-dev/naeil-ui/actions/runs/43650333623), reviewed source `09f4f97`. See [service adoption](docs/package-release.md#0160-service-adoption--2026-11-15). Frozen `docs/releases/*` files remain unchanged; earlier entries retain their dated context.

---

# Status — 2026-11-14 shared UI 0.15.0 published and services deployed

`@naeil/ui@0.15.0` is published from frozen source `0c952a1065f65427d0dabf66142ec3b62345fab4`; [PR #55](https://github.com/naeil-dev/naeil-ui/pull/55) merged as `f53d101`. Verified tags: **`latest=0.15.0`, `next=0.13.0`**. Chrome contract 1 remains unchanged.

| Version | npm publication | GitHub tag / Release | Hosted Docs |
| --- | --- | --- | --- |
| 0.15.0 | Owner-approved `npm-publish` environment; [run 43593614634](https://github.com/naeil-dev/naeil-ui/actions/runs/43593614634), OIDC + provenance, all steps succeeded; registry time `2026-11-14T12:17:13.647Z` | `v0.15.0` → frozen source `0c952a1`; [Release](https://github.com/naeil-dev/naeil-ui/releases/tag/v0.15.0) with SHA-256-verified tgz and `archive.json` | Completed: [run 43602056254](https://github.com/naeil-dev/naeil-ui/actions/runs/43602056254), reviewed source `85b1461`, after the package-build fix and rerunning a flaky WebKit job. |

- Downloaded registry tarball is byte-identical (`cmp`) to the frozen tgz: SHA-256 `ff48f00c5b106c7a7ba489cbb834372bd3538e2145efee1ba9a09a2f55aef78d`, 299216 bytes / 200 files. Shasum and integrity match [archive.json](docs/releases/0.15.0/archive.json); full identities are in [publication receipts](docs/package-release.md#publication-receipts). The CDN returned 404 for about five minutes after publication, then 200.
- Evidence commit `9e07801` retains the archive; `c1e351c` changes only the publication workflow. Neither changes frozen source/tag identity. naeil.dev production reports `sourceRevision=f53d101`, UI 0.15.0.
- Owner-approved merges/deployments: Co-STORM-Lab #61 → `4332bb3` (abstorm web image `a00df298`, API unchanged); jev #8 → `9955bca` (release `manual-015-20261114T122827Z`); naeil-home #216 → `fc25d77` (U container `naeil-home-u-current-data-20261114-01`; #215 superseded/closed); abestimate #11 → `cff29dc` (release `cff29dccf493-34c162fa9dee`). Each passed static conformance with 0 issues / 0 ignores and runtime fixtures: abstorm/jev/Home 24/24 each, estimate 32/32.
- Main-agent fresh Chrome profiles checked public abstorm `/unknown`, estimate `/access-denied`, jev `/login?state=denied` × ko/ja/en × 1440/390px: header→h1 48px, h1 32px/42px/600, h1→description 12px, PageHeader→content 32px where present, content→footer 96px, body 16px, one main and dark defaults under both OS schemes. naeil.dev `/projects`, `/blog`, `/design` use the same rhythm; footers were pixel-identical. Signed-in screens were checked through services' runtime fixtures, not live.

See [service adoption](docs/package-release.md#0150-service-adoption--2026-11-14) for detailed receipts. Frozen `docs/releases/*` files remain unchanged; hosted 0.15.0 Docs subsequently completed as recorded above. Earlier entries retain their dated context.

---

# Status — 2026-11-13 shared UI 0.14.0 published and services deployed

`@naeil/ui@0.14.0` is published from frozen source `c7dd7655d98134591de2d660f6d9f92b11caffce`; [PR #53](https://github.com/naeil-dev/naeil-ui/pull/53) merged as `c235091`. Verified tags: **`latest=0.14.0`, `next=0.13.0`**. Owner-approved protected [npm run 43386755633](https://github.com/naeil-dev/naeil-ui/actions/runs/43386755633) used OIDC + provenance and passed every step, including registry integrity/shasum verification; registry time 2026-11-13T10:37:22.242Z. Chrome contract 1 remains unchanged.

- Registry tarball is byte-identical (`cmp`) to the frozen tgz: SHA-256 `d194490f2d439d4e89a26b96bd46b49fb524ef466b09e98d658ff9e18e42e749`, 257780 bytes / 175 files. Shasum and integrity match [archive.json](docs/releases/0.14.0/archive.json); full identities are in [publication receipts](docs/package-release.md#publication-receipts).
- Annotated `v0.14.0` → `c7dd765`; [GitHub Release](https://github.com/naeil-dev/naeil-ui/releases/tag/v0.14.0) carries the SHA-256-verified tgz and `archive.json`. Hosted Docs [run 43414793322](https://github.com/naeil-dev/naeil-ui/actions/runs/43414793322) succeeded for reviewed source `c235091`.
- naeil.dev Vercel production manifest reports source `c235091`, UI 0.14.0. Owner-approved merges/manual deployments: Co-STORM-Lab #60 → `09a0a0c` (web only, API unchanged); abestimate #10 → `f5f5146` (release `f5f5146db0cf-e04289b4848d`); jev #7 → `d0f52a7` (release `manual-014-20261113T111006Z`); naeil-home #213 → `0b341c1` (U container `naeil-home-u-current-data-20261113-01`).
- Main-agent Aside measurements around 20:30 JST: naeil.dev/abstorm/estimate/jev × ko/ja/en × 1440/390px passed title, shared icon, full `.naeil` footer (`ui-site-footer` only), UI 0.14.0 and overflow checks. All three brand-kit icons returned 200 with matching SHA-256 prefixes `ab82d465` / `57d6edce` / `dbb6ce9e`; titles follow `Page — .naeil[ <service>]`. Home was measured signed out only (`.naeil home`, matching icons, footer intentionally omitted); signed-in Home awaits owner confirmation.
- Remaining observations, not fixed: abstorm error-page header uses legacy props; Home backend OAuth callback template has title `Sign into RelayDock` and a legacy icon; jev E2E has four stale header-link expectations and a 0.7.1 shared-chrome reference. See [service adoption](docs/package-release.md#0140-service-adoption--2026-11-13).

The 0.13.1 tag/Release and hosted Docs also completed on 2026-11-13 (corrected below). Frozen `docs/releases/*` files remain unchanged. Browser observations do not establish native screen-reader or physical-device acceptance; earlier entries retain their dated context.

---

# Status — 2026-11-13 shared UI 0.13.1 published

`@naeil/ui@0.13.1` is published from frozen source `7cd45d5ea0025f66f486c2e9a6e05de2ddfe6395`. Registry tags verified 2026-11-13 JST: **`latest=0.13.1`, `next=0.13.0`**. Both downloaded tarballs are byte-identical to their frozen archives; SHA-256, registry shasum and SRI match `archive.json`. Chrome contract 1 remains unchanged.

| Version | npm publication | GitHub tag / Release | Hosted Docs |
| --- | --- | --- | --- |
| 0.13.0 | Owner OTP, 2026-11-12T09:46:59Z | `v0.13.0` at frozen source `08ee159`; [Release](https://github.com/naeil-dev/naeil-ui/releases/tag/v0.13.0) exists | [Pages run 43199769203](https://github.com/naeil-dev/naeil-ui/actions/runs/43199769203), reviewed source `63a032f` |
| 0.13.1 | Owner-approved `npm-publish` environment; [workflow run 43312637887](https://github.com/naeil-dev/naeil-ui/actions/runs/43312637887), OIDC + provenance; registry time 2026-11-12T23:24:35Z (2026-11-13 JST) | `v0.13.1` → frozen source `7cd45d5`; [Release](https://github.com/naeil-dev/naeil-ui/releases/tag/v0.13.1), completed 2026-11-13 | [Run 43334742614](https://github.com/naeil-dev/naeil-ui/actions/runs/43334742614), reviewed source `dbf069b`, completed 2026-11-13 |

- 0.13.0 archive: SHA-256 `bbb123d9c07fa58534e7c3e1f8f71207b1ec1ac3a14e076976ea893b96fc762e`, 248044 bytes, 172 files; frozen source `08ee159909c93a6dfd9f18da1b68e9c74f66f672`.
- 0.13.1 archive: SHA-256 `9503cd729e161b0fe443014c995abdfb0f4e1c4ae8f1b6b3871df17a4b7a032f`, 249361 bytes, 172 files; registry shasum `d30db174f4953e50f51fc3241edc41b6abf0cfc3` and integrity match the frozen [archive metadata](docs/releases/0.13.1/archive.json).

The 0.13.1 **publish step succeeded**, with Sigstore logIndex `3841181029`. The overall run failed only in “Verify registry integrity and shasum”: npm said the package was processing, and metadata propagation outlasted six reads spaced five seconds apart. The owner manually verified registry bytes/shasum/integrity afterwards; the read-only recheck for this record also matched. This is a verification-window failure, not a failed publication; do not republish. The fix retries only failed registry reads for up to ten minutes and fails immediately on present-but-mismatched metadata.

Frozen `docs/releases/*` receipts/archives remain unchanged. This records publication and registry identity; it does not establish service adoption, native screen-reader or physical-device acceptance. Earlier entries retain their dated preparation context.

---

# Status — 2026-11-12 shared UI 0.13.0 release candidate

Preparing unpublished `@naeil/ui@0.13.0`, stacked on green PR #48 (`3e24950`) and PR #47's design-system audit fixes. The candidate includes server-safe utilities, locale hardening, token/state/accessibility/package-boundary fixes and strict opt-in owned-service header profiles. Package metadata, generated `/release` and clean React/Next fixture versions move together. Chrome contract 1 stays unchanged: service profiles are additive and omitted-service legacy header output remains intact. Freeze this source before retaining its exact archive, inventory and gate results in a separate evidence-only commit.

Registry checked 2026-11-12: `latest=0.12.0`, `next=0.12.0`; exact 0.13.0 is absent. The owner publishes the reviewed frozen archive to `next` manually with OTP; preserve `latest` unless separately approved. Intended tag `v0.13.0` identifies the frozen source. This preparation performs no publication, dist-tag mutation, tag/Release, workflow dispatch, push/merge, hosted Docs deployment or consumer upgrade. Earlier status entries below retain their dated context.

---

# Status — 2026-11-11 shared UI 0.12.0 published

`@naeil/ui@0.12.0` is published from the frozen archive (source `e03af076b725d742c4b319aca5ebb2379e2f0258`, SHA-256 `7f5f01407c576e3c5fa956cf76ebfb3a8ef59b58619de99da68351974aca721b`, 178 files). It contains PR #42 (`0d1cb08`: Dialog close labels, error/destructive guidance, full-footer starters, compact-footer alignment, 896px workflow width) and PR #43 (`047de96`: Sheet); locale registration remains a docs-only proposal.

- Registry: published 2026-11-10T21:39:32Z; downloaded tarball byte-identical to the frozen archive (SHA-256, SHA-1, SRI, size). A fresh `npm i @naeil/ui@0.12.0` consumer passed root `/ui` and deep `components/ui/sheet` imports, SSR with `closeLabel`, strict type checks and the workflow token. Tags verified 2026-11-11: `latest=0.12.0`, `next=0.12.0` (owner promoted 0.11.0 and then 0.12.0 to `latest` the same day).
- Tag `v0.12.0` → frozen source; [GitHub Release](https://github.com/naeil-dev/naeil-ui/releases/tag/v0.12.0) carries the tgz, `archive.json` and `npm-registry-verification.json`.
- Hosted Docs: [Pages run 42915799165](https://github.com/naeil-dev/naeil-ui/actions/runs/42915799165) for reviewed main `230998fad53da253ffa8b96726a6087a56f65e0c` (12 browser cells + deploy) after PR #45 sharded the manual Docs workflow; the prior unsharded run 42907951172 timed out with no failures. Sheet/Dialog localized-close and Feedback Colors stories, LICENSE and notices were checked over HTTP.
- Not performed: consumer service upgrades (abstorm/Home/Estimate/Jev), native screen-reader or physical-device acceptance.

---

# Status — 2026-11-07 AB Storm locale release candidate

Preparing unpublished `@naeil/ui@0.11.0` through the manual exact-archive procedure, with additive `abstorm` locale routing and fail-closed document identity. App route inventory checked at `087e67239db26506a73c51fde7a6d246e4a0d0d9`; no default chrome catalog, translation or contract change. The release PR records final archive/source identities and checks. npm publication to `next`, tag `v0.11.0`, GitHub Release, hosted Docs and consumer adoption remain pending separate maintainer actions.

---

# Status — 2026-10-23 shared-login follow-up complete; production rebuilt from main

The production site source is merged into `main` (PR #12, `e757f8d`), and Production rebuilt from `main` with the shared login intact (anonymous Estimate/Jev 307 to `naeil.dev/login?next=`, console relay 303, retired relays 404, signed in across all three services in the browser). Estimate/Jev commits are archived as local bundles only (no git remote yet). Old Estimate/Jev releases and the unused control wrapper are moved to `~/.Trash/naeil-cleanup-20261022/`; health 200. The service login contract is in [application layout](docs/components/application-layout.md#shared-naeildev-login-services-on-naeildev). [Handoff §3/§9](docs/rollout/auth-sso-handoff-2026-10-22.md).

---

# Status — 2026-10-22 shared .naeil.dev login live on naeil.dev, Estimate and Jev; user browser acceptance pending

naeil.dev (`8b2a4e7`, `dpl_14tRFTnp8…`) writes the default Supabase session cookie with `Domain=.naeil.dev`; Estimate (`d7cf07a`) and Jev (`552f3ec`) verify it server-side with `getUser()` plus the central `access_decision`, redirect anonymous users to `naeil.dev/login?next=`, and clear the shared cookie on logout. App session registries, relay/PKCE flows and Jev passwords are removed; only the Home Console relay remains. Jev is a verified service; Jay's Jev grant and Google/GitHub cross-service login/logout acceptance are pending. [Handoff §3](docs/rollout/auth-sso-handoff-2026-10-22.md).

---

# Status — 2026-10-22 Estimate Google/GitHub return accepted; save confirmation and Jev pending

**Operating update:** The user confirmed the actual Estimate list after both Google and GitHub login. Exact release47c01d7c49f6-913e9847deb4 remains admitted through the CLOSED controller with no automatic reopen. A fresh genuine session supported one revoke and one regrant, each independently reconciled; current member version3 has [abestimate]. The exact configured client/PostgREST denied access after revoke and allowed it after regrant and restart; this is separate from a public browser cookie-request HTTP-status capture. A controlled restart used one TERM and one explicit OPEN, preserved all21 business/backup files and the real session, and reached generation10 with matching native identity/job/listener. Twenty-four finite actual-HTTPS requests passed Google/GitHub synthetic error-return, binding, replay and retry checks; no provider UI cancellation or code exchange was performed by that sender. The user's restart-without-login and new-test-estimate save/reload confirmation is pending; the existing question is not repeated. Jev package, verification adapter and process-control preparation are local only; no Jev process or grant changed. [Current evidence and remaining acceptance](docs/rollout/auth-live-login-progress-2026-10-21.md). Earlier snapshots below remain historical.

**Pre-transition snapshot:** The user reset the DB password and supplied it privately. Verified-TLS owner authentication succeeded; no further password input is needed. The exact schema envelope and existing-subject bootstrap were each applied once and separately accepted through fresh authenticated read-only reconciliation. There is exactly one active version-zero member/administrator, zero grants and two active/unverified services. Existing Auth/catalog metadata is preserved. The mandatory session-only logging protection passed actual effective readback and independent scoped review before private binding. No Estimate/Jev operating-process application has occurred. Estimate's exact-return source was frozen in an isolated local commit and release47c01d7c49f6-913e9847deb4 was installed at a distinct path; main verified all2958 app entries and341 packaged sources, while current remains unchanged. Final recorded smoke15/15 and before/after integrity17/17 match the accepted artifact; main matched all79 package evidence hashes, independently reran the corrected listener parser39/39, and confirmed actual Mac listener/writer/loaded-job agreement without signaling. Local package and control corrections are accepted; fresh preservation/transition admission and genuine Google authentication remain pending. Initial-handoff and service-activation reviews found no scoped blocker; genuine personal login and configured denial remain prerequisites. [Current application, evidence and next conditions](docs/rollout/auth-live-login-progress-2026-10-21.md). Site relay deployment and19/19 hosted correction checks remain valid; real Google/GitHub acceptance is incomplete. Earlier snapshots below remain historical.

---

# Status — 2026-10-21 application inputs and local controls verified; live login pending

Continued the authorized local follow-up: preserved the exact285-file Vercel source package, implemented a fixed64-request hosted sender (12 local tests; zero HTTPS requests), and verified the dedicated Node24.21 native replacement primitive (36 cases) plus one-use CLOSED/OPEN lifecycle (30 groups). Independent review identified bounded JSON I/O and regex type-coercion defects; main fixed both, with12 focused regressions and the30 lifecycle groups passing afterward. The disabled central runner passes35 tests, actual psycopg wire behavior passes4 and new isolated PostgreSQL17.11 readbacks pass13. All owned SQL fixtures exited normally and were removed nonforced; original fixtures/locks/evidence remain protected. No product-source, actual configuration/schema/member/grant, deployment, current or operating-process change was made in this follow-up. Actual writer/start/lock readiness, installed control/private-config/stop orchestration, independent central owner access and live Vercel metadata/application remain incomplete. Current evidence, artifact and minimum next conditions remain part of this historical checkpoint. Earlier snapshots below remain historical.

---

# Status — 2026-10-21 static login relay locally complete; actual HTTPS acceptance pending

The user's “너 권고만 먼저 진행해줘” authorized the bundled OP01–03 recommendation and local implementation/isolated verification; “필요한 작업 전부 진행해줘” authorized the bounded follow-up fix. Three static return routes replace the wildcard/Pages adapter. A rejection-only fallback now returns protected empty404 for all four former dot/.rsc HTML404 failures, without broadening OP02. Focused342 tests, typegen/types/build and129/129 HTTP cases pass. The same new artifact passes synthetic Estimate16 controller +16 browser, Home12 minimal-ASGI and Jev6 transport checks within their stated limits. Independent review found no remaining local defect. Owned runtimes stopped cleanly; five HEADs and unrelated protected sources remain unchanged. Local design/implementation/isolated verification are complete. Deployment, actual settings/schema/grants, operating-process application and real-provider HTTPS acceptance remain incomplete. Home administration/source transplant is separate. See the [current result and next conditions](docs/superpowers/plans/2026-10-20-auth-recovery-scope-plan.md) and durable evidence. Earlier snapshots below are unchanged historical records.

---

# Status — 2026-10-21 login-scope handoff refreshed; contract decision still pending

[Login-scope handoff, section 8](docs/rollout/auth-login-main-handoff-2026-10-20.md) records the 06:04–06:05 JST five-root/protected-file and agent checks. The candidate is still unimplemented; the next unresolved item is adoption of the bundled callback contract changes. Preserve the login-only scope and complete authorized work autonomously; Home administration is a separate task. Only handoff documentation was updated; earlier records follow unchanged.

---

# Status — 2026-10-20 login-only successor handoff; contract decision still pending

[Latest login-scope handoff](docs/rollout/auth-login-main-handoff-2026-10-20.md) records the user's correction: the immediate work is Jev/Estimate Google/GitHub login return, not Home Console administration or source transplant. The existing callback candidate/file/test plan is prepared but not adopted or implemented. This handoff adds no approval. Five-root HEAD/status, 71 protected files and current agent visibility were checked at 19:41–19:42 JST; no product/operational work or successor creation occurred. Earlier snapshots follow unchanged.

---

# Status — 2026-10-20 current-hosting callback candidate prepared; contract decision pending

Authorized step1 of the [current execution plan](docs/superpowers/plans/2026-10-20-auth-recovery-scope-plan.md) now contains one static App Router relay candidate, exact proposed files, changed OP01–03 guarantees and finite verification. Existing consumer generators/finalizers remain compatible without edits. Platform query retention and retention periods remain unknown; early platform responses and normalized input cannot inherit the former raw-request guarantees. The replacement contract and local implementation remain pending explicit adoption. Only this pointer and the plan changed; no product implementation, tests/builds, probe or operational application occurred. A2 remains stopped and real-account acceptance remains incomplete. Earlier snapshots follow unchanged.

---

# Status — 2026-10-20 successor-main handoff prepared; no new execution approval

[Latest handoff, scoped state and restart boundary](docs/rollout/auth-main-handoff-2026-10-20.md) records the 08:09–08:10 JST source, agent and runtime-metadata checks. The current-hosting plan remains proposed for follow-up execution; A2 stays stopped and actual authentication acceptance remains incomplete. This handoff adds no contract, implementation or operational approval. No successor agent was created. Earlier snapshots follow unchanged.

---

# Status — 2026-10-20 execution and scope-control plan prepared

[Current-hosting execution plan and scope boundaries](docs/superpowers/plans/2026-10-20-auth-recovery-scope-plan.md) fixes the first delivery at existing Jay → Home administration/central grants → Estimate real-account acceptance. The first proposed unit is one coherent callback candidate covering OP01–03; further A2 work remains stopped. The plan defines permitted changes, stopping rules and staged verification/application. It does not approve a contract relaxation, new implementation or operational application. Only this pointer and the plan were added; authentication acceptance remains incomplete. Earlier snapshots follow unchanged.

---

# Status — 2026-10-20 independent direction review complete; further A2 work stopped

[Independent Astra/Opus review and explicit decision boundary](docs/rollout/auth-direction-independent-review-2026-10-20.md) recommends current hosting first and a bounded reconsideration of callback/logging contracts. A2 is preserved as a conditional contingency, not the next implementation task. No policy relaxation or new implementation/operational application is authorized by the review. OP02/03, current Home integration, safe Estimate shutdown and independent central recovery remain unresolved. Only review documents/safe receipts and this pointer changed; real-account HTTPS acceptance is still incomplete. Earlier snapshots follow unchanged.

---

# Status — 2026-10-19 A2 stage1 concrete design prepared; no operational adoption

[Concrete stage1 design and finite implementation boundary](docs/rollout/auth-a2-stage1-design-2026-10-19.md) selects a proposed Tokyo Linux ingress, explicit Vercel origin routing, raw-TCP/TLS Home2455 and Estimate backhaul, certificate custody, producer controls and same-policy recovery. Fresh narrow metadata confirms current Vercel Hobby/domain bindings and free candidate Mac ports. The effective tailnet authorization, certificate permissions, Vercel support/acceptance, Mac crash collection and safe retirement of old Home TLS connections remain adoption gates. Only design documents and read-only metadata changed; no implementation, probe, purchase, DNS/certificate, process or account application occurred.

# Earlier — 2026-10-19 A2 design review complete; operational adoption remains on hold

[A2 findings and decision boundaries](docs/rollout/auth-a2-design-review-2026-10-19.md) identify a conditional pinned Next custom-server dispatch and confirm existing Home HTTPS Serve2455 through a narrow read-only metadata projection. A first-hop-only A2 does not close E/J second-hop collection. Extending owned ingress to naeil.dev+Estimate first, Home collection controls, an actual operating target, Vercel support conditions and same-policy transition/recovery remain unresolved; Jev follows Estimate acceptance. Only design-review documents/safe metadata changed; no implementation, probe, infrastructure or operational application occurred.

# Earlier — 2026-10-19 successor main intake verified; relay scope decision remains

[Intake evidence and concrete decision boundary](docs/rollout/auth-main-intake-2026-10-19.md) records matching five-root HEAD/status, protected hashes and exact28-fixture metadata/ownership receipts. The new main owns follow-up coordination. No complete current-hosting OP01 control is established; A2 remains an unselected, unapproved hosting-scope expansion. Home transplant, Estimate closed gate and private central recovery retain their separate pending conditions. Only documentation/safe receipts changed; no implementation, observer, operational application or real-account acceptance occurred.

# Earlier — 2026-10-19 next-main handoff prepared

[Latest handoff and execution sequence](docs/rollout/auth-next-main-handoff-2026-10-19.md) records the 20:26–20:27 JST scoped state checks and the conversation's clarified priority: relay operational design is the first cutover decision; independent Home/Estimate/recovery preparation may proceed within its actual authorization. The handoff adds no implementation, design-change or operational approval. No successor agent was created.

# Earlier — 2026-10-19 new main resumed; decision and recovery preparation

[Current decision table and operations preparation](docs/rollout/auth-resume-decisions-2026-10-19.md) records the new main's ownership, matching protected sources/fixtures, OP01–03 choices and preserved approval boundaries. The observer remains on hold. No authentication implementation or operational application was performed.

Fresh Home metadata identifies a different running image and actual DB head `20261017_000000_merge_auto_monitoring`, absent from the retained candidate; its former production parity cannot authorize a transition. A scoped current-source auth transplant proposal preserves Auto/monitoring and the newer migration graph; it is not implemented. A bounded Supabase catalog read established current independent Dashboard/postgres privileges, while private execution, durable reauthentication/custody and full recovery remain unresolved. Estimate's exact predecessor path audit supports early-pointer isolation under its current launch settings; the proposed closed gate for loaded KeepAlive/20-second stop policy still needs a separate design/implementation decision and validation. See the linked evidence and concrete scope/acceptance decisions; local/preparation results are not real-account HTTPS acceptance.

# Earlier — 2026-10-19 two-model direction review complete; rollout plan proposed

**Handoff:** [Current read-only state, ownership and restart instructions](docs/rollout/auth-direction-handoff-2026-10-19.md). No new implementation or operational authorization was added by the handoff request.

Operational authentication remains incomplete: OP01–03, independent DB-owner recovery and the current Estimate stop procedure remain open. Opus 5.5 and GPT-6 Astra independently reviewed the direction and reconciled material disagreements. The recommendation is to hold the new checkpoint and prepare concrete supported remedies alongside Home/Estimate preservation, recovery and stop procedures. See the [integrated proposal, owners, acceptance and approval boundaries](docs/rollout/auth-direction-review-2026-10-19.md).

Next proposed deliverables are the Jay→Estimate decision table and parallel operations package, followed by exact production artifacts and separately approved application. This review does not approve new implementation, changed security policy or operational actions. Existing completed evidence is retained; no code, tests, hosted configuration, account/grant or process change was made.

# Earlier — 2026-10-19 query-boundary investigation and local observation proposal prepared

Static artifact tracing identified a pre-proxy query serializer that reproduces three of four changed forms in four pure Node22 comparisons; the D12 empty-value change and the middleware-to-API handoff remain unexplained. The API captures own initURL before its later normalizer. Saved redirect bodies also differ from the direct Next clean-URL body. A separately identified single API-entry checkpoint, closed same-request comparison and future10-case proposal have been independently reviewed as preparation. No new observer/schema/artifact or hosted operation was created. Local implementation still needs the concrete scope decision; deployment/probe/WAF/logs/real-account authority is separate. See [findings, reviewed proposal and preservation evidence](docs/rollout/auth-boundary-preparation-2026-10-19.md). Baseline49 original /8 different /13 unobserved and both-hop/Host/ingress acceptance gates remain; existing Jay→Estimate with Home/central policy/relay stays first.

# Earlier — 2026-10-19 approved protected Preview baseline completed; acceptance remains blocked

The reviewed one-key/baseline178/exact-key-removal unit was explicitly approved and completed. All178 HTTPS attempts finished; exact-key absence and owned-sender exit were recorded, with no retry, redirect following or separate recovery. Independent review and root checks match the saved counts and bindings. Acceptance remains open:18 query-preserving308s, six TRACE405 header mismatches, diagnostic metadata49 original /8 different /13 unobserved, raw-Host/provenance and two-hop non-exposure limits. Product403 shape is not handler provenance. No WAF, logs, further probes, Production or real-account transition was authorized or applied. See [actual results, evidence and next preparation scope](docs/rollout/auth-preview-baseline-result-2026-10-19.md). Existing Jay→Estimate remains first with Home/central policy/relay dependencies intact. The one-time approval is consumed; source S still retains the wildcard candidate.

# Earlier — 2026-10-19 protected Preview baseline ready for application approval

The bounded executor, header inputs, source/runtime freeze and separate fresh-approval key-recovery helper are prepared and independently reviewed. Two recovery integration/environment findings were corrected; no unresolved Critical/Important defect was demonstrated in the final reviewed sources. Saved control47/root21/sender24 and corrected recovery79 checks are distinguished from affected checks and ten new offline dormant/template checks. Actual credential consumption by this executor, key generation/revocation and hosted baseline178 remain unapproved and unexecuted. See [application, preservation/recovery and evidence](docs/rollout/auth-preview-baseline-readiness-2026-10-19.md). Existing Jay→Estimate remains first; Home/central policy/relay, real Auth/HTTPS and operational transition conditions remain open.

# Earlier — 2026-10-19 protected authentication Previews created

The approved dedicated Vercel CLI login and two frozen Preview creations completed. Both diagnostic-v2 and product-literal Previews were READY in the recorded scoped readbacks; existing Production and protection settings were unchanged. All178 loopback TLS wire cases passed and their saved evidence was independently checked. Hosted probes, protection-bypass credentials and operational authentication cutover remain unapplied. The current CLI cannot enforce the required one-attempt/no-redirect mutation transport; the protected HTTPS executor/header freeze remains unfinished. See [results, evidence and exact remaining conditions](docs/rollout/auth-preview-created-2026-10-19.md). The following sections are historical checkpoints; source S still retains the wildcard candidate.

# Status — 2026-10-17 Console account/language integration verified locally

**The existing UI0.7.1 production rollout remains complete and unchanged. The new authentication integration is implemented and locally verified in isolated worktrees; it has not been pushed, merged or deployed.** Site runtime source is `2b2835667792bb83af3fa959bdcc774e1ac49471`; Estimate is `72e22fc74bcc8db266c8b844fe852b914e4ec36a`; Jev is `2b3a31140e12ec88677942a8749b39a55af2503a`. Home received narrow authentication/logout corrections at `51482f6c16cf3fca33648990998378629574fcbb`.

All three retain the shared header/footer/account control. Integrated sessions, verified account display, guarded logout/account switching and save/recovery preservation are covered by current app tests. Site/Jev support ko/ja/en within each service; Estimate remains Japanese-only. Site logout outage recovery and late refresh/callback/return-state races were corrected. The owner confirmed Jay as the sole intended initial administrator and an explicit per-member service allow table; no real identity or grant was registered.

Site260 unit +5 built-Next invitation +2 shared-slot +56 frozen-browser checks pass. Estimate712 unit,62 smoke and608 actual-local Auth/DB pass; its initial full365 browser run and final affected-case reruns are distinguished in the report. Jev125 unit/46 browser/76 actual-local pass. Home339 scoped backend/911 frontend/6 actual-local/25 recovery-browser pass; its known whole-backend/type failures remain. The final frozen-site invitation chain passes20 actual-local cases. Owned554xx fixtures/previews are stopped after cleanup, preserving the volume and the historical553xx environment.

See [implementation and verification](docs/rollout/account-language-integration-2026-10-17.md), [exact source/artifact receipt](docs/rollout/evidence/account-language-integration-2026-10-17/summary.json), and [transition review](docs/rollout/account-language-transition-2026-10-17.md). Site artifacts embed synthetic public Auth settings and are local-verification-only. Home current-source/overlay reconciliation, an operational invitation runtime, hosted providers/callbacks/signup/SMTP, verified UUIDs and production HTTPS acceptance remain open. Automatic SSO, cross-service language synchronization and Estimate body translation are not assumed.

## Earlier UI deployment and handoff

# Status — 2026-10-17 account-control correction deployed

**Handoff:** The owner closed this UI rollout task and requested a new agent for right-hand login/account and language work. The [handoff prompt](docs/rollout/account-language-handoff-2026-10-17.md) maps the separately implemented Console authentication branches to the latest deployed UI. Console Tasks1–6 have recorded local implementation/verification; provider/operational conditions and Task7 transition remain open. The authentication candidates still use older UI0.4.0/0.2.0 and must be reconciled without reverting canonical header/account UI. Locale policy beyond current site/Jev ko/ja/en and Estimate ja-only remains to be defined. [Read-only handoff identity check](docs/rollout/evidence/account-language-handoff-2026-10-17.json) at2026-10-17T06:52:16.680Z matches all three production receipts. No new agent, test suite, authentication change or deployment was started for this handoff.

**naeil.dev, Estimate and Jev now serve UI0.7.1/contract1 and one canonical account/login/menu presentation.** Site PR11 merged as `ff37223`, Production7134744798; Estimate source `8c3e043`, release `8c3e0430293d-82280965179e`; Jev source `35dd474`, release `20261017T040900Z-ui071`. App authentication, locale support and Estimate save/logout guards remain consumer-owned.

PR CI passes85 units, package/site checks and380 browser cases with4 expected conditional skips; exact CI package bytes match the frozen archive. Consumer acceptance passes633 Estimate units,68 incumbent browser cases,9 frozen account cases and61 smoke checks; Jev69 units/27 frozen browser cases. Twelve matching Japanese authenticated presentation cases use actual app adapters with isolated/synthetic session data. Production acceptance separately passes56 anonymous login/frame conditions and exact public identities. Native transitions preserve current data/config and previous code; no live rollback was exercised.

See [correction outcome and limits](docs/rollout/account-correction-2026-10-17.md), [final receipt](docs/rollout/evidence/account-correction-2026-10-17/summary.json), [spec](docs/superpowers/specs/2026-10-17-shared-account-correction.md) and [plan](docs/superpowers/plans/2026-10-17-shared-account-correction.md). Home/Baby remain excluded. Protected production sessions, native AT/devices and real-provider OAuth remain unverified; standing unattended rollout stays disabled. No npm or hosted Storybook publication occurred. The duplicate merged-source CI is recorded separately and does not replace the successful identical-tree PR checks.

## Earlier three-service deployment

# Status — 2026-10-17 three-service deployment complete; standing rollout disabled

**naeil.dev, Estimate and Jev now serve canonical NaeilHeader/NaeilFooter, UI0.7.0/contract1.** Site Production7133974289 serves merge `b82f12d`; Estimate current is `cc4b6dee738e-fbed79a686e1`; Jev release is `20261017T024200Z-ui07`, source `7e1eb717`. Public acceptance passes280 independent-reference conditions: site248, Estimate8 and Jev24. Exact public artifact identities, provider/runtime bindings, assets/guards, complete render measurements and representative images are in [the deployment outcome](docs/rollout/deployment-2026-10-17.md) and [machine-readable receipt](docs/rollout/evidence/deployment-2026-10-17/summary.json).

Green PR CI and merged-source CI passed; the reviewed Git tree is preserved. Main executed independently reviewed one-time native transitions with fresh Estimate byte preservation and Jev current-code recovery capture. All47 rollout/verifier tests pass after correcting CI browser ordering and a Japanese/Latin font-subset verification race. A transient website connection timeout is retained separately from the successful31-route rerun.

Home and Baby are excluded. Protected production workflows, real-provider/OAuth, native-device/AT and live rollback/reboot remain unverified; isolated authenticated candidate evidence stays separate. Standing automatic rollout is disabled, authoritative DNS/unknown-service discovery is incomplete, and this task did not publish npm or hosted Storybook. The requested three-service deployment is complete; the wider unattended rollout objective is not. No user tabs were reloaded.

## Earlier four-service preparation checkpoint (scope superseded)

# Status — 2026-10-17 shared UI rollout scope correction

Local `feat/shared-ui-rollout` retains frozen unpublished UI0.7.0 source `3b13e95`, archive `f15f9a…`, reference `6c8511…`. The site, Estimate (`cc4b6de`), Home frontend (`c1bbb924`) and Jev (`7e1eb717`) now consume canonical header/footer in verified local candidates. Home operating frontend was independently reproduced; Jev source was recovered against its deployed manifest. Independent reference comparisons cover400 in-scope consumer conditions, with scopes and exact receipts in [verification](docs/rollout/verification.md).

Release coordination, exact identity/render/state checks and disabled platform/recovery bridges are implemented;45 automation/verifier tests pass. Jev's first isolated startup exposed inherited worktree dependencies masking a broken package. Those earlier results were retracted; the corrected sealed runtime passes fresh startup,20 browser tests and post-runtime integrity. Home's verified OpenSpec change is archived. Documentation commits remain separate from frozen app source.

**Production convergence remains incomplete.** Last verified naeil.dev/Storybook is0.6.0 at549c501; Estimate current remains0.5.0/b305c043; Jev installed0.2.0 and the Home original image is unchanged. No publication, push/merge, production activation, private dataset access or standing automation occurred. The [registry](docs/rollout/services.json) retains10 active surfaces/67 route-state entries plus one explicitly excluded historical service, incomplete DNS, unavailable/Access services, Home backend provenance and unconfigured deployment/verification gates. See [policy/automation](https://github.com/naeil-dev/naeil-ui/blob/archive/rollout-runner-20261118/docs/rollout/automation.md), [spec](docs/superpowers/specs/2026-10-16-shared-ui-rollout.md) and [remaining plan](docs/superpowers/plans/2026-10-16-shared-ui-rollout.md).

Owner correction on2026-10-17: Baby Dashboard at baby.naeil.dev is a different service and is withdrawn from this rollout. Its isolated local changes and earlier16-condition evidence are preserved as out-of-scope history, with no production change or deployment task. The earlier five-consumer/416-condition progress claim is corrected to four consumers/400 conditions.

## Earlier preparation checkpoint (superseded by recorded 0.6.0 publication)

# Status — 2026-10-15 shared whole header verified locally

The actual website header now has one optional React-only package composition, used directly by the site adapter and the estimate package consumer. Generic Navigation and old Next Nav APIs remain supported; no generated token changes. Shared units65/65, types, contrast, package/site builds, provisional clean packed React/Next and actual Storybook62/62 pass; full lint has0errors/1historical warning after excluding retained generated trace viewers. Sixteen matching JA/KO viewport/theme comparisons retain actual captures and no measured anchor differences over1px. [Verification and limits](docs/evidence/shared-naeil-header-2026-10-15/verification.md), [independent source/image review](docs/evidence/shared-naeil-header-2026-10-15/independent-review.md).

Owner explicitly authorized package publication, reviewed main integration and naeil.dev deployment. Final frozen archive/CI/registry/site/estimate runtime checks are still pending here; no external completion is claimed. [Contract](docs/superpowers/specs/2026-10-15-shared-naeil-header.md), [plan](docs/superpowers/plans/2026-10-15-shared-naeil-header.md).

## Historical status

# naeil-ui (Design System) — Status

> Status: Complete ✅
> 최종 업데이트: 2026-06-28

## 프로젝트 완료 요약
- **@naeil/ui@0.2.0** npm publish 완료
- 인증 시스템 Phase 1+2 완료, SSO 통합 완료
- Production hardening + a11y 검증 완료
- Vercel 프로덕션: https://naeil.dev
- GitHub: naeil-dev/naeil-ui (private)
- npm: https://www.npmjs.com/package/@naeil/ui

## 완료된 작업
- **Phase 1-6**: 컴포넌트 라이브러리, 테마, i18n, 3D hero scene
- **Phase 7**: axe-core a11y 검증 + InteractiveButton/Input props controls
- **Phase 8**: tsup build + npm 패키지 설정 + @naeil/ui@0.2.0 publish
- **M5-lite Storybook baseline**: local Storybook 10 설정, `Button`/`Card`/`Badge` stories, `pnpm run build:storybook` 검증
- **인증 시스템 Phase 1 (A04-A09)**: Supabase Auth — @supabase/ssr 쿠키, PKCE, proxy.ts 미들웨어, /login, /auth/callback, logout
- **인증 시스템 Phase 2 (A11-A16)**: Nav AuthSlot (동물아바타 해시), NavServerWrapper, 보호라우트
- **SSO 통합**: 쿠키 domain .naeil.dev (esg/work/line은 2026-10-24 퇴역, 로그인 복귀 허용 목록에서 제거)
- **리다이렉트 버그 수정**: Google 로그인 후 원래 페이지 복귀 (Jay 테스트 통과)
- **네비/풋터 production 버그 수정**: Tailwind 클래스 정상 동작 확인

## 기술 스택
- Next.js 16.1.6, next-intl 4.8.3, @supabase/ssr 0.9.0
- React 19, Tailwind CSS v4, Radix UI, React Three Fiber
- Vercel Hobby (무료), Supabase Free

## Supabase 설정
- Providers: Google OAuth, GitHub OAuth
- Site URL: https://naeil.dev
- Redirect URLs: naeil.dev/auth/callback (esg/work callback은 2026-10-23 제거)

## 디자인 결정
- 동물 아바타: user ID 해시로 결정적 배정 (coral/fish/jellyfish/turtle/whale/diver)
- Auth 위치: toolbarSlot 맨 오른쪽 [🌙] [EN] | [로그인/🐢]
- 중앙 로그인: 서비스(예: jev.naeil.dev) → naeil.dev/login → OAuth → 쿠키(.naeil.dev) → 복귀

## 참고
- Phase 3~4 (리포트 동기화 + UI)는 SA 프로젝트 범위 (~/Projects/sustainability-analyzer/)
