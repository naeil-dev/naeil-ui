import { existsSync, readFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import en from "../../../../../messages/en.json";
import ja from "../../../../../messages/ja.json";
import ko from "../../../../../messages/ko.json";
import { stories, withPhrases } from "./co-storm-lab";
import { stories as jevStories } from "./jev";
import { filmsFor, projectKeys, showcaseLinks, showcases, showcaseSlugs, toVtt, type FilmText, type Showcase, type ShowcaseCopy } from "./showcases";

const dictionaries = { en, ko, ja };

describe("storm showcase copy", () => {
  // The texts are replaced as a file, so check what a new file could break.
  describe.each(Object.entries(stories))("page text in %s", (locale, { page, labels, transcript }) => {
    const text = JSON.stringify([page, labels, transcript]);

    it("has a label for every picture", () => {
      const keys = (value: object) => Object.keys(value).sort();
      expect(keys(labels["feature-scroll-swap"].steps)).toEqual(keys(page["feature-scroll-swap"].steps));
      expect(keys(labels["feature-carousel"].cards)).toEqual(keys(page["feature-carousel"].cards));
      expect(Object.keys(page["feature-carousel"].cards)).toEqual(["role", "method"]);
    });

    it("keeps the rules of docs/showcase/parts.md", () => {
      const { made, legal, notes, never, remark, car } = {
        ko: { made: "가상 사례", legal: "가상 사례 · 법률 자문이 아니에요", notes: /1분 영상|이해를 돕기|실제 이용자|이끄는 방식|모든 역할은|준비한 회사|휴대폰 화면|실제 앱 화면|발췌/, never: /서로 다른 AI|여러 AI|가입하세요|써 보세요/, remark: /일본어|번역/, car: /부품|시험 차|시제|견적서|자동차|규제|미국|교체|C-UB?/ },
        ja: { made: "架空の事例", legal: "架空の事例・法的助言ではありません", notes: /1分の動画|わかりやすく示した|実際の利用者|進め方の流れ|役割はすべて|あらかじめ決めた|スマートフォン幅|実際のアプリ|抜粋/, never: /複数のAI|異なるAI|登録してください/, remark: /韓国語|日本語/, car: /部品|試作車|見積り|規制|米国|交換|C-UB?/ },
        en: { made: "Fictional case", legal: "Fictional case · Not legal advice", notes: /1-minute|Illustrative|real user|moderated flow|Every role is|is a preset answer|Mobile-sized|Real app screen|excerpt/i, never: /different AIs|multiple AIs|sign up|try it/i, remark: /Japanese|Korean|translat/, car: /\bparts?\b|prototype|\bcars?\b|regulation|\bUS\b|replace|C-UB?/ },
      }[locale]!;
      expect(text).not.toMatch(/abstorm|GPT|Claude|Gemini|[$₩¥]\d|\d[원円]/i);
      expect(text).not.toMatch(never);
      // The pages do not mention that the case is translated. This one sentence is about what the app does with a report, so only its exact wording may pass.
      expect(text.replace("보고서는 다른 언어로 번역해 파일로 받을 수 있어요.", "")).not.toMatch(remark);
      // The case is named under the film, the app screen and the report. No other side notes.
      for (const line of [page["hero-video"].caption, page["feature-scroll-swap"].note]) expect(line).toBe(made);
      expect(page["hero-result"].caption).toBe(legal);
      expect(text).not.toMatch(notes);
      for (const id of ["problem", "flow-diagram", "feature-carousel"] as const) expect(page[id]).not.toHaveProperty("note");
      expect(page["hero-video"]).not.toHaveProperty("guide");
      // Words of the car case stay inside the example slots.
      const general = JSON.stringify(page, (key, value) => /^(example|more$|note$|caption$)/.test(key) ? undefined : value);
      expect(general).toContain(page["hero-result"].points.split);
      expect(general).not.toMatch(car);
    });

    it("is written in its own language", () => {
      if (locale !== "ko") expect(text).not.toMatch(/[ㄱ-ㆎ가-힣]/);
      if (locale !== "ja") expect(text).not.toMatch(/[ぁ-ヿ]/);
      if (locale === "en") expect(text).not.toMatch(/[一-鿿]/);
    });
  });

  it("marks where a Japanese line may break without changing its text", () => {
    expect(withPhrases("専門家役が、前の回答を踏まえて問い直します。進め方")).toBe("専門家役が、\u200b前の回答を\u200b踏まえて\u200b問い直します。\u200b進め方");
    expect(withPhrases("部品を一か所にまとめる")).toBe("部品を\u200b一か所にまとめる");
    expect(withPhrases("賛成なのに、なぜ不安なのでしょう？")).toBe("賛成なのに、\u200bなぜ不安なのでしょう？");
  });

  it("keeps a list a list", () => expect(withPhrases({ a: ["前の回答を踏まえて", 1] })).toEqual({ a: ["前の回答を\u200b踏まえて", 1] }));

  it.each(Object.entries(dictionaries))("keeps the %s catalog copy in the same shape", (_, messages) => {
    const { ui, projects } = messages.site.showcase;
    for (const card of Object.values(projects)) expect(Object.keys(card)).toEqual(["name", "promise", "subline", "status", "access", "menu"]);
    expect(Object.keys(ui).sort()).toEqual(Object.keys(ko.site.showcase.ui).sort());
  });

});

// docs/showcase/parts.md, rule 10. The test names no model either: it lists the names that may stand on the page and finds every other one.
describe("names of other companies and their models", () => {
  const allowed = "A|AIs?|B|Bryo|GPT|GPT-family|I|Jev|Model|Pranit|Reddit|Sharma|Simon|TypeSafe|VPN|Vercel|Willison|by|naeil|Delivery|No|Packaging|Price|Yes";
  // Korean and Japanese: every word in Latin letters. English: every capital inside a sentence, or a word with a number.
  const names = (text: string, locale: string) => (text.match(locale === "en" ? /(?<=[a-z,] )[A-Z][\w-]*|[A-Za-z]+-\d[\w.-]*/g : /[A-Za-z][\w-]*/g) ?? []).filter(name => !new RegExp(`^(?:${allowed})$`).test(name));
  const bare = /GPT(?! 계열|系|-family)/;

  it("finds a name but not the hint of its kind", () => {
    for (const [locale, text] of [["ko", "모델 Abcde는 가벼워요"], ["ja", "Abcde-9は軽量です"], ["en", "Compare it with Abcde"], ["en", "abcde-9 is light"]]) expect(names(text, locale)).toHaveLength(1);
    expect("GPT-0").toMatch(bare);
    for (const [locale, text] of [["ko", "모델 A는 GPT 계열 경량 모델"], ["ja", "モデルAはGPT系の軽量モデル"], ["en", "Here Model A is a light GPT-family model"]]) {
      expect(names(text, locale)).toEqual([]);
      expect(text).not.toMatch(bare);
    }
  });

  it.each(Object.entries(jevStories))("stay out of the Jev texts in %s", (locale, story) => {
    const texts: string[] = [];
    const { name, ...copy } = dictionaries[locale as "ko"].site.showcase.projects.jev;
    expect(name).toBe("jev test");
    JSON.stringify([story, copy], (key, value) => { if (typeof value === "string" && key !== "href") texts.push(value); return value; });
    expect(texts.flatMap(text => names(text, locale))).toEqual([]);
    expect(texts.join("\n")).not.toMatch(bare);
  });
});

const pages: Record<string, Record<string, FilmText>> = { "co-storm-lab": stories, jev: jevStories };
const credits = Object.values(showcases).flatMap(project => project.films?.flatMap(film => "model" in film ? [film.model] : []) ?? []);

describe.each(showcaseSlugs)("films of %s", slug => {
  const project = showcases[slug];
  const editions = Object.entries(dictionaries).map(([locale, messages]) => {
    const { ui, projects } = messages.site.showcase;
    const card: ShowcaseCopy = projects[slug as keyof typeof projects];
    return { locale, ui, card, text: pages[slug]?.[locale] ?? card };
  });

  it("has distinct names and folders, each with at least one language", () => {
    const films = project.films ?? [];
    const ids = films.flatMap(film => "id" in film ? [film.id] : []);
    expect(new Set(ids).size).toBe(ids.length);
    if (films.length > 1) {
      const names = films.flatMap(film => "model" in film ? [film.model.trim()] : []);
      expect(new Set(names.filter(Boolean)).size).toBe(films.length);
    }
    for (const id of ids) {
      expect(id).toMatch(/^[a-z0-9-]+$/);
      expect(editions.some(({ text }) => text.transcripts?.[id])).toBe(true);
    }
  });

  it.each(editions)("serves $locale captions for every available film and keeps credits out of the copy", ({ locale, ui, card, text }) => {
    const copy = JSON.stringify([ui, card, text]).toLowerCase();
    for (const name of credits) expect(copy).not.toContain(name.toLowerCase());
    if (!project.films) return;
    if (slug === "co-storm-lab" || slug === "jev") expect(Object.keys(text.transcript ?? {})).toHaveLength(slug === "jev" ? 10 : 12);
    const films = filmsFor(project, locale, text);
    expect(films[0].base).toBe(`${project.media}/${locale}`);
    for (const { base, transcript, length } of films) {
      expect(Object.keys(transcript).length).toBeGreaterThan(0);
      for (const ext of ["mp4", "jpg"]) expect(existsSync(`public${base}.${ext}`)).toBe(true);
      expect(readFileSync(`public${base}.vtt`, "utf8")).toBe(toVtt(transcript, length));
    }
  });
});

it("only offers the films with words in this language, best first", () => {
  const film = { model: "A", length: 10 };
  const project = { media: "/test", films: [film, { id: "b", model: "B", length: 20 }] } satisfies Showcase;
  const transcript = { "0:00": "Start" };
  expect(filmsFor(project, "en", { transcript }).map(f => f.model)).toEqual(["A"]);
  expect(filmsFor(project, "ko", { transcript, transcripts: { b: transcript } }).map(f => f.base)).toEqual(["/test/ko", "/test/b/ko"]);
});

describe("colours of the pages", () => {
  // Every css and tsx file under projects/ that the pages of their own import, directly or not.
  const files = new Set<string>();
  const visit = (file: string) => {
    if (files.has(file)) return;
    files.add(file);
    for (const [, path] of readFileSync(file, "utf8").matchAll(/(?:from|import) "(\.[^"]+)"/g)) {
      const base = resolve(dirname(file), path);
      const found = [base, `${base}.tsx`].find(name => /\.(css|tsx)$/.test(name) && existsSync(name));
      if (found) visit(found);
    }
  };
  for (const page of ["co-storm-page", "jev-page", "showcase-video", "page"]) visit(resolve(import.meta.dirname, `[slug]/${page}.tsx`));

  // docs/showcase/parts.md, rule 5: black shadows and masks, and the app's own colours for its roles.
  const roles = /#(7f95ee|3fb3c4|a678d0|4fae80|c478c9|d3a13c|dd7fa6)\b/g;
  const names = "white|black|gr[ae]y|silver|red|orange|yellow|gold|green|teal|blue|navy|purple|violet|pink|brown|beige|ivory";
  const written = new RegExp(`#[\\da-f]{3,8}\\b|\\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\\([^)]*\\)?|(?<=[:,(]\\s*|="|[ ])(?:${names})(?=\\s*[;,)}"]|\\s+\\d)`, "gi");
  const byHand = (source: string) => source
    .replace(/\/\*[\s\S]*?\*\//g, "").replace(/(?:box-shadow|mask-image):[^;}]*/g, value => value.replace(/rgb\(0 0 0 \/ [.\d]+\)|#000\b/g, ""))
    .replace(roles, "").match(written) ?? [];

  it("finds a colour written by hand", () => {
    expect(byHand('a { color: #fff; background: rgb(0 0 0 / .5); box-shadow: 0 1px rgb(0 0 0 / .5), 0 1px red; border: 1px solid white }')).toHaveLength(4);
    expect(byHand("a { color: var(--info); white-space: nowrap; mask-image: linear-gradient(#000, transparent) }")).toEqual([]);
  });

  it("uses the system's colours only", () => {
    expect(files.size).toBeGreaterThan(20);
    expect([...files].flatMap(file => byHand(readFileSync(file, "utf8")).map(colour => `${relative(import.meta.dirname, file)}: ${colour}`))).toEqual([]);
  });
});

describe("Jev showcase copy", () => {
  const rules = {
    ko: {
      ours: /^우리 측정 결과/, never: /우리 AI|최신 Jev|가장 정확|틀리지 않|누구나|완전히 같은 조건|벤치마크|청구|가입하세요|써 보세요/,
      side: /20\d\d|\d+월|\d+일|실제 앱|이름만 바|요약해 옮|원문을|한 번 측정|(?<![\d,])1회/,
      notes: ["2026년 9월", "12월 26일", "실제 앱 화면", "모델 이름만 바꿈", "영어 원문을 요약해 옮겼어요", "한 번 측정했어요", "1회 측정"], plain: "질문 10만 건당 2.64달러, 문의 1,000건, 일마다 달라요",
    },
    ja: {
      ours: /^naeil調べ/, never: /私たちのAI|自社のAI|最新のJev|最も正確|いちばん正確|間違えません|間違えない|誰でも|まったく同じ条件|ベンチマーク|請求|登録してください|お試しください/,
      side: /20\d\d|\d+月|\d+日|実際の(?:アプリ|画面)|名前だけ|要約し|原文|一度だけ測|(?<![\d,])1回/,
      notes: ["2026年9月", "12月26日", "実際のアプリ画面", "モデルの名前だけ変更", "英語の原文を要約しました", "一度だけ測定", "1回測定"], plain: "質問10万件あたり2.64ドル、問い合わせ1,000件、1つ選ぶ",
    },
    en: {
      ours: /^Our test results/, never: /\bour AI\b|latest Jev|most accurate|never wrong|anyone can|exactly the same conditions|benchmark|\bbill(?:s|ed)?\b|sign up|try it/i,
      side: /20\d\d|\b(?:January|February|March|April|June|July|August|September|October|November|December)\b|\bMay \d|actual (?:app|screen)|names? (?:were |was )?changed|shortened|translat|measured once|\b(?:one|1|single) run\b/i,
      notes: ["September 2026", "December 26", "May 3", "Actual app screen", "names changed", "Shortened translation", "Measured once", "one run each"], plain: "Cost per 100,000 questions, 1,000 tickets. You may add more",
    },
  };

  it.each(Object.values(rules))("knows a side note from a plain number: $plain", ({ side, notes, plain }) => {
    for (const note of notes) expect(note).toMatch(side);
    expect(plain).not.toMatch(side);
  });

  it.each(Object.entries(dictionaries))("stands with every project in the %s catalog", (locale, messages) => {
    expect(showcaseSlugs).toEqual(["co-storm-lab", "jev"]);
    const { projects } = messages.site.showcase;
    expect(projectKeys).toEqual(["co-storm-lab", "jev", "naeil-ui"]);
    expect(Object.keys(projects)).toEqual(projectKeys);
    expect(showcaseLinks({ raw: slug => projects[slug as "jev"] }).map(link => link.name)).toEqual(["storm", "jev test", "naeil-ui"]);
    expect(jevStories).toHaveProperty(locale);
  });

  it.each(Object.entries(jevStories))("keeps the rules of docs/showcase/parts.md in %s", (locale, { page, labels, transcript }) => {
    const { ours, never, side } = rules[locale as "ko"], card = dictionaries[locale as "ko"].site.showcase.projects.jev;
    // Rule 11: no side notes. Conditions and originals are in docs/showcase/parts.md; an address may hold a date.
    const shown = JSON.stringify([card, page, transcript], (key, value) => key === "href" ? undefined : value);
    expect(shown.match(side)).toBeNull();
    expect(page.app.caption).toMatch(ours);
    const text = JSON.stringify([card, page, labels, transcript]);
    expect(shown).not.toMatch(never);
    // `ask` repeats the words of a customer, who may speak of a charge.
    expect(JSON.stringify(labels, (key, value) => key === "ask" ? undefined : value)).not.toMatch(never);
    if (locale !== "ko") expect(text).not.toMatch(/[ㄱ-ㆎ가-힣]/);
    if (locale !== "ja") expect(text).not.toMatch(/[ぁ-ヿ]/);
    if (locale === "en") expect(text).not.toMatch(/[一-鿿]/);
    for (const step of Object.values(page["feature-scroll-swap"].steps)) expect(step.source).toEqual({ text: expect.stringMatching(/\S/), href: expect.stringMatching(/^https:/) });
    for (const voice of [page["single-quote"].lead, ...page["single-quote"].more]) expect(voice).toMatchObject({ name: expect.any(String), about: expect.any(String), href: expect.stringMatching(/^https:/) });
    // Every language has the same slots, the same addresses and a description for every picture.
    const slots = (value: unknown, path = ""): string[] => value && typeof value === "object" ? Object.entries(value).flatMap(([key, item]) => slots(item, `${path}/${key}`)) : [path + (String(value).startsWith("https:") ? value : "")];
    expect(slots([page, labels])).toEqual(slots([jevStories.ko.page, jevStories.ko.labels]));
    expect(Object.keys(transcript)).toHaveLength(Object.keys(jevStories.ko.transcript).length);
    expect(Object.keys(labels["use-cases"].cards)).toEqual(Object.keys(page["use-cases"].cards));
    expect(Object.keys(labels.definition.shapes)).toEqual(Object.keys(page.definition.shapes));
  });
});
