import copy from "./copy.json";

const items = copy.parts["cta-input"].items;
export type Item = keyof typeof items;

/** First part whose name or everyday words match. Spaces are ignored, so "확인칸" finds "확인 칸". */
export function findItem(text: string): Item | undefined {
  const typed = text.toLowerCase().replace(/\s/g, "").replace(/(이|가|을|를)$/, "");
  if (!typed) return;
  return (Object.keys(items) as Item[]).find(key => [items[key].name.replace(/\s/g, ""), ...items[key].words.split(" ")]
    .some(word => word.startsWith(typed) || (word.length > 1 && typed.includes(word)) || word === typed));
}
