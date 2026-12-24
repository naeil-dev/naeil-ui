import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import inventory from "./inventory.json";
import { findAnswer } from "./groups/01-hero/answers";

const root = "src/app/[locale]/(content)/projects/parts";

describe("parts gallery", () => {
  it("numbers the 117 parts in order", () => {
    expect(inventory.parts.map(part => part.number)).toEqual(Array.from({ length: 117 }, (_, i) => i + 1));
    expect(new Set(inventory.parts.map(part => part.id)).size).toBe(117);
  });

  // Reads files instead of importing the registry, which needs CSS modules and images.
  it.each(inventory.groups)("keeps $slug to its own part ids, with copy for each", ({ slug }) => {
    const ids = inventory.parts.filter(part => part.group === slug).map(part => part.id);
    expect(readFileSync(`${root}/registry.ts`, "utf8")).toContain(`./groups/${slug}"`);
    const source = readFileSync(`${root}/groups/${slug}/index.tsx`, "utf8").split("export const parts: PartMap = {")[1];
    const keys = [...source.matchAll(/^ {2}"?([a-z][a-z0-9-]*(?::b)?)"?:/gm)].map(match => match[1]);
    const copy = JSON.parse(readFileSync(`${root}/groups/${slug}/copy.json`, "utf8"));
    expect(["draft", "final"]).toContain(copy.status);
    for (const key of [...keys, ...Object.keys(copy.parts)]) expect(ids).toContain(key.replace(/:b$/, ""));
    expect(Object.keys(copy.parts).sort()).toEqual([...keys].sort());
  });

  it("has built all 117, so none still reads 아직", () => {
    const built = inventory.groups.flatMap(({ slug }) => Object.keys(JSON.parse(readFileSync(`${root}/groups/${slug}/copy.json`, "utf8")).parts));
    expect(inventory.parts.filter(part => !built.includes(part.id)).map(part => part.number)).toEqual([]);
  });

  it("is a page only when the gallery flag adds its file extension", () => {
    expect(existsSync(`${root}/page.tsx`)).toBe(false);
    expect(existsSync(`${root}/page.gallery.tsx`)).toBe(true);
  });

  it("answers only from the recorded case", () => {
    expect(findAnswer("C-UB는 왜 바꿔야 해요?")).toBe("replace");
    expect(findAnswer("C-U와 C-UB는 뭐가 달라요?")).toBe("difference");
    expect(findAnswer("오늘 날씨")).toBeUndefined();
  });
});
