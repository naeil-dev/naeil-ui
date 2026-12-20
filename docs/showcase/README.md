# Project showcase pages

`/projects/<slug>` on naeil.dev is one template with five optional sections, in this order:

1. Hero: intro video (muted autoplay; poster and play button under reduced motion), promise, subline and status.
2. Problem.
3. How it works: numbered steps, each with an image.
4. Output: a screenshot with numbered callouts.
5. Proof: a before/after comparison (`miss`, `catch`) with a footnote.

A small link back to `/projects` closes the page.

## Add a project

- Copy: `messages/{en,ko,ja}.json` → `site.showcase.projects.<slug>`. Leave out a section's key to omit that section. Lists are keyed objects (the shared message checker allows only strings and objects); the transcript is keyed by `m:ss` start time.
- Media and layout: `src/app/[locale]/(content)/projects/showcases.ts`. Put files in `public/images/projects/<slug>/`: `<locale>.mp4`, `<locale>.jpg` (poster) and `<locale>.vtt` (generated from the transcript with `toVtt`; a unit test keeps them equal).
- The home Projects section, desktop and mobile menus, `/projects` and the sitemap list every showcase in registry order before naeil-ui. The footer links to `/projects`.
- Home and the menus use the project's `name`, `promise` and a fish icon by default. To keep the description on one line, set `menu.descriptionKey` to a shorter existing message key relative to the project. Set `menu.iconSrc` to use a site image. Home tags use the same `status` and `access` as the list card.

## Checks

- `pnpm exec vitest run showcases`: Korean copy equals the approved draft, locale shapes and figures match, captions match transcripts.
- `make ci-showcase` after `pnpm build`: axe on the showcase and `/projects` (ko/en/ja, 1440/390, light/dark), video behaviour, Korean word wrap and text, the naeil-ui card DOM baseline (`scripts/showcase/naeil-ui-card.baseline.json`), registry order across home, menus, list and sitemap, localized navigation and showcase Open Graph titles and URLs, screenshots in `test-results/showcase/`. Set `SHOWCASE_BROWSERS` to limit browsers.

Co-STORM-Lab's approved Korean source is [co-storm-lab-approved-ko.txt](co-storm-lab-approved-ko.txt). Its step and report images show the Korean product UI in every locale.
