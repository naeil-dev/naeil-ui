# 0.22.0 release candidate — workspace screen layout

**Unpublished candidate.** Frozen source: `664e4166259abdeffeb70abfac1177b1ecf542f7`. This archive-only commit adds the tgz, inventory and release declaration without replacing that source. Preserve both commits without squashing. Publication, tag/Release, hosted Docs and service adoption are recorded separately in STATUS.md.

`naeil-ui-0.22.0.tgz`: SHA-256 `18796f116ac3cced6152af73ec2561f79260fb4e85e69c3035865d5f84aca64b`; **8813627 compressed bytes**, **10132974 unpacked bytes**, **421 regular files**. SHA-1 `6c238ba21989866a449a5a7d1f1cc7b46a143198`; SRI `sha512-t/H27MbIXoCthwRKjJR1OHkR0lziJml35ENDpsQ4ImGfjxFZmkpvNrtQwvAmIFAIj0XUwkghZqWvKuarvTYZTA==`. `archive.json` records every regular member's SHA-256. Intended source tag: `v0.22.0`; intended stable dist-tag: `latest`. The `published: false` field is this preparation snapshot; this declaration executes no publication.

## Scope and consumer change

Add the shell's opt-in `layout="workspace"` for tool screens, the `WorkspaceBar` work bar and runtime conformance `--workspace`; a literal `footer={false}` in JSX now type-checks. Existing props, exports and defaults are unchanged. See [workspace screens](../../components/naeil-shell.md#workspace-screens-0220) and [migration](../../design/v2-migration.md#0220-consumer-migration).

Against the 0.21.0 archive inventory: `theme.css`, `globals.css`, `typography.css` and `fonts.css` are byte-identical; `components.css` adds only workspace rules; changed JavaScript is limited to the shell/typography/page-measure sources, the shell/header/footer/locale/components entries and their shared chunks (renamed chunk hashes), the conformance bin and the version; type declarations are regenerated; docs and `package.json` change. Font files are unchanged.

## Verification boundary

Built in an isolated export of the committed source with `pnpm install --frozen-lockfile`, `pnpm build:pkg` and `npm pack --ignore-scripts --json`; the npm pack integrity and shasum match this inventory. Exact-archive consumer and final-head CI results are retained in the release PR. No native/manual certification or service deployment is claimed.
