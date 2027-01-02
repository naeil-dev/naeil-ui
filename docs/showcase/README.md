# Project showcase pages

The numbered gallery of product-page sections, for choosing the template of future project pages, is described in [parts.md](parts.md).

## Shared page and catalog

Follow [Project pages on naeil.dev](../../DESIGN.md#project-pages-on-naeildev). Use `storm`, `jev test` and `naeil-ui` in all languages. Jev in running text is the model made by TypeSafe AI. Tab and share titles end in ` — .naeil` once. Keep list metadata on the list page so child pages inherit the site title template.

Film logos read `.naeil <name>` (`.naeil storm` and `.naeil jev test`). The site uses the bare project name.

The shared head in `[slug]/page.tsx` uses `PageHeader` for the project name and the catalog promise. The film follows the introduction after the standard `--ui-page-header-gap`. Only `/design` has a picture in the head. Keep the search description separate. Status and access appear on cards. The design guide shares the two type sizes and keeps its own controls.

The film spans the shell at every width, independent of window height. On wide layouts `parts/shared/shared.module.css` supplies the same outer edges to full-width content. The parts own the section design, including narrower pictures, centred groups, typography, captions and compact layouts. Changing the head does not change those sections.

## storm page

`/projects/co-storm-lab`, `/ko/…` and `/ja/…` are one page in three languages. It gives one message with 7 sections, inside the existing site shell: AI experts debate your question and write you a report. The sections are the project head and film, the worry about a single answer, the debate between the experts, following it and joining in, the report with why they disagreed and what to check next, making experts to call on again, and the close. The car case appears only as an example ([the rule](parts.md#the-effect-first-the-case-only-as-an-example)). Give a new section one job in that message before adding it; a part that only repeats another stays in the gallery. All files are in `src/app/[locale]/(content)/projects/`.

| File | Content |
| --- | --- |
| `[slug]/co-storm-page.tsx` | The order, for every language: one line is one section. Add, remove or move a line. |
| `co-storm-lab/{ko,ja,en}.json` | One language: `page` (visible text by part id and slot), `labels` (picture descriptions, control names, the report excerpt with its source [9]), `transcript` (first film) and `transcripts` (other films). |
| `co-storm-lab/media/{ko,ja,en}/` | The app pictures, `<name>-<light\|dark>.webp`. To change one, replace the file under the same name. |
| `co-storm-lab/index.ts` | Chooses text and pictures by language. The gallery has its own pictures in `parts/samples.ts`. |

The pictures come from one Korean debate of the fictional car case, recorded on 2027-01-01 in the real app. The Japanese and English screens show the same recording with its words translated. `turn-question` shows who asks whom, `turn-answer` the sentence you add, `turn-recheck` the expert's answer to it, `card-role` the editor of an expert and `card-method` the choice of saved experts. Every language has its own crops at the same pixel sizes. Never cover, move or redraw anything in a crop.

The report in section 5 is an excerpt in text, not a picture. Above it stands only the label “예를 들면”, without lines that compare the judgement before and after an answer. The source quotation stays in English everywhere.

All three languages offer these films in order. Each path under `public/images/projects/co-storm-lab/` has a film (`.mp4`), poster (`.jpg`) and captions (`.vtt`). The first film supplies the poster and duration on `/projects`.

| Maker | Seconds | Path | Words in `co-storm-lab/<locale>.json` |
| --- | ---: | --- | --- |
| Opus 5.6 | 49.4 | `<locale>` | `transcript` |
| GPT 6.3 Astra | 52.933 | `gpt-6-3-astra/<locale>` | `transcripts.gpt-6-3-astra` |
| Fable 5.2 | 44.138 | `fable-5-2/<locale>` | `transcripts.fable-5-2` |

The source kit is `2026-12-26-jev-page/film-models-storm/` in the Research folder. Copy `<maker>/<locale>.mp4` and `.jpg` from `opus-5-6/`, `gpt-6-3-astra/` or `fable-5-2/`. Use the matching language in `words/<maker>.reading.json` verbatim and generate captions with `toVtt`. The GPT 6.3 Astra film's case starts at 0:17.633 in Japanese and English and 0:18.533 in Korean. Keep each language's own times through the end.

Only the local gallery's chapter demo uses the previous Korean film, poster and captions (`05-showing/ko.*`). Its chapter times and stills belong to that cut. The company's turns came from an answer sheet prepared for a fictional company, so the page never gives them to a real person or company.

The page has no side notes. Only the case is named: “가상 사례” under the film, the app screen and the report, and there also “법률 자문이 아니에요”. What the page does not say is recorded here: the three worries are written for the page and are not quotes from users; the drawing shows the flow with a moderator; the app pictures are the real app at the width of a phone, and their roles belong to the fictional case; the report is an excerpt. When sections change, update `pages` in `scripts/showcase-acceptance.mjs`.

Japanese has no spaces, and only some browsers find its phrases. `withPhrases` in `co-storm-lab/index.ts` therefore adds invisible break points when the page is rendered; write the JSON without them. If a new sentence breaks inside a phrase, add the exception there.

## jev test page

`/projects/jev`, `/ko/…` and `/ja/…` are one page in three languages. It introduces an AI made by another company, and then the app that compares it on your own text. The sections start with the project head and film, then the worry, what Jev is, its strengths with sources, outside voices, the app, making it yours, and the close. The rules for its words are in [parts.md](parts.md#jev-material).

| File | Content |
| --- | --- |
| `[slug]/jev-page.tsx` | The order: one line is one section. |
| `jev/{ko,ja,en}.json` | One language: `page` (visible text), `labels` (picture descriptions, words in the drawings), `transcript` (first film) and `transcripts` (other films). All three languages have the same slots. `\n` in a title forces a break, `\u00a0` forbids one, `\u200b` in a Japanese text allows one, and `\u2060` keeps a range such as 5〜18 on one line. |
| `jev/media/{ko,ja,en}/` | Crops of the app, `<name>-<light\|dark>.webp`, and `fields.json`: where the three spots are on the `criteria` pictures (left, top, width, height in percent). [parts.md](parts.md#jev-material) says how they were made. |
| `jev/index.ts` | The languages and the list of picture names. |
| `messages/{ko,ja,en}.json` | Copy for the home row, the list card and the menus: `site.showcase.projects.jev`. |

Every picture is a crop at a block or line boundary; nothing inside it is covered. Two exceptions: `hero-cost` leaves out the rows for tokens, output format and tries, and the rows that stay are joined; the Japanese `card-review` has a little more plain ground above its label, so that the rows of the three cards stand level. The app drew the pictures with neutral names, such as 모델 A and 모델 B, for the two models it compares with Jev. Every language has its own run, so its values differ: never copy one from another language. The third card shows the judgement on which the AIs disagree: the score in Korean, the urgency in Japanese and English. The English `card-review` leaves out the options below the answers, because they take two rows. `hero-*` and `criteria-*` come from one example. `card-*-ask` is the text that `card-*` judges; each of the two sorts has one size.

All three languages offer the same films in this order. Each path is relative to `public/images/projects/jev/` and has three extensions, `.mp4` (film), `.jpg` (poster) and `.vtt` (captions).

| Maker | Seconds | Path | Words in `jev/<locale>.json` |
| --- | ---: | --- | --- |
| Opus 5.6 | 47.67 | `<locale>` | `transcript` |
| GPT 6.3 Astra | 56.467 | `gpt-6-3-astra/<locale>` | `transcripts.gpt-6-3-astra` |
| Fable 5.2 | 46.767 | `fable-5-2/<locale>` | `transcripts.fable-5-2` |

The first film opens by default and its first frame is the card poster. To replace a cut, update the film and poster, the words and start times in that language, and the matching `length` in `showcases.ts` (shared across languages). Regenerate the captions with `toVtt` for every affected language.

## Choose the sections of the next page

Keep the order of the reader's questions and change the part that answers each. Leave out a question you have no material for.

| The reader asks | The title says | Parts |
| --- | --- | --- |
| What gets better for me? | The effect, in one sentence | Shared page head with the catalog promise and optional film |
| Is this about me? | What the reader says inwardly | 14, 15 for one clear worry, 71 for before and after |
| How does it do that? (optional) | What is different from other ways | 37, 35 for a short procedure, 38 for a loop, 43 for many sources |
| Does it really? | The one action that is the reason to choose it | 31, 21 for one screen, 50 for a conversation, 60 for on and off |
| What do I have afterwards? | What you get and what you can do with it | 8, 51 for one full result, 52 for several kinds, 34 for value over time |
| Does it fit my case? (optional) | What can be changed | 29, 42 for one form, 23 for several features, 61 for ideas to start from, 33 for AI tools |
| So, is it for me? | The one thought to keep | 17, 18 for several uses, 105 for the next work, 106 for related products |

After the shared head, choose a starting set for the rest of the story.

| Kind of product | Parts |
| --- | --- |
| An app where things happen on screen | 14 → 37 → 31 → 8 → 29 → 17 |
| A tool that leaves a result | 14 → 35 → 21 → 52 → 23 → 18 |
| A bot you talk to | 14 → 50 → 34 → 61 → 105 |
| A tool that works in the background | 15 → 43 → 50 → 51 → 33 → 106 |
| Our app built around someone else's product | 14 worry → 13 what it is → 31 strengths → 70 outside voices → 1 our app → 42 making it yours → 18 close |

In the last set the first half belongs to the other product: say who makes it, and give each strength and voice its source. Let the look change where our app begins.

Titles: one sentence with an effect that is true for anyone, 15 to 25 characters in Korean, 14 to 22 in Japanese, 32 to 50 in English. No name or number of the case. The body has one or two sentences. Show a screen or say a thing only once. Agree on the titles before building, then read only them: they must tell the story. Finish one language before translating it.

## Add a project

- Catalog copy: `messages/{en,ko,ja}.json` → `site.showcase.projects.<slug>`: `name`, `promise`, `subline`, `status`, `access`. This and an optional film are enough for a page.
- Media: `src/app/[locale]/(content)/projects/showcases.ts`. Put films in `public/images/projects/<slug>/`: `<locale>.mp4`, `<locale>.jpg` (poster) and `<locale>.vtt`, and the `transcript` in the messages, keyed by `m:ss` start time (`toVtt` makes the captions from it).
- For a full page, choose parts from the gallery and make a folder and a page component like the two above. Select it in `ownPage` in `[slug]/page.tsx`, which also brings the page frame, and add it to `pages` in `scripts/showcase-acceptance.mjs`.
- Keep the registry in display order, with the existing `/design` entry last. Home keeps its compact rows and the original naeil-ui description and technology tags. `/projects` renders `ProjectCards` with a 16:9 poster or illustration, name, promise, subline, status and access. Only a film gets a duration and play badge. The sitemap uses the same paths. The footer links to `/projects`.
- Supply a short `menu` line that fits desktop and 390px navigation in all languages. It defaults to the promise. Set `iconSrc` for artwork other than the fish. The site supplies the built-in naeil-ui entry’s words from this same catalog without changing the package dictionaries.

## Add another film

Put the best film first in `films` in `showcases.ts`. It has no `id`, uses the files and `transcript` above in every language, and supplies the poster on the project card. Give each entry its maker’s plain `model` name and its `length` in seconds.
For another film, copy the same three files into `public/images/projects/<slug>/<id>/`, add `transcripts.<id>` beside `transcript` in each available language, and append `{ id, model, length }`. Leave out that transcript where there is no film. In languages with two or more films, a small menu beside the transcript shows the current maker. Open it to choose another film.

## Checks

- `pnpm exec vitest run showcases`: in each language the page text has all its labels, keeps the wording rules and uses only that language; captions match transcripts; the catalog copy has one shape.
- `make ci-showcase` after `pnpm build`: axe on the project pages and `/projects` (ko/en/ja, 1440/390, light/dark), video behaviour (including mouse and keyboard selection and media requests where there is a choice), and for each language every text and section in order, its metadata, words from another language, line breaks and controls by mouse and keyboard. Also the list card structure, short home descriptions, heading and film geometry at four widths and three heights, registry order across home, menus, list and sitemap, localized navigation and showcase Open Graph titles and URLs, screenshots in `test-results/showcase/`. Set `SHOWCASE_BROWSERS` to limit browsers and `SHOWCASE_ONLY` to run some checks.
