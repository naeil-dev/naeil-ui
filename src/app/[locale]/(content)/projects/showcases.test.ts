import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import en from "../../../../../messages/en.json";
import ja from "../../../../../messages/ja.json";
import ko from "../../../../../messages/ko.json";
import { showcases, toVtt, type ShowcaseCopy } from "./showcases";

const dictionaries = { en, ko, ja };

describe("Co-STORM-Lab showcase copy", () => {
  const copy = ko.site.showcase.projects["co-storm-lab"] as ShowcaseCopy;
  const ui = ko.site.showcase.ui;

  // Rebuild the approved draft line by line from the ko messages. Any added,
  // removed or reworded visible sentence makes this differ from the file.
  it("renders the approved Korean draft word for word", () => {
    const { problem, how, output, proof } = copy;
    const lines = [
      copy.promise, copy.subline, `(${copy.status} · ${copy.access})`,
      problem!.title, problem!.body,
      how!.title, ...Object.values(how!.steps).map((step, i) => `${i + 1}. ${step.title}: ${step.body}`),
      output!.title, output!.body, ...Object.values(output!.callouts).map(c => `· ${c.title}: ${c.body}`),
      proof!.title, `${ui.question} ${proof!.question}`,
      ...Object.values(proof!.sides).map(side => `· ${side.label}: ${side.lead ?? ""}${side.mark} ${side.count}`),
      `(작게) ${proof!.limit}`, `← ${ui.back}`,
    ];
    expect(lines.join("\n") + "\n").toBe(readFileSync("docs/showcase/co-storm-lab-approved-ko.txt", "utf8"));
  });

  it("adds only the two permitted Korean extras", () => {
    expect(copy.videoNote).toBe("영상 속 장면은 다른 예시입니다.");
    expect(copy.output!.caption).toBe("보고서 화면 시안 · 다른 주제의 예시");
    const visible = ["name", "promise", "subline", "status", "access", "videoNote", "transcript", "problem", "how", "output", "proof"];
    expect(Object.keys(copy).sort()).toEqual(visible.sort());
  });

  it.each(Object.entries(dictionaries))("keeps the %s copy in the same shape with the same figures", (_, messages) => {
    const local = messages.site.showcase.projects["co-storm-lab"] as ShowcaseCopy;
    const shape = (value: unknown): unknown => value && typeof value === "object" ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)])) : typeof value;
    expect(shape(local)).toEqual(shape(copy));
    expect(local.proof!.sides.miss.figure).toBe("1/3");
    expect(local.proof!.sides.catch.figure).toBe("6/6");
    expect(Object.keys(messages.site.showcase.ui).sort()).toEqual(Object.keys(ui).sort());
  });

  it.each(Object.keys(dictionaries))("serves %s captions that match the transcript", locale => {
    const showcase = showcases["co-storm-lab"];
    const local = dictionaries[locale as keyof typeof dictionaries].site.showcase.projects["co-storm-lab"] as ShowcaseCopy;
    expect(Object.keys(local.transcript!)).toHaveLength(14);
    expect(readFileSync(`public${showcase.media}/${locale}.vtt`, "utf8")).toBe(toVtt(local.transcript!, showcase.video!.length));
  });
});
