# The public Verify workflow distributes the full browser suite across 12 shards.
.PHONY: ci-fast ci-full ci-paint ci-site ci-invite ci-language ci-reference install-hooks

ci-fast:
	pnpm install --frozen-lockfile
	node scripts/ci/changes.mjs
	node --test scripts/ci/*.test.mjs
	node scripts/ci/audit-site-runtime.mjs
	pnpm test
	node --test scripts/build-chrome-fixtures.test.mjs
	node --test scripts/account-render.test.mjs
	node --test scripts/site-auth-slot.test.mjs
	node --test scripts/site-account-language.test.mjs
	node scripts/build-ui-release.mjs --check
	pnpm check:types
	pnpm lint
	pnpm build:tokens
	git diff --exit-code -- src/styles/theme.css
	pnpm check:contrast
	pnpm build:pkg
	pnpm exec tsx scripts/ci/release-licenses.ts

ci-full: ci-fast
	pnpm check:package
	$(MAKE) ci-paint
	node --test scripts/consumer-font-notices.test.mjs
	$(MAKE) ci-site ci-showcase ci-invite ci-language
	pnpm build:storybook
	pnpm test:browser
	$(MAKE) ci-reference

# Local full and the individual Verify steps use the same drivers and fixtures.
ci-paint:
	@dir=$$(mktemp -d); trap 'rm -f "$$dir/pack.json" "$$dir"/*.tgz; rmdir "$$dir"' EXIT; \
	npm pack --ignore-scripts --json --pack-destination "$$dir" > "$$dir/pack.json" && \
	NAEIL_UI_PAINT_ARCHIVE="$$dir/$$(node -p 'require(process.argv[1])[0].filename' "$$dir/pack.json")" pnpm test:theme-paint

ci-site ci-showcase ci-invite ci-language: export NEXT_PUBLIC_SUPABASE_URL = http://127.0.0.1:55431
ci-site ci-showcase ci-invite ci-language: export NEXT_PUBLIC_SUPABASE_ANON_KEY = fixture-anon

ci-site:
	pnpm build

# Project showcase on the ci-site build: axe, video, Korean copy/wrap, naeil-ui card, three browsers.
ci-showcase:
	node scripts/showcase-acceptance.mjs

ci-invite:
	NAEIL_INVITE_DIST_DIR=.next-console-invite pnpm exec next build --webpack
	NAEIL_INVITE_DIST_DIR=.next-console-invite NAEIL_INVITE_PRODUCTION_TEST=1 pnpm exec vitest run src/lib/auth/__tests__/invite-production.test.ts

ci-language:
	@dir=$$(mktemp -d); trap 'rm -f "$$dir/ui.tgz"; rmdir "$$dir"' EXIT; \
	pnpm pack --out "$$dir/ui.tgz" && \
	NAEIL_LANGUAGE_PACK="$$dir/ui.tgz" NAEIL_ACCOUNT_EVIDENCE="$(CURDIR)/test-results/site-language-acceptance" node scripts/site-language-acceptance.mjs

ci-reference:
	node --test skills/frontend-reference-workflow/tests/browser-check.test.cjs
	node --test skills/frontend-reference-workflow/tests/layout-comparison.test.cjs
	python3 -m unittest discover -s skills/frontend-reference-workflow/tests -p 'test_mcp_client.py'

install-hooks:
	@active=$$(git config --get core.hooksPath || true); \
	case "$$active" in ''|.githooks) ;; *) echo "Existing hooksPath: $$active" >&2; exit 1;; esac; \
	hook=$$(git rev-parse --git-path hooks/pre-commit); \
	if test -x "$$hook" && test "$$active" != .githooks; then echo "Existing hook: $$hook" >&2; exit 1; fi
	git config --local --replace-all "includeIf.gitdir:$$(git rev-parse --absolute-git-dir).path" "$(CURDIR)/.githooks/config"
	@test "$$(git config --get core.hooksPath)" = .githooks
