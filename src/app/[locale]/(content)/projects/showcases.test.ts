import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import en from "../../../../../messages/en.json";
import ja from "../../../../../messages/ja.json";
import ko from "../../../../../messages/ko.json";
import { stories, withPhrases } from "./co-storm-lab";
import { showcases, toVtt } from "./showcases";

const dictionaries = { en, ko, ja };

describe(".naeil storm showcase copy", () => {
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
    expect(withPhrases("賛成なのに、なぜ不安なのでしょう？")).toBe("賛成なのに、\u200bなぜ不安なのでしょう？");
  });

  it.each(Object.entries(dictionaries))("keeps the %s catalog copy in the same shape", (_, messages) => {
    const { ui, projects } = messages.site.showcase;
    expect(Object.keys(projects["co-storm-lab"])).toEqual(["name", "promise", "subline", "status", "access", "menu"]);
    expect(Object.keys(ui).sort()).toEqual(Object.keys(ko.site.showcase.ui).sort());
  });

  it.each(Object.entries(stories))("serves %s captions that match the transcript", (locale, { transcript }) => {
    const { media, video } = showcases["co-storm-lab"];
    expect(Object.keys(transcript)).toHaveLength(15);
    expect(readFileSync(`public${media}/${locale}.vtt`, "utf8")).toBe(toVtt(transcript, video!.length));
  });
});
