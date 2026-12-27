import type { Locale } from "@/i18n/config";
import type { FilmText } from "../showcases";
import { pairs } from "../parts/shared/media";
import ko from "./ko.json";
import ja from "./ja.json";
import en from "./en.json";

/** One language: the visible text and the labels by part id, and the film transcript, whose times are its own. */
export type Story = Pick<typeof ko, "page" | "labels"> & FilmText;

export const stories: Record<Locale, Story> = { en, ko, ja };

const names = [
  "hero-ask", "hero-picks", "hero-cost",
  "criteria-wide", "criteria-question", "criteria-options", "criteria-scale",
  "card-review-ask", "card-review", "card-office-ask", "card-office", "card-customer-ask", "card-customer",
] as const;

/** The app pictures of one language, `media/<locale>/<name>-<light|dark>.webp`, and `fields.json`: where the three spots are on the criteria pictures. They are crops of captures of the app; docs/showcase/parts.md says how they were made. */
export async function pictures(locale: Locale) {
  const all = await pairs(names, file => import(`./media/${locale}/${file}.webp`));
  const { default: fields } = await import(`./media/${locale}/fields.json`) as { default: Record<"wide" | "phone", Record<string, number[]>> };
  return {
    run: { ask: all["hero-ask"], picks: all["hero-picks"], cost: all["hero-cost"] },
    criteria: { wide: all["criteria-wide"], parts: { question: all["criteria-question"], options: all["criteria-options"], scale: all["criteria-scale"] } },
    fields,
    cards: { review: all["card-review"], office: all["card-office"], customer: all["card-customer"] },
    asks: { review: all["card-review-ask"], office: all["card-office-ask"], customer: all["card-customer-ask"] },
  };
}
