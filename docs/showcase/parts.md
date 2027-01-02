# Product-page parts

A numbered gallery of 117 section types. Sections are picked by number; the picks become the template of future project pages. Korean only, noindex, linked from nowhere.

## Open it

```sh
NAEIL_PARTS_GALLERY=1 NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:55431 NEXT_PUBLIC_SUPABASE_ANON_KEY=fixture-anon \
  pnpm exec next dev -p 3471 -H 127.0.0.1
```

- `http://127.0.0.1:3471/ko/projects/parts`: everything at full width. `#part-11` jumps to a number.
- `?view=overview`: thumbnails. `?part=11`: one part alone.

Without the flag, `page.gallery.tsx` is not a page (`pageExtensions` in `next.config.ts`), so a production build contains no gallery and the address is a 404. The flag is ignored on Vercel. Run one dev server per worktree.

## Your files

Everything is in `src/app/[locale]/(content)/projects/parts/`. Edit only your `groups/<NN-name>/`:

| File | Content |
| --- | --- |
| `index.tsx` | `export const parts: PartMap = { "<inventory id>": Component }`. Add `"<id>:b"` only for a truly different second layout; it is numbered `11b`. |
| `copy.json` | All visible text, `parts.<id>.<slot>`. Another writer replaces it, so keep `"status": "draft"` and put no sentence in a component. |
| `<name>.module.css` | Your styles. |
| `client.tsx` etc. | Only what needs state. Keep the rest server-rendered. |
| `behaviour.mjs` | Optional. Default export `{ id: async (page, part) => {} }`, one test for each part people operate. |
| `media/` | Your images, imported. Films go in `public/images/projects/co-storm-lab/`. |

Numbers, names and questions come from `inventory.json`, whose numbers never change. `registry.ts`, `gallery.tsx`, `shared/` and the scripts are shared: do not edit them. If a shared piece lacks something, solve it in your group and report it.

## Shared pieces

- `shared/section.tsx`: `Section` (`tone` plain/soft/night, `width` wide/text/full, `flush`), `Heading` (`size` hero/large/normal, `align`), `Note` (`example` adds the 예시 label), `phrases()` for large text outside `Heading`, `keep()` for names such as .naeil storm.
- `shared/media.tsx`: `Shot` (one image or a light/dark pair), `Frame` (plain/window/phone).
- `shared/speaker.tsx`: `Speaker`, `Face`, `people`. The company is “가상 회사의 답”, never a person.
- `shared/motion.tsx`: `useSteps` (step through while on screen), `Loop` (silent clip with a pause button).
- `shared/media/`: app screens `app-*` and `source-panel-*` (light and dark, no app header), film stills `film-<seconds>.webp`, faces.
- Use `@naeil/ui` for controls. `[slug]/showcase-video` is the film player.

## Use a part on a project page

Never copy a part. A part that a page can use has its own file, `groups/<NN-name>/<inventory id>.tsx` with a stylesheet of the same name, and takes everything from outside:

- `text`: the visible words, in the shape of `parts.<id>` in `copy.json`.
- `labels`: picture descriptions and control names.
- `media`: imported pictures. A `Pair` is `[light, dark]`; `Screen` in `shared/media.tsx` swaps wide and phone pictures.

