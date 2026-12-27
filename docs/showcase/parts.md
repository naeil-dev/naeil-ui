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

`index.tsx` passes the gallery's own draft and `samples.ts`, and the page passes its own. Options change a part for its place on a page without touching the gallery: `Problem lead`, `ScrollSwap view="top"` with `marks`, `quiet` rows in `HeroResult`, `Audience href`. Text slots a part can do without; what is missing is not drawn: `Problem note`, `FlowDiagram note`, `FeatureCarousel note`, `Problem case` (with `labels`), `HeroResult more` and `sourceOpen` (fold the quiet rows and the source behind buttons), `FlowDiagram captions` (without them the phone drawing fits one screen), `FlowDiagram again` with `middle` (draws the exchange and the arrow back), `FeatureCarousel also` (one small line under the cards). `FeatureCarousel closeUp` enlarges tightly cropped pictures on phones; two cards or fewer stand in full, without arrows.

Slots that keep the case an example: `ScrollSwap exampleLabel` with an `example` line per step (one card holds the line and the picture), and `HeroResult points` with `exampleLabel`, `exampleBefore` and `exampleAfter` (three general points beside a smaller paper; equal numbers link each point to its place). `points` needs `more` and `sourceOpen`. The film player shows `labels.guide` beside its controls and, with `captionsBelow`, captions in a strip under the film while they are on. `[slug]/co-storm-page.tsx` is the example.

Ready: `hero-video`, `hero-result`, `definition`, `problem`, `audience`, `use-cases`, `feature-carousel`, `feature-scroll-swap`, `flow-diagram`, `loop-diagram`, `annotated-shot`, `screen-map`, `product-family`.

Any other part, when a page first needs it: move its function and its rules into two such files, replace `c.<slot>` and the image imports with the three props, and wrap it in `index.tsx`. Then run the check below; its captures must not change.

Some drawings have fixed places: `loop-diagram` four steps, `flow-diagram` three inputs, `problem` six worries (`a`–`f`, or with `lead` the three `a`, `b`, `e`), `audience` two readers, `screen-map` three groups.

## The effect first, the case only as an example

Every project page follows this. A case shows how the product works; it is never the product's achievement.

- Titles and large type say what the product does for anyone. Body text says how. No word of the case in either.
- The case stays in a visibly smaller, separate block tagged “예를 들면”, or in the film and the screenshots, which keep their 가상 사례 note where they show the case itself.
- Test: cover the example and the benefit is still clear. Glance at the section and you remember the benefit, not the case.

## Rules

1. **Look.** Each part should pass as a finished section of a confident brand's site. Give it one strong idea and a composition unlike its neighbours. Avoid the reflexes: small label above every title, three equal cards, everything boxed, everything centred.
2. **Width.** Use `cqi` and `@container`, never `vw` or `@media (width)`: thumbnails render at 1440px and are scaled.
3. **Phone.** Design 390px on its own. No sideways page scroll; touch targets at least 44px.
4. **Headings.** Part title `h2` (from `Heading`), then `h3`. A real page passes `as="h1"`.
5. **Colour.** Semantic tokens in light and dark. `tone="night"` stays dark in both.
6. **Behaviour.** Things that look operable work, with a keyboard too. Reduced motion shows the finished state.
7. **Truth.** Facts and quotes come from the material below or from this package. Never invent customers, reviews, numbers, prices or features. If a type needs something that does not exist, build it with content clearly marked 예시 and list it in your report. The worries on the .naeil storm page are the one exception ([recorded here](README.md#naeil-storm-page)).
8. **Sources.** Take layout ideas from the survey, never another site's text, images, logos or code.
9. **Text.** Short, plain 해요체. Say what the reader gets.

## .naeil storm material

The film, app screens and facts come from a prepared kit that is not in the repository. Everything the gallery and the pages show is already in `parts/` and `co-storm-lab/`.

- Show the real app where a part calls for a product screen. Match the theme, use the 390 screens on phones, and crop until the words are readable. Leave out the app header, account names and addresses.
- Label sample text “예시 화면”.
- No AI model names and no money amounts.
- No “가입하세요” or “써 보세요”: only allowed accounts can enter.
- One AI model plays every role: write “AI가 역할을 나눠 토론해요”, never “서로 다른 AI” or “여러 AI가 더 낫다”.
- Give a number only with its condition. A single-run value is never “보통” or “평균”.
- Car case: “가상 사례”, without a remark about translation. Report excerpts also keep “법률 자문이 아니에요”. The gallery's older drafts still carry the translation remark. The company's turns are “가상 회사의 답”; the .naeil storm page only quotes the sentence, under “예를 들면”.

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
