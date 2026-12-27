# Project showcase pages

The numbered gallery of product-page sections, for choosing the template of future project pages, is described in [parts.md](parts.md).

## .naeil storm page

`/projects/co-storm-lab`, `/ko/…` and `/ja/…` are one page in three languages. It gives one message with 7 parts of the gallery, inside the existing site shell: you learn the conditions that would be too late to learn after deciding. In order: the promise (film), the reader's worry, several viewpoints and the question again, noticing what is missing, the report split by condition, making it yours, and the close. The car case appears only as an example ([the rule](parts.md#the-effect-first-the-case-only-as-an-example)). Give a new section one job in that message before adding it; a part that only repeats another stays in the gallery. All files are in `src/app/[locale]/(content)/projects/`.

| File | Content |
| --- | --- |
| `[slug]/co-storm-page.tsx` | The order, for every language: one line is one section. Add, remove or move a line. |
| `co-storm-lab/{ko,ja,en}.json` | One language: `page` (visible text by part id and slot), `labels` (picture descriptions, control names, the report excerpt with its source [9]) and `transcript` (keys include milliseconds to match the supplied WebVTT). |
| `co-storm-lab/media/{ko,ja,en}/` | The app pictures, `<name>-<light\|dark>.webp`. To change one, replace the file under the same name. |
| `co-storm-lab/index.ts` | Chooses text and pictures by language. The gallery has its own pictures in `parts/samples.ts`. |

The `turn-*` pictures are plain crops of the kit's phone screens 10-question, 11-answer and 15-reading; `card-role` and `card-method` show the role editor and 05-method (Japanese and English: 07-expert-edit and 05-method). No captured screen shows the moderator's own sentence of statement 18 (“C-U에 대한 결론을 C-UB에 적용하지 말고”), so the third step shows the answer to it, statement 19. Every language has its own crops, because the same sentence has another length: start and end a crop between two lines, and never cover, move or redraw anything in it. The source quotation stays in English everywhere.

The film is 59.9 seconds in every language, its poster comes from 01.6s, and it stays whole in the first window. The company's turns came from an answer sheet prepared for a fictional company, so the page never gives them to a real person or company.

The page has no side notes. Only the case is named: “가상 사례” under the film, the app screen and the report, and there also “법률 자문이 아니에요”. What the page does not say is recorded here: the three worries are written for the page and are not quotes from users; the drawing shows the flow with a moderator, and AI plays every role; the app pictures are the real app at the width of a phone, and their roles belong to the fictional case; the report is an excerpt. When sections change, update `sections` in `scripts/showcase-acceptance.mjs`.

Japanese has no spaces, and only some browsers find its phrases. `withPhrases` in `co-storm-lab/index.ts` therefore adds invisible break points when the page is rendered; write the JSON without them. If a new sentence breaks inside a phrase, add the exception there.

## Add a project

- Catalog copy: `messages/{en,ko,ja}.json` → `site.showcase.projects.<slug>`: `name`, `promise`, `subline`, `status`, `access`. This and an optional film are enough for a page.
- Media: `src/app/[locale]/(content)/projects/showcases.ts`. Put films in `public/images/projects/<slug>/`: `<locale>.mp4`, `<locale>.jpg` (poster) and `<locale>.vtt`, and the `transcript` in the messages, keyed by `m:ss` start time (`toVtt` makes the captions from it).
- For a full page, choose parts from the gallery and make a folder and a page component like the .naeil storm page's, and select it in `[slug]/page.tsx`.
- The home Projects section, desktop and mobile menus, `/projects` and the sitemap list every showcase in registry order before naeil-ui. The footer links to `/projects`.
- Home and the menus use the project's `name`, `promise` and a fish icon by default. To keep the description on one line, set `menu.descriptionKey` to a shorter existing message key relative to the project. Set `menu.iconSrc` to use a site image. Home tags use the same `status` and `access` as the list card.

## Checks

- `pnpm exec vitest run showcases`: in each language the page text has all its labels, keeps the wording rules and uses only that language; captions match transcripts; the catalog copy has one shape.
- `make ci-showcase` after `pnpm build`: axe on the showcase and `/projects` (ko/en/ja, 1440/390, light/dark), video behaviour, and for each language every text and section in order, its metadata, words from another language, line breaks and controls by mouse and keyboard. Also the naeil-ui card DOM baseline (`scripts/showcase/naeil-ui-card.baseline.json`), registry order across home, menus, list and sitemap, localized navigation and showcase Open Graph titles and URLs, screenshots in `test-results/showcase/`. Set `SHOWCASE_BROWSERS` to limit browsers and `SHOWCASE_ONLY` to run some checks.