`index.tsx` passes the gallery's own draft and `samples.ts`, and the page passes its own. Options change a part for its place on a page without touching the gallery: `Problem lead`, `ScrollSwap view="top"` with `marks`, `quiet` rows in `HeroResult`, `Audience href`. Text slots a part can do without; what is missing is not drawn: `HeroVideo caption`, `Problem body` and `note`, `FlowDiagram note`, `FeatureCarousel note`, `Definition body`, `ScrollSwap note` and the `body` of a step, `AnnotatedShot body` and `note`, `UseCases caption`, `Problem case` (with `labels`), `HeroResult more` and `sourceOpen` (fold the quiet rows and the source behind buttons), `FlowDiagram captions` (without them the phone drawing fits one screen), `FlowDiagram again` with `middle` (draws the exchange and the arrow back), `FeatureCarousel also` (one small line under the cards). `Problem` with a list of four worries (one in each corner, the first is loud), `Definition maker` (a name as large as the answer, its maker under it) and `shapes` (three drawn ways to answer), `ScrollSwap` steps with `figure`, `caption` and `source` instead of `media`, `SingleQuote more` (one large voice, then smaller ones), `UseCases invite`, `links` and `asks` (what was judged, above each screen) (three cards or fewer stand in full, without arrows), `CenterShot media.run` (parts of one run of an app in two frames of equal height, instead of a screen with a paper: the text with the picks below it on the left, time and cost on the right; below each other on a phone), `CenterShot night` (the same further down a page: dark pictures on a night band), `AnnotatedShot media.parts` (fields side by side: the notes stand above their columns, and a phone shows one picture per note; `fields` then holds left, top, width and height for both). `FeatureCarousel closeUp` enlarges tightly cropped pictures on phones; two cards or fewer stand in full, without arrows.

Slots that keep the case an example: `ScrollSwap exampleLabel` with an `example` line per step (one card holds the line and the picture), and `HeroResult points` with `exampleLabel` and, if wanted, `exampleBefore` and `exampleAfter` (three general points beside a smaller paper; equal numbers link each point to its place). `points` needs `more` and `sourceOpen`. The film player shows `labels.guide` beside its controls and, with `captionsBelow`, captions in a strip under the film while they are on. `[slug]/co-storm-page.tsx` and `[slug]/jev-page.tsx` are the examples.

Ready: `hero-center-shot`, `hero-video`, `hero-result`, `definition`, `problem`, `audience`, `use-cases`, `feature-carousel`, `feature-scroll-swap`, `flow-diagram`, `loop-diagram`, `annotated-shot`, `screen-map`, `single-quote`, `product-family`.

Any other part, when a page first needs it: move its function and its rules into two such files, replace `c.<slot>` and the image imports with the three props, and wrap it in `index.tsx`. Then run the check below; its captures must not change.

Some drawings have fixed places: `loop-diagram` four steps, `flow-diagram` three inputs, `problem` six worries (`a`–`f`, or with `lead` the three `a`, `b`, `e`, or a list of four), `audience` two readers, `screen-map` three groups.

## The effect first, the case only as an example

Every project page follows this. A case shows how the product works; it is never the product's achievement.

- Titles and large type say what the product does for anyone. Body text says how. No word of the case in either.
- The case stays in a visibly smaller, separate block tagged “예를 들면”, or in the film and the screenshots, which keep their 가상 사례 note where they show the case itself.
- Test: cover the example and the benefit is still clear. Glance at the section and you remember the benefit, not the case.

## Rules

