# Changelog

Current publication, hosted Docs and service adoption status live in [STATUS.md](https://github.com/naeil-dev/naeil-ui/blob/main/STATUS.md#current-state).

## 0.22.1 — next-intl peer range (unpublished candidate)

### Changed

- **Peer `next-intl` widens from exact `4.16.2` to `^4.16.2`.** Next services that already use a later 4.x (Co-STORM-Lab pins 4.16.3) now install the package without an npm peer conflict. It stays an optional peer, so the host application still provides the single copy shared with the package. The release checks a clean Next consumer with 4.16.2 and 4.16.3. No code, style or export change. See the [0.22.1 migration](docs/design/v2-migration.md#0221-consumer-migration).

## 0.22.0 — workspace screen layout (unpublished candidate)

### Added

- `NaeilServiceShell layout="workspace"` for tool screens with side-by-side panels (first consumer: deck's session screen). Main starts at the header's bottom and, from 768px, fills exactly the remaining viewport height with no page scroll; panels scroll on their own. The work area uses the full viewport width with the standard gutter (the header keeps its 1600px frame). No 48px page top, no 96px bottom and no footer (types accept only `footer={false}` with it; a JS/cast footer is ignored with a development warning). Below 768px the page scrolls and panels stack. From 768px the root shows the native scrollbar track (`overflow-y: scroll`) so the stable gutter matches scrolling pages and the header never shifts. The default `layout="page"` output is unchanged.
- `WorkspaceBar` (from `/naeil-shell`, `/naeil-locale/chrome` and the root components entry): work bar frame (default 52px, 16/25px semibold `h1`, optional actions); `.ui-workspace-bar`, `.ui-workspace-title`, `.ui-workspace-bar-actions` and `.ui-workspace-body` markup for server-rendered pages.
- Runtime conformance `--workspace <route>` (repeatable, comma-separated) swaps the page-rhythm assertions for workspace assertions (bar 44–64px, h1 16/25 or 20/29 weight 600, main from header bottom to viewport bottom, no page scroll at 1440, zero footers); `measureNaeilPage` adds `layout`, `mainTop`, `headerBottom`, `scrollHeight`, `workspaceBarCount`, `titleInWorkspaceBar` and `workspaceBarHeight`. Routes not listed must render the page layout.
- Storybook **Brand/NaeilServiceShell → Deck workspace** (outline, slide, chat).

### Fixed

- A literal `footer={false}` in JSX no longer fails type checking on either shell entry (a typed variable already worked).

See [workspace screens](docs/components/naeil-shell.md#workspace-screens-0220) and the [0.22.0 migration](docs/design/v2-migration.md#0220-consumer-migration).

## 0.21.0 — deck service id (unpublished candidate)

### Added

- Add the owned service id `deck` (`.naeil deck`, `https://deck.naeil.dev`): `NaeilServiceShell service="deck"`, standalone header/footer profiles, `naeilServiceName`/`naeilDocumentTitle`, conformance `--service deck`, and Storybook header/shell examples. naeil.dev's shared-login return already allows `https://deck.naeil.dev` (#91). Deck is not a Next locale service, so it has no `/naeil-locale` route registration, like Home. Other services need no change.
- Document mounting the shell as a React island in server-rendered pages, with the static and runtime conformance commands for that setup ([shell guide](docs/components/naeil-shell.md#server-rendered-pages-react-island-0210)).

### Changed since 0.20.0 (dependency updates merged to main)

- **Peer `next-intl` moves from exact 4.14.8 to exact 4.16.2** (#88). Next services that use `/naeil-locale/*` must install `next-intl@4.16.2` with this release; with 4.14.8 installed, npm reports a peer conflict and pnpm warns. React-only `/naeil-shell` consumers are unaffected.
- Runtime dependency `lucide-react` moves from `^0.575.0` to `^1.79.0`, and `@formatjs/icu-messageformat-parser` 3.5.1 → 3.5.23 (#84). Every icon the package imports still exists in 1.x (type check passes); a consumer that also imports `lucide-react` 0.x gets a second copy until it upgrades.
- `fonts.css`: Noto Sans JP variable 5.3.0 → 5.3.1 font files, and the Japanese Latin Extended `unicode-range` widens from `U+20AD-20C0` to `U+20AD-20C4` (#84). Pretendard is unchanged.
- Build tooling only (no API change): Style Dictionary 5 with the previous CSS length/duration transforms preserved (generated `theme.css` unchanged), tsup 9, React 19.3.1 for development, Storybook 10.6.9, Playwright 1.66.0.

## 0.20.0 — deprecated API removal (unpublished candidate)

### Removed

- Remove legacy Next/next-intl `Nav`/`NavProps` and `Footer`/`FooterProps` from root and `components/index`, plus `components/nav` and `components/footer`. Use `NaeilServiceShell` + root `NaeilThemeProvider` for owned-service frames, or retained `Navigation`/`SiteFooter` for generic composition. Standalone header/footer/account APIs remain supported.
- Remove shell `header.authSlot` on `/naeil-shell` and `/naeil-locale/chrome`; pass session, busy state and guarded callbacks through `account`. Standalone `NaeilHeader.authSlot` and the shell's internal header slot stay supported. The four owned-service code snapshots already use shell/account and need no source migration for these removals; see [0.20.0 consumer migration](docs/design/v2-migration.md#0200-consumer-migration).
- Delete the permanently retired cc, sa, pkm and baby-agent site pages, their ProjectLayout/WorkflowDiagram helpers and 66 retired message leaves per locale. Keep redirects, assets, live invitation messages and other live translations.
- Delete six stale planning files: `blog-plan.md`, `blog-spec.md`, `blog-tasks.md`, `docs/plan-auth.md`, `docs/plan-production-hardening.md`, `docs/plan.md`.
- Remove the unused `shadcn` development dependency and its unreachable lockfile entries, without upgrading retained packages. Existing primitives, copied-code notices and manual CLI configuration remain.

## 0.19.1 — conformance grid measurement (unpublished candidate)

- Runtime conformance measures every child that shares the lowest box bottom (stretched grid/flex items) and uses the lowest content among them. It previously descended only into the first item, so a shorter left card hid taller right-card content (storm experts page at 768px: 103px instead of the real 96px content→footer gap). Found by the storm 30-condition deployment check on 2026-11-19. No rendering change.

## 0.19.0 — storm service id (unpublished candidate)

- Runtime conformance treats a native `<summary>` as one control boundary, like `button`. A 44px flex disclosure control whose label sits in a child span was measured from the span (105.5px instead of the real 96px content→footer gap), so services adopting a shared disclosure markup failed the page-rhythm check. Found by the storm deployment gate on 2026-11-19.
- Add the owned service id `storm` (`.naeil storm`, `https://storm.naeil.dev`), replacing `abstorm` after the 2026-11-19 rename. `storm` has the same registered locale routes, shell/header/footer profile, login-return allowance and conformance `--service` value. `abstorm` stays valid during the move; no other service changes.

## 0.18.2 — narrow full footer (unpublished candidate)

- Full `NaeilFooter`/`SiteFooter`: below a 26rem frame (320–390px phones in every locale, including Japanese at 390px) the brand row spans the width and Navigation/Social sit together below it, instead of the last group wrapping alone. Wider layouts (≥480px viewport, including 768/1440) render identical boxes; props, headings and link names are unchanged.
- Deprecate the legacy Next/next-intl `Nav`/`Footer` adapters in JSDoc and once-only development warnings; use `NaeilServiceShell` for owned services or `Navigation`/`SiteFooter` for other products. Align shell `header.authSlot` guidance/warnings around `account`. Removal target: next minor that removes deprecated APIs, with notice; no date/version is chosen. Rendering, types and public exports stay compatible.
- Preserve the `/ui` client boundary while re-exporting separate existing modules so unrelated initializers can be pruned. Packed Button-only JS gzip: webpack 204,641 → 182,482 B; Turbopack 215,814 → 184,262 B; Vite 75,432 → 70,794 B. Full-shell JS gzip: webpack 239,688 → 236,280 B; Turbopack 246,887 → 241,315 B; Vite 129,624 → 125,867 B. CSS entrypoints, export map and deep server helpers are unchanged.

- Localize the generic `LocaleSwitcher` accessible name for Korean, Japanese and English using the shared messages; retain existing props and the English fallback for other locale codes.
- Make rollout CLI `--help`, `-h` and no-argument invocations print usage successfully without reading configuration or touching state/locks.

## 0.18.1 — first painted background (unpublished candidate)

- **0.18.0 introduced a wrong pre-content CSS background frame in Estimate's measured upgrade**, while first contentful paint stayed correct (its 0.17.0 baseline passed). The stricter packed fixture also exposes a 0.17.0 body-script timing window; package-wide introduction is not established. 0.18.1 removes that frame through the explicit head bootstrap: server-safe `NaeilThemeScript` and `naeilThemeBootstrap` from `@naeil/ui/theme-bootstrap`. Next puts the script in root head outside Suspense; Vite injects it before styles/modules. Keep the root provider. A version bump alone cannot guarantee pre-content paint timing; see the [migration](docs/design/v2-migration.md#0181-consumer-migration).
- The provider fallback now resolves cookie/local/default and applies class/color scheme within its first script, instead of only seeding storage for a second script. Cookie validation, scope, explicit-choice-only writes, Home isolation and storage-denied dark default are preserved.
- Add packed production streaming Next webpack/Turbopack and React/Vite regression coverage: Chromium compositor PNG frames include blank backgrounds; Firefox/WebKit use explicitly narrower raster checkpoints. The site's root head uses the shared bootstrap. RAF/DOM observations alone are not first-paint proof.

## 0.18.0 — shared theme preference

- `NaeilThemeProvider` reads the strictly validated `naeil_theme_v1` preference before next-themes hydration; the provider-only paint claim is corrected by 0.18.1 above. A cookie wins over per-origin `theme` storage; without it, remembered local values and the dark default remain unchanged. Only explicit shared-control light/dark/system choices write the one-year first-party cookie. HTTPS naeil.dev sites share Domain=naeil.dev; other hosts use host-only cookies, including Home's separate private-network host. No cross-domain live synchronization is added. Cookie/storage denial preserves local persistence/dark default respectively. Nested providers reuse the root.
- Runtime conformance reports non-empty footer meta inside owned-service shells. Owned services leave the row empty; public `meta` props and standalone/generic rendering remain compatible. `measureNaeilPage` exposes `footerMetaTexts` for this check. Fresh-default runtime contexts strip only theme preference state; supplied-state live comparisons record rendered themes and count mismatches between naeil.dev-domain sites.
- The 0.18.0 migration kept root shared providers/controls and removed non-empty owned footer meta. Use the 0.18.1 head integration for the first painted background. See the [migration checklist](docs/design/v2-migration.md#0180-consumer-migration). Package metadata, generated release entry and fixture pins move together. Publication and service adoption are recorded in STATUS.md; frozen preparation snapshots remain unchanged.

## 0.17.0 — screen frame contract

- `NaeilServiceShell` owns one `.ui-service-shell[data-naeil-shell]` around skip link/header/main/footer, with a token-generated `100dvh` minimum and a growing main. Short screens end at the viewport bottom; long content retains the 96px footer gap; recorded `footer={false}` screens still fill the viewport. naeil.dev uses the same frame through the additive `service="main"` catalog profile (Projects/Blog, no service suffix). Landing artwork remains site-owned and spans the shell independently of the content cap.
- Add `@naeil/ui/fonts.css`: one stylesheet with Pretendard Variable and variable Noto Sans JP, package-local unchanged WOFF2 build assets and OFL notices. No consumer font installation or resolver aliases are needed. A Latin-only Pretendard face leads Japanese body/chrome/locale-menu stacks; kana, kanji and Japanese punctuation remain Noto Sans JP. Variable Noto replaces four site weight stylesheets (127,688 → 31,249 gzip bytes for the source Noto definitions); Korean-only pages request no Japanese font files.
- Generate canonical chrome typography from tokens while preserving rendered exceptions: sheet 20/28, menu/control 16/24, account metadata 14/20 and supporting/footer 14/21.875. Shared component CSS now supplies semantic body colours, the font stack and 16/25 text for both globals and split imports. Generic split consumers gain these defaults (previously commonly 16/24); explicit consumer styles continue to win over the low-specificity base layer. Generic/legacy component APIs remain available.
- Locale fallback HTML receives generated dark colours, shared font stacks and its existing home links. naeil.dev adds localized framed not-found content for ko/ja/en, including missing blog posts and a return link.
- Re-capture the chrome baseline with `scripts/capture-chrome-baseline.ts --fixtures` against the checksum-verified 0.16.0 archive. Across 12 locale/width/length pairs, normalized DOM differs only by the new frame element. Korean/English chrome metrics/styles are unchanged within the existing 0.01px geometry tolerance. Japanese raw differences are font-family and the resulting Latin text geometry; after applying only the approved D2 policy outside the historical fixture, all chrome differences are zero. Existing frozen releases, tags and brand directories are unchanged.

- Runtime conformance now checks short-page viewport fill with at least a 96px content/footer gap, exact long-page rhythm, no-footer main fill, one shell frame and body 16/25px. Reusable measurements expose frame/viewport/footer/body metrics and explicitly unmeasured rendered fonts; the Chromium CLI adds CDP font evidence separately from numeric pass/fail.
- Narrow static conformance to reachable shell import/usage and explicit account input. Remove presentation, theme, CSS, service-literal, metadata/icon/title and Vite-base heuristics; static PASS establishes adoption only. Consumers must retain type checks, runtime routes and live comparison.
- The site's OAuth buttons use the tested shared flow lock, with real callback duplicate-submit and recovery tests. Built-site locale journeys run in verification CI with a freshly packed package, and WebKit Japanese shared-default cases are enabled with the packaged font harness.

- Required consumer migration: import `@naeil/ui/fonts.css`, remove app-owned Pretendard/Noto dependencies/imports, body background/colour/font/line-height rules and viewport-fill/sticky-footer workarounds. Use each service's own id; `service="main"` is for naeil.dev only. WOFF2 assets increase the package to approximately 9.9 MB unpacked. See the [short four-service migration checklist](docs/design/v2-migration.md#0170-required-consumer-migration).
- Remove unsupported `asChild` from the public types of Checkbox, Switch, SelectTrigger/Content/Item, DialogContent, SheetContent and DropdownMenuCheckboxItem/RadioItem/SubTrigger. Their wrappers own multiple children; migrate callers to the supported component structure. Button and supported trigger composition retain `asChild`.
- Runtime conformance uses a 10-minute overall budget and 15-second step limits; `--header` values are scoped to the configured origin, including redirects. Service auto-merge policy is patch-only; a 0.x minor may require consumer changes and manual migration review. Service automation changes follow separately.

Publication, live service comparison and deployment require their own approval and acceptance; see [STATUS.md](https://github.com/naeil-dev/naeil-ui/blob/main/STATUS.md#current-state).

## 0.16.0 — shell-owned login and account control (published 2026-11-15)

Published to `latest` through owner-approved protected trusted publishing on 2026-11-15; registry bytes match the frozen archive. See [publication receipts](docs/package-release.md#publication-receipts) and [service adoption](docs/package-release.md#0160-service-adoption--2026-11-15). Hosted 0.16.0 Docs completed in [run 43650333623](https://github.com/naeil-dev/naeil-ui/actions/runs/43650333623), reviewed source `09f4f97`; frozen preparation files remain unchanged.

- Add optional `NaeilServiceShell.account: NaeilHeaderAccount` to standalone `/naeil-shell` and provider-backed `/naeil-locale/chrome`, with the type exported from both. The shell renders the existing localized account control using the shared Link and header desktop/mobile composition; consumers retain session state, busy/request locks and guarded logout callbacks.
- Signed-out login links are hidden only when loginHref is a same-app relative route and its URL pathname matches currentHref (query/hash ignored); absolute and protocol-relative login URLs never hide the control; missing currentHref keeps login, and signed-in menus remain. Account takes precedence over deprecated header.authSlot with a once-only development warning. Omitting account preserves the 0.15.0 component behavior; standalone header APIs remain unchanged.
- Static conformance requires explicit account= on every shell and rejects header.authSlot, including same-file variables/object spreads. Runtime measurements expose accountCount for all markers inside the header regardless of visibility; 1440px checks require at least one, with repeatable/comma-list --no-account exact-route exceptions for recorded login pages.
- Update application starter, shell/design/agent guidance, Storybook, packed React/Next SSR consumers and unit/type/browser fixtures for signed-in/out, login suppression, precedence, route guards and CI pass/fail paths. Frozen B1 remains unchanged.

Additive minor; chrome contract 1 remains unchanged. Package metadata, generated `/release` and React/Next fixture pins are 0.16.0. Publication, source tag/Release, hosted Docs and service adoption have separate receipts.

## 0.15.0 — shared page rhythm, service shell and conformance (published 2026-11-14)

Published to `latest` through owner-approved protected trusted publishing on 2026-11-14; registry bytes match the frozen archive. See [publication receipts](docs/package-release.md#publication-receipts) and [service adoption](docs/package-release.md#0150-service-adoption--2026-11-14); hosted 0.15.0 Docs completed in run `43602056254` for reviewed source `85b1461` after rerunning a flaky WebKit job. Frozen preparation files remain unchanged. The full-scope source `0c952a1` supersedes the withdrawn page-rhythm-only freeze (`37187a5`/`70c8222`, withdrawn in `fcf819c`).

- Page rhythm: add `ui.page-top` 48px, `ui.page-title-gap` 12px, `ui.page-header-gap` 32px and `ui.page-bottom` 96px; `.ui-app-main` supplies fixed-header clearance and vertical spacing. `PageHeader` supplies title/description/actions/titleId and shared classes, keeps the title first on narrow screens, wraps actions and removes its content gap when it is the final child. Existing `PageTitle`, classes and prior token values remain available.
- Shell: add React-only `@naeil/ui/naeil-shell` with strict `NaeilServiceShell`, `NaeilThemeProvider`, `PageHeader`, service/title helpers, `naeilIcons`, and `measureNaeilPage`/`NaeilPageMeasurements`. Provider-backed `/naeil-locale/chrome` reuses selected messages. The shell owns localized skip-to-main, canonical service header, focusable `main#main`, gutters/page rhythm and full footer; shared Link/guards preserve consumer routing/save decisions. Its header exposes the nine documented menu/routing/account/locale/mobile inputs, including navigation labels. Footer inputs are meta/resolveHref or recorded `footer={false}` screens. Unknown services throw; forbidden root/nested overrides and spreads are type-rejected, and runtime casts are ignored with development warnings once per prop. Public JSX wrapper spreads remain supported.
- Theme and icons: children-only `NaeilThemeProvider` fixes class-based dark-default policy, remembered `theme` storage, system support and transition behavior; naeil.dev adopts it while retaining its no-service catalog header/footer. Generated server-safe `naeilIcons` from `/naeil-locale` records brand 1.1.1 root-file SHA-256 and ICO/SVG/apple declarations; `build:brand`/`check:brand` generate/verify library and CLI data against immutable kit bytes. The kit remains outside npm.
- Static CI: ship the plain Node ESM `naeil-ui-conformance` bin with no static-mode dependencies: `--service <id> --framework next|vite --app <dir>` (and `--help`). Check entry-reachable service shells/shared CSS, theme-provider policy, main/chrome/page/token/global-font overrides, icon bytes/declarations and route titles. Follow relative/path imports, parent tsconfig/jsconfig baseUrl/paths and exported Next metadata/helpers; reject unresolved identity with review-needed diagnostics. Preserve alias/object/spread checks while permitting styled PageHeader descendants, product forcedTheme data, scoped article selectors, canonical-byte icon aliases and unreferenced nested historical/product assets. Every line-scoped `naeil-conformance-ignore <rule>: <reason>` is reported; static reachability is not proof of execution.
- Runtime CI: `--service <id> --url <origin> --routes /a,/b` resolves consumer-installed Playwright (`--app <consumer-dir>` selects its project). `--no-footer /login` records exact listed-route footer exceptions; `--storage-state <file>` retains authentication while stripping only stored theme from fresh contexts. Repeatable `--header name:value`, `--expect-status /unknown=404`, `--allow-redirect /old=/new` and `--wait-for /route=<selector>` control request headers, exact final statuses, recorded same-origin route redirects and page readiness. Four fresh desktop/mobile × OS light/dark contexts verify main/header/footer identity, title suffix, same-origin icon/SVG preference, 16px body/dark default, 48/12/32/96px rhythm and 32/42/600 title metrics. Measure after load/network idle/no busy main/optional selector; find the final visible content edge through transparent wrappers, stop at painted/clipped/terminal boxes and ignore hidden/closed-details/script/out-of-flow content. Geometry, status and final origin/path failures remain failures; exit 0 passes, 1 reports violations/navigation/argument failures, and missing consumer Playwright exits 2. Runtime checks cover only the supplied routes and do not apply static ignore comments.
- naeil.dev and guidance: content pages adopt the shared frame/gutters/page-header spacing with mobile title-first ordering; DESIGN.md requires shared shell/theme/base text/favicon policy for owned services. Application, locale, migration and shell guides document the contract and static/runtime CI. Existing standalone header/footer and generic/legacy adapters remain available for compatibility.
- Verification support: packed standalone React SSR, provider-backed Next RSC, standalone Next SSR under webpack/Turbopack, icon/title imports and installed CLI execution; four service shell stories and shell/runtime/conformance browser fixtures, including authenticated/error/redirect/settled-page and visible-content measurements. Frozen B1 chrome remains unchanged. Artwork checks retry only HTTP 403 (three attempts, honoring Retry-After); frame checks await the actual dynamic stylesheet before baseline measurement.

Additive minor; chrome contract 1 remains unchanged. Package publication, service adoption, source tag/Release, hosted Docs and deployment require separate actions/receipts.

## 0.14.0 — owned-service identity and footer (published 2026-11-13)

Published to `latest` through protected trusted publishing; registry bytes verified on 2026-11-13. See [publication and service adoption receipts](docs/package-release.md#publication-receipts); frozen preparation files remain unchanged.

Implements the 2026-11-13 owner decision: owned-service tab titles `Page — .naeil <service>`, one shared `.naeil` favicon, and one shared full footer. Additive; omitting the new options keeps existing output, including B1 chrome comparisons.

- Identity: `naeilServiceName(service?)` and `naeilDocumentTitle(service?, page?)` from server-safe `/naeil-locale`, plus client entries `/naeil-header` and `/naeil-locale/chrome`. `localeMetadata` derives the service name from the service id when `serviceName` is omitted; `serviceName` is deprecated and still honored when passed.
- Footer: `NaeilFooter` accepts `service` (`NaeilServiceFooterProps`): always `full`, `.naeil` brand only, and only `locale`/`resolveHref`/`Link`/`onNavigate`/`meta`. Other props are rejected by type and ignored at runtime with development-only warnings. Invalid runtime ids fall back to the legacy profile.
- Locale error documents: title `<message> — .naeil <service>` (`.naeil` for main) and `<link rel="icon" href="/icon.svg">` for every service (previously `abstorm`/`Jev`/`AB Estimate` names and per-service icons).
- Docs: DESIGN.md Browser identity, migration guide favicon mapping (brand kit 1.1.1 → Next `app/favicon.ico`, `app/icon.svg`, `app/apple-icon.png`), footer/header/locale/application-layout guides.

Compatibility: no public export is removed. Services that keep passing `serviceName` keep their current titles until they remove it; owned services remove it in their adoption PRs. Error-document titles and icon links change for every locale service: serve the brand-kit `/icon.svg` before deploying 0.14.0 (Estimate previously served only `/favicon.svg`; AB Storm and Jev served none). Owned services adopt 0.14.0 through their identity PRs, not a bare dependency bump.

## 0.13.1 — publication and auto-update policy (published 2026-11-13 JST)

Published to `latest` through protected trusted publishing; registry bytes verified on 2026-11-13 JST. See [publication receipts](docs/package-release.md#publication-receipts); the frozen preparation receipt remains unchanged. The preparation notes below retain their original scope. Docs-only patch to exercise the protected npm publishing workflow and the services' auto-update flow. Since frozen 0.13.0 source `08ee159`, the only package-shipped change on main is `docs/package-release.md` from #50: same-major consumer updates, a new major for public API/header-contract breaks (including 1.0.0 for a header break while on 0.x), and protected exact-archive publication guidance.

- Component code, public APIs, header markup/geometry, styles, dependencies and chrome contract 1 are unchanged.
- Package metadata, generated `/release`, React/Next fixture versions and maintained guidance move to 0.13.1. The owner approved publication directly to `latest` for Dependabot visibility; `next` stays 0.13.0 unless separately moved. Publication, environment approval, source tag/Release and manual service deployments remain separate actions.

## 0.13.0 — design-system audit fixes and owned-service headers (published 2026-11-12)

Published to `next` on 2026-11-12; registry bytes matched the frozen archive on 2026-11-13 JST. The preparation notes below retain their original scope. Includes PR #47 (design-system audit fixes, based on the 2026-11-12 audit b17a015) and PR #48 (owned-service header profiles). Public imports, exports, types and consumer `className` overrides are preserved; changed defaults are listed under compatibility.

- Header: add opt-in `service`, `NaeilService`, `NaeilServiceHeaderProps` and readonly `naeilServices` through standalone/provider chrome entries. The DS owns lowercase service branding, product-only tabs and canonical toolbar; toolbar-only mobile sheets omit empty navigation and restore visible toolbar focus on desktop crossing. Generic Navigation exposes opt-in `omitEmptyNavigation` (default false preserves B1). Keep `NaeilHeaderProps` as the extensible legacy interface; service-first/legacy-last component overloads preserve inferred legacy props. Invalid runtime service ids fall back to the legacy profile with a development-only warning; the warning guard tolerates absent `process`. Add four service stories and matching browser contracts.
- Locale runtime: protocol-hook request-header deletions and replacements are preserved instead of restoring incoming headers (security hardening). Literal backslashes in query/fragment no longer invalidate a registered route (path backslashes still 404). A late commit after a transition timeout clears the error, `retry()` replays the latest failed request and clears an already-satisfied one. Encoded spellings of every reserved protocol segment, including service `protocolPrefixes`, are rejected. `/favicon.svg` passes as a public file; the matcher/public-file contract is documented.
- `@naeil/ui/utils` is safe to call from React Server Components. `buttonVariants`/`badgeVariants` stay on the client `/ui` barrel; call them on the server through `@naeil/ui/components/ui/button` and `/badge`. Packed Next consumers are now built with both webpack and Turbopack, including a Server Component page.
- `Button` with `aria-pressed="true"` shows a token-based pressed indicator in every variant.
- `DialogContent` caps its height to the viewport and scrolls; Toaster dismiss and action controls get 44px hit areas; Toaster follows a forced next-themes theme.
- `dark:` utilities follow the same OS-dark / `.dark` / root `.light` conditions as the theme tokens.
- Typography roles carry the DESIGN.md line heights through generated `--text-*--line-height` tokens. The contrast gate checks rendered opacity/state combinations (98 pairs), and the token test compares generated CSS with the committed file without rewriting it.
- Docs: README and guides no longer pin stale release states; Storybook guide links follow the built version tag; the `/naeil-locale` runtime is linked from entry docs and agent guidance; production login topology was removed from the shipped application-layout guide.
- Removed: the unused `tw-animate-css` runtime dependency and its `globals.css` import (kept as a devDependency only so frozen 0.7.x rollout fixtures still render); unreachable site components (hero scene, cursor, accent picker, site controls) with their three.js devDependencies; dead `src/lib/axe.ts`, `src/types/i18n.d.ts`, unused one-off scripts and `.prettierrc`. The npm package ships only the license notices the package needs (178 → 172 files).
- CI: `forbidOnly` on CI, no reuse of a stale local Storybook server, and 40-minute browser/package job limits.
- Release preparation: package metadata, generated `/release` and clean React/Next fixture versions move to 0.13.0. Publish only the reviewed frozen archive to `next`; preserve `latest=0.12.0` unless separately approved. Chrome contract 1 is unchanged: service profiles are opt-in and legacy header output is preserved. Publication, tag/Release, hosted Docs and consumer adoption remain separate maintainer actions.

Compatibility:
- Omitting `service` preserves legacy header output and overrides. `statusSlot`, `brandSuffix`, `brandSlot`, `toolbarSlot`, `subNav` and `brandLinkComponent` are deprecated for owned services, retained for compatibility. The opt-in service branch rejects brand/catalog/style escape hatches and ignores cast/JavaScript attempts with development-only warnings once per prop; root chrome markers are protected.
- Visual defaults changed: pressed Buttons; generated line heights for every type size used by the roles (`text-xs` 13/20, `text-sm` 14/22, `text-base` 16/25, `text-xl` 20/29, `text-3xl` 32/42), which also applies to consumer text without an explicit `leading-*` (explicit `leading-*` still wins); Card/Dialog/Page titles follow those roles; `DialogContent` caps its height and scrolls, so its close button scrolls with the content and non-portaled popups inside a dialog are clipped (portaled Radix popups are not); `dark:` utilities under OS dark without a theme class. Opt-outs are in the component guides.
- Apps that used tw-animate-css utilities (`animate-in`, `fade-in`, ...) only through `@naeil/ui/globals.css` must add `tw-animate-css` themselves. No owned service does (checked AB Storm, Estimate, Home, Persona, Jev).
- Package-internal Storybook tooling notices are no longer in the npm archive; they stay in the repository and the Docs preview.

## 0.12.0 — shared UI refinements and Sheet (published 2026-11-10)

Published to npm with dist-tag `next` on 2026-11-10 and promoted to `latest` on 2026-11-11. Frozen source/tag `v0.12.0`: `e03af076b725d742c4b319aca5ebb2379e2f0258`; archive SHA-256 `7f5f01407c576e3c5fa956cf76ebfb3a8ef59b58619de99da68351974aca721b` (178 files). See the [receipt](https://github.com/naeil-dev/naeil-ui/blob/main/docs/releases/0.12.0/README.md). The publication plan below is the preparation-time record.

- Add public `Sheet` primitives through `@naeil/ui/ui` and `@naeil/ui/components/ui/sheet`, using the existing Radix dialog behavior.
- Add optional `closeLabel` to `DialogContent` and `DialogFooter`; existing English defaults remain unchanged.
- Clarify error feedback versus destructive actions and test the documented error contrast. Application starters use NaeilFooter's default `full` variant; compact footer link groups align to the top unless the consumer supplies an `items-*` container override.
- Add `ui.width-workflow` (896px) and `data-ui-layout="workflow"` for workflow content within the existing application frame. Retain the locale service registration proposal as documentation only.
- Additive minor API candidate from PR #42 (`0d1cb08`) and PR #43 (`047de96`). Publish the frozen archive to `next`, preserve `latest` (0.7.2) unless separately approved, and tag the frozen source as `v0.12.0`. Promotion of 0.11.0 remains a separate owner action; publication, consumer adoption and hosted Docs are separate.

## 0.11.0 — AB Storm locale registration (published 2026-11-08)

Published to npm with dist-tag `next` on 2026-11-08 and promoted to `latest` on 2026-11-11 before 0.12.0. See the [receipt](https://github.com/naeil-dev/naeil-ui/blob/main/docs/releases/0.11.0/README.md).

- Add the exact owned `abstorm` origin and five protected UI routes to the opt-in locale runtime, with English, Korean and Japanese paths. Keep auth/API/health endpoints outside localized UI routing.
- Render localized fail-closed documents with the app’s `abstorm` identity; no favicon is declared by the current app.
- Fix generated locale declarations: JSON imports previously left variable initializers in `.d.ts` output and failed installed-consumer TypeScript checks with library checking enabled. Normalize only those declarations to ambient JSON types; runtime imports and message loading remain unchanged. Clean packed-consumer tests now import the locale API and run `tsc` without `skipLibCheck`.
- Additive public API release; existing services, default chrome/footer catalogs, messages and chrome contract 1 remain unchanged. Publish the reviewed exact archive to `next`; package publication and consumer adoption remain separate.

## 0.10.0 — shared language runtime (published 2026-11-04)

Published to npm with dist-tag `next` on 2026-11-04 (`latest` then remained 0.7.2). Source/tag `455f2f9aedb108606af2f429c18281260eafd2dd`; archive SHA-256 `a4a1e312f2f608358a10f9019c248af37a8172bb116d3bc506144442cb963fb4` (175 files).

- Add opt-in `naeil-locale` root, client, server, messages, checker and chrome entries for the owned Next applications. English uses unprefixed paths; Korean/Japanese use `/ko` and `/ja`. Strict route/protocol parsing, legacy receiving aliases, selected JSON loading, ICU validation and committed-intent preference writes share one implementation.
- Keep the transition controller above locale layouts, restore stable focus, and share document-departure protection. Consumers retain business/session state, data authorization and logical-navigation guards.
- Move canonical header/footer/account copy to one JSON source. Existing React-only imports keep standalone locale props and public overrides; the opt-in chrome entry uses the selected provider dictionary. Generic Navigation/SiteFooter and legacy Nav/Footer routing APIs remain unchanged.
- Validate all three Next consumers with exact next-intl4.14.8. Publication, receiver deployment, cross-service sending and hosted Docs have separate receipts; see [the integration guide](docs/components/naeil-locale.md).

## 0.9.0 — page-root scrollbar reservation

- Reserve one classic scrollbar gutter at the document root through both package CSS paths; overlay scrollbars reserve no space. The root `data-naeil-scrollbar-gutter="auto"` opt-out disables reservation and shared lock correction together.
- Remove duplicate Radix body margin/gap compensation under the reserved root without changing scroll prevention, modal focus or cleanup. Preserve all frame, typography and spacing tokens.
- Document the existing Japanese 320px classic signed-out login toolbar wrap, repair comparison capture ordering and verify real clean React/Next CSS consumers against frozen 0.8.0. See the [adopted acceptance contract](https://github.com/naeil-dev/naeil-ui/blob/434b7d07235316097ca3a55265ee02c1422b0cfd/docs/superpowers/specs/2026-10-29-page-root-scrollbar-gutter.md). Publication, tags, main/site merge and consumer deployments require separate approval.

## 0.8.0 — canonical Home chrome (published 2026-10-28)

Published to npm with dist-tag `next`; `latest` remained 0.7.2 at the 2026-10-29 verification. Frozen source/tag: `3f708e27d05212af7f7a5be769f13f871e8d10c7`; archive SHA-256: `6feb5a8cd50265ace584a0855432683b4127119377e08235282eaebd27081084` (139 files). Hosted Docs and service deployments require separate receipts; see the [release policy](docs/package-release.md#publication-and-deployment).

- Add `appNavigation`, `brandSuffix` and `statusSlot` for complete owned-service header compositions, plus controlled/observer mobile-sheet state on NaeilHeader and Navigation.
- Isolate canonical chrome typography from host styles and preserve mobile account/confirmation focus handoffs. Keep existing imports, slots, default catalog and consumer routing/save guards.
- Retain chrome contract version 1 and verify the Home Workspace/LoginGate profiles against the canonical 0.7.2 baseline. See [NaeilHeader](docs/components/naeil-header.md) for API and compatibility limits.

## 0.7.2 — retired project catalog (published)

Published to npm; `latest=0.7.2` at the 2026-10-29 verification. Source/tag: `40a3928e24cd2f0141be3e605eed0a75260938fd`. Registry, hosted Docs and service activation remain separate receipts.

- Narrow the canonical `NaeilHeader` project catalog to naeil-ui. Content Collector, PKM, Sustainability Analyzer and Baby Agent are retired from naeil.dev; their site pages move to `src/app/_archive/` and old URLs temporarily redirect to the project list. The project menu uses one column for a single entry. `projects`, `translations` and `currentProjectKey` overrides are unchanged.
- Release class `dom`: the standing worker adopts it only through an owner-approved `reviewedMigration` of this exact release; ordinary fix-only patches are unaffected.

## 0.7.1 — canonical service chrome (published 2026-10-23)

Published to npm at `2026-10-23T01:14:11.387Z`; `latest` was verified as `0.7.1`. This first published 0.7.x release includes the unpublished 0.7.0 scope below. Frozen package source and tag `v0.7.1`: `32108fd8e1cb1db6dae24a09f3ca72ac9a91f618`; archive SHA-256: `ecd656c595fd63516417eef58a5e2624d1f1bf928ba0465761292d05502ab3f8`. Independent download and fresh React/Next registry consumers matched the archive and all 139 files, with types, production builds and browser checks passing. Hosted Docs and standing activation require separate receipts; see the [release policy](docs/package-release.md#publication-and-deployment).

- Add canonical `NaeilHeaderAccountControl` for shared login/account/logout presentation while consumers retain session and save guards.
- Include React-only `NaeilFooter`, canonical full/compact destinations, save-navigation interception and server-safe `/release` package/contract identity from the unpublished 0.7.0 candidate.
- Preserve existing header slots and imports; include authenticated menu/busy/failure coverage and packed consumer checks.
- Preserve the approved 1600px/clamp frame, generic Navigation/SiteFooter and legacy Nav/Footer APIs. Bundled guides retain their frozen preparation snapshot; maintained guides and hosted Docs use a separately reviewed source.

## 0.7.0 — unpublished candidate

- Add React-only canonical NaeilFooter with full/compact content, localized destinations and save-navigation adapters. Preserve generic and Next Footer overrides.
- Add SiteFooter onNavigate for every group link including native external anchors.
- Add package/chrome-contract identity, independent rendered release references and fail-closed service rollout verification.
- Keep approved 1600px/clamp frame and purpose-specific content widths unchanged.


## 0.6.0 — shared application frame (2026-10-16)

- Align Navigation, SiteFooter, NaeilHeader and preserved Nav/Footer adapters with a shared 1600px maximum outer frame and responsive `clamp(16px, 2.4vw, 40px)` gutters. Add `ui-app-frame` for main composition; retain explicit classes and product token overrides.
- Increase the list content cap from 1200px to 1600px within available frame space. Reading/settings remain 640px and short forms 480px. Remove prior `max-w-7xl` or `px-6` frame overrides when adopting defaults.
- Add application-layout and consumer-agent guidance for shared header/footer selection; synchronize the standalone React example with the matching 0.6.0 archive. Existing external consumers require their own upgrades and adapter migrations.

Archive identity, registry publication and hosted deployment outcomes are recorded in the [0.6.0 release](https://github.com/naeil-dev/naeil-ui/releases/tag/v0.6.0). External application upgrades remain separate.

## 0.5.0 — shared whole header (2026-10-15)

- Add optional React-only NaeilHeader with the actual site catalog, controls, toolbar, fixed frame and responsive behavior. Site adapters consume the same module; preserve existing public compatibility imports/props.
- Include previously unpublished shared Navigation/SiteFooter and their styles. Generic /ui remains separate from the branded catalog. Official artwork remains URL-referenced, with no new redistribution claim.
- Packed React/Next, actual Storybook, site and estimate integration evidence is recorded separately; registry/site/Docs execution and exact release identities are recorded in the dated release evidence.


## 0.4.0 — brand 1.1.1 integration (2026-10-11)

Published to npm at `2026-10-11T05:36:58.047Z`; `latest` was verified as `0.4.0`. The [GitHub Release](https://github.com/naeil-dev/naeil-ui/releases/tag/v0.4.0) and tag retain merged source `e8fe5afc13788a0cac0244b72e78975812f4a2ee`, the exact npm archive and the independent brand 1.1.1 ZIP. [Registry/clean-consumer evidence](https://github.com/naeil-dev/naeil-ui/releases/download/v0.4.0/npm-publication-verification.json), [hosted Docs evidence](https://github.com/naeil-dev/naeil-ui/releases/download/v0.4.0/hosted-docs-verification.json) and [production evidence](https://github.com/naeil-dev/naeil-ui/releases/download/v0.4.0/production-verification.json) record the completed external checks.

- Connect Logo, default Nav/Footer and site login to the checksum-verified sunset/island brand kit; remove duplicated old marks.
- Preserve Logo size/className/mono and Nav brandSlot contracts. Add outlined lockup variants, grayscale tone, explicit/automatic themes and decorative accessibility support. Preserve the leading period in the official .naeil wordmark: an ending followed by tomorrow.
- Generate React artwork and site icons with build:brand; package/Storybook builds reject drift. Keep standalone SVG/PNG/icons separate from UI runtime and retain the Lato notice.
- Shared Pretendard typography, neutral tokens and existing public import paths remain unchanged.
- Publish the byte-verified npm archive; fresh registry installs in independent React/Next apps pass types, production builds and browser contracts. Deploy the same source to [hosted Docs](https://naeil-dev.github.io/naeil-ui/) in [Pages run 38114879574](https://github.com/naeil-dev/naeil-ui/actions/runs/38114879574), and verify the deployed brand on [naeil.dev](https://naeil.dev/) across 24 homepage/login conditions in Chromium/WebKit. Existing native/manual support limits remain open.


## 0.3.0 — scope frozen 2026-10-02; published 2026-10-03

Published to npm at `2026-10-03T04:14:17.028Z`; `latest` was verified as `0.3.0` that day. The [GitHub Release](https://github.com/naeil-dev/naeil-ui/releases/tag/v0.3.0), [registry/clean-consumer evidence](https://github.com/naeil-dev/naeil-ui/releases/download/v0.3.0/npm-publication-verification.json) and [Pages deployment](https://github.com/naeil-dev/naeil-ui/actions/runs/36963256014) record publication and live Docs separately from the earlier scope freeze.

- Demand-led Radix Tabs and native Textarea with exact shared deep entries, standalone guides/Docs/Usage and packed behavior checks. Native field/radio composition remains consumer-owned; no FormField/RadioGroup API or dependency added.

- Shared UI v2: approved neutral light/dark tokens, typography, density, content widths, restrained motion, and Radix Select/Switch/Checkbox. The design generation name “v2” is independent of npm versioning.
- `/ui` is the React core entry. React and ReactDOM come from the host; Next.js and next-intl are optional compatibility peers. Next themes remains a React runtime dependency.
- Preserve root brand/theme/heading names and documented shared deep imports. Replace open-ended deep exports with an explicit allowlist and compiled JavaScript/types.
- Exclude website authentication/Supabase, MDX/blog code, hero/Three/cursor scenes, application wrappers and website messages from the tarball and installed runtime dependencies. See the [migration guide](docs/design/v2-migration.md#03-package-boundary).
- Include CSS side-effect metadata, migration/design guidance and third-party notices/licenses. Verify isolated tarball consumers and add package/site/Storybook/browser CI.
- Version-scoped installation and consumer font/theme/density guidance, plus a dispatch-only hosted Docs workflow. Hosted Docs and the brand website have separate deployment scopes; native/manual coverage is recorded separately from automated browser checks.

This entry describes the 0.3.0 release scope frozen on 2026-10-02; publication on 2026-10-03 is recorded above without redating earlier implementation evidence. The historical registry baseline on 2026-10-02 was npm `latest` at `0.2.0`. Changes to the 0.x API boundary use a minor increment; there is no npm 2.0 release implied by UI v2.

## 0.2.0 — published 2026-03-22

Registry baseline: root, `/ui`, `/utils`, theme/global CSS, and declared wildcard component/lib/i18n paths. The actual 15-file tarball did not contain the source targets for its wildcard exports. It installed website dependencies and marked all files side-effect-free. These registry facts are distinct from later repository-only implementation work.
