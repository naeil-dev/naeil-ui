import copy from "./copy.json";

const items = copy.parts["ask-box"].items;
export type Answer = keyof typeof items;

/** The prepared answer whose everyday words appear most often in the question. Spaces are ignored. */
export function findAnswer(text: string): Answer | undefined {
  const typed = text.toLowerCase().replace(/\s/g, "");
  const scored = (Object.keys(items) as Answer[]).map(key => ({
    key, score: typed === items[key].ask.replace(/\s/g, "") ? 99 : items[key].words.split(" ").filter(word => typed.includes(word)).length,
  })).sort((a, b) => b.score - a.score);
  return scored[0].score ? scored[0].key : undefined;
}