1. **Look.** Each part should pass as a finished section of a confident brand's site. Give it one strong idea and a composition unlike its neighbours. Avoid the reflexes: small label above every title, three equal cards, everything boxed, everything centred.
2. **Width.** Use `cqi` and `@container`, never `vw` or `@media (width)`: thumbnails render at 1440px and are scaled.
3. **Phone.** Design 390px on its own. No sideways page scroll; touch targets at least 44px.
4. **Headings.** Part title `h2` (from `Heading`), then `h3`. The project page supplies its own h1 above the film.
5. **Colour.** A part gets the system's colours when it moves to a page: only tokens, `color-mix()` of tokens, `currentColor` and `transparent`, in light and dark. Exceptions: black shadows and masks, and the app's own colours for the storm roles. Where light and dark need different roles, set one local property twice, each time from a token. `tone="night"` puts the `dark` scope on the section, so the same tokens stay dark in both themes. Success, warning and error colours stand only where a status or verdict is shown, never as decoration or for the example tag. The dark theme gets no near-white areas, and a new page is looked at in dark too. `showcases.test.ts` checks every file the pages import. Parts that are only in the gallery may keep colours of their own until then.
6. **Behaviour.** Things that look operable work, with a keyboard too. Reduced motion shows the finished state.
7. **Truth.** Facts and quotes come from the material below or from this package. Never invent customers, reviews, numbers, prices or features. If a type needs something that does not exist, build it with content clearly marked 예시 and list it in your report. The worries on the storm page are the one exception ([recorded here](README.md#storm-page)).
8. **Sources.** Take layout ideas from the survey, never another site's text, images, logos or code.
9. **Text.** Short, plain 해요체. Say what the reader gets.
10. **Names.** On every project page: no names of other companies or of their models. Write “모델 A”, “모델 B” with a short hint of the kind (“GPT 계열 경량 모델”). The only model names allowed are the makers of the available films, only in the [maker menu](README.md#add-another-film) beside the transcript. No story about how another product did. The company that makes what the page introduces is named. Where a quote or a number comes from stays named and linked (a person's company, the site or the study), because the reader must be able to check it. `showcases.test.ts` checks the texts. Every name in the Jev texts must be in its list, so add a new source there. The showcase browser check matches the choices to the project’s list and rejects those names elsewhere.
11. **No side notes.** On every project page and in its film: no measuring date, number of runs, version, method, “actual screen”, “names changed” or “shortened translation”, and no sentence that repeats its title or the picture beside it. Our own values carry only “우리 측정 결과”. A made-up case keeps its two words “가상 사례”. Conditions and originals are kept in this file and in the [showcase guide](README.md).

## storm material

The app screens and facts come from a prepared kit outside the repository. The [storm film guide](README.md#storm-page) lists the films, their source kit and the older Korean cut used by the gallery's chapter demo. The films, posters and captions live in `public/images/projects/co-storm-lab/`.

- Show the real app where a part calls for a product screen. Match the theme, use the 390 screens on phones, and crop until the words are readable. Leave out the app header, account names and addresses.
- Label sample text “예시 화면”.
- No AI model names outside the maker menu and no money amounts.
- No “가입하세요” or “써 보세요”: only allowed accounts can enter.
- One AI model plays every role: say that AI plays the experts and the moderator (“전문가도 진행자도 AI가 맡아요”), never “서로 다른 AI” or “여러 AI가 더 낫다”.
- Give a number only with its condition. A single-run value is never “보통” or “평균”.
- Car case: “가상 사례”, without a remark about translation. Report excerpts also keep “법률 자문이 아니에요”. The gallery's older drafts still carry the translation remark. The company's turns are “가상 회사의 답”; the storm page only quotes the sentence, under “예를 들면”.

## Jev material

- TypeSafe AI makes Jev. The app of this site only compares it with two other models, called 모델 A and 모델 B (モデルA, Model A) on the page and in this repository.
- The pictures show examples 1, 4, 7 and 10 of the app, one run each per language on the live app on 2026-12-26 (JST) with Jev 1.16. The same build of the app drew them at 2x from the recorded answers, with those neutral names for the two models, and every value was compared with the live screen. The time-and-cost picture leaves out the rows for tokens, output format and tries. The caption says only “우리 측정 결과” (“naeil調べ”, “Our test results”) and what kind of models A and B are. After a rerun, change the record below and the values in `labels`.
- Never: our AI, the latest Jev, most accurate, never wrong, anyone can try it, exactly the same conditions, benchmark, actual bill. The cost is the public price times the usage, an estimate.
- A number or a voice keeps its source and a link on the page. Its date, version, conditions and original words stand in the record below, not on the page. Voices are shortened translations: never make one stronger, and keep the one that did not succeed as readable as the praise.
- The app does not grade answers. A difference between the AIs is not an error, and agreement is not accuracy. No "n times faster" from our own runs.
- Only invited accounts can enter: no "try it" button.
- Drawings of an answer show no value as if it were measured. App pictures are real runs of the examples in the app, never test data.

The record behind the page:

- **Our run.** 2026-12-26 (JST), Jev 1.16, one run each of examples 1, 4, 7 and 10 in every language. The times cover three questions in one request. Cost = public price × usage. The app asks “주된 불만의 대상 하나를 고르세요.”; the film says it in plainer words, “가장 큰 불만 하나만 고르세요.”
- **Its values.** Example 1 shows the time and the cost of one run in dollars, the others the judgement on their card, in the order Jev, 모델 A, 모델 B.

  | | 1: time | 1: cost | 1 and 4: complaint | 7: urgent, 0 to 1 | 10: third card |
  | --- | --- | --- | --- | --- | --- |
  | Korean, 15:44 to 15:46 | 0.24, 2.65, 2.02 s | 0.0000203, 0.0000731, 0.0009020 | 포장; 가격 (all three) | 0.92, 1.00, 0.99 | score out of 4: 0.4, 0.0, 1.0 |
  | Japanese, 15:52 to 15:53 | 0.43, 2.96, 1.95 s | 0.0000209, 0.0000875, 0.0009400 | 梱包; 価格 (all three) | 0.94, 1.00, 1.00 | urgent: 0.63, 1.00, 0.90 (score 0.2, 0.0, 0.0) |
  | English, 15:53 to 15:55 | 0.22, 1.38, 2.27 s | 0.0000184, 0.0000420, 0.0008600 | Packaging; Price (all three) | 0.93, 1.00, 1.00 | urgent: 0.44, 0.00, 0.85 (score 0.2, 0.0, 0.0) |
- **0.36 s, and 2.64 dollars per 100,000 questions.** [arXiv 2609.37647](https://arxiv.org/abs/2609.37647), September 2026, jev-1.13.0: 346,009 requests, 9.15 dollars in total.
- **737 mails.** [Bryo AI](https://x.com/nikhilmudholkar/status/2100605870409195985), 2026-09-17: predictions with 99 % or more, all matched.
- **Simon Willison**, [his blog](https://simonwillison.net/2026/Sep/21/jev/), 2026-09-21: “It’s great for anything that can be expressed as a classification task—think spam detection, suggesting labels, prioritization and ranking.”
- **Pranit Sharma**, Vercel, [X](https://x.com/fazxes/status/2100300097695232164), 2026-09-16, about a safety classifier for commands: “~5-18x faster and more accurate than” their choice until then.
- **[r/AI_Agents](https://www.reddit.com/r/AI_Agents/comments/1wnnp01/299_real_user_intents_tested_jev_against/)**, 2026-09-22: 271 of 299 (90.6 %) for the model in use, 262 of 299 (87.6 %) for Jev, “I’d still put the classifier on the critical path first.”
- **[r/brdev](https://www.reddit.com/r/brdev/comments/1x0ebgy/comment/pene2vx/)**, 2026-10-08: “Em resumo, o piloto não foi bem sucedido. Economicamente não tivemos vantagem, o valor gasto com LLM não foi reduzido de forma significativa”, and a different answer in 40 % of 1,000 calls.

## Check

```sh
PARTS_BASE=http://127.0.0.1:3471 node scripts/parts-check.mjs --group 03-features \
  --out <capture folder>
```

It captures every part at 1440 and 390 in light and dark, writes `sheet.jpg`, and fails on page errors, missing images, overflow, axe findings or a failed behaviour. About a minute for a group. While working, use `--part 21` and `--no-shots`; without `PARTS_BASE` it starts its own server. It needs installed Google Chrome.

Then look at every capture yourself and redo the weak ones; the script cannot see a dull or badly broken line. Before committing also run `pnpm check:types`, `pnpm exec eslint` on your files and `pnpm exec vitest run src/app`.

## 고르기 파일

번호를 고르는 파일 하나를 캡처에서 만든다. 인터넷 없이 두 번 눌러 연다.

```bash
node scripts/parts-check.mjs --out <캡처 폴더>
node scripts/parts-picksheet.mjs --shots <캡처 폴더> --to <고르기.html>
```

"언제 쓰는지" 한 줄과 예시 표시는 `scripts/parts-picksheet.json`에 있다. 부품을 더하거나 지어낸 내용을 넣으면 여기도 고친다.
