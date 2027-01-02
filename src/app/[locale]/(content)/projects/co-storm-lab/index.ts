import type { Locale } from "@/i18n/config";
import type { FilmText } from "../showcases";
import { pairs } from "../parts/shared/media";
import moderator from "../parts/shared/media/face-moderator.svg";
import regulation from "../parts/shared/media/face-regulation.svg";
import purchasing from "../parts/shared/media/face-purchasing.svg";
import engineering from "../parts/shared/media/face-engineering.svg";
import sales from "../parts/shared/media/face-sales.svg";
import audit from "../parts/shared/media/face-audit.svg";
import ko from "./ko.json";
import ja from "./ja.json";
import en from "./en.json";

/** One language: the visible text and the labels by part id, and the film transcript. */
export type Story = Pick<typeof ko, "page" | "labels"> & FilmText;

export const stories: Record<Locale, Story> = { en, ko, ja };

/** The faces of the drawing, the same in every language. */
export const table = {
  center: moderator,
  seats: [
    { face: regulation, color: "#d3a13c" }, { face: purchasing, color: "#a678d0" }, { face: engineering, color: "#3fb3c4" },
    { face: sales, color: "#c478c9" }, { face: audit, color: "#4fae80" },
  ],
};

/** The app pictures of one language: `media/<locale>/<name>-<light|dark>.webp`. To change one, replace the file. */
export async function pictures(locale: Locale) {
  const { "card-role": role, "card-method": method, ...turns } = await pairs(["turn-question", "turn-answer", "turn-recheck", "card-role", "card-method"], file => import(`./media/${locale}/${file}.webp`));
  return {
    steps: { flowQuestion: turns["turn-question"], flowAnswer: turns["turn-answer"], flowFollowup: turns["turn-recheck"] },
    cards: { role: { wide: role, phone: role }, method: { wide: method, phone: method } },
  };
}

/**
 * Japanese has no spaces, and only some browsers can find its phrases. So the text carries its own break
 * points (zero width spaces): after punctuation, and after hiragana before the next word, but
 * not after a short word that belongs to the next one. Together with
 * `word-break: keep-all` every browser breaks there and nowhere else. The last rule is for a title whose
 * end is wider than a 360px phone.
 */
export function withPhrases<T>(value: T): T {
  if (typeof value === "string") return value.replace(/(?<=[、。・：])(?=[^、。…」）？・：])|(?<=[ぁ-ん])(?<!問い(?=直)|一か(?=所)|呼び(?=出)|その|どの|前の|なぜ|先に|みんな|もっと|自信の|ひと(?=[言目])|書き(?=足)|話し(?=終))(?=[^ぁ-ん、。…」）？・：方])|(?<=討論して)(?=もらい)/g, "\u200b") as T;
  if (Array.isArray(value)) return value.map(withPhrases) as T;
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, withPhrases(item)])) as T;
  return value;
}
