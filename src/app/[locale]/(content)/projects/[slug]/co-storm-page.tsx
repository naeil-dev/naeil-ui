import type { Locale } from "@/i18n/config";
import { localePath } from "@/naeil-locale";
import { pictures, table, withPhrases, type Story } from "../co-storm-lab";
import { HeroResult } from "../parts/groups/01-hero/hero-result";
import { Audience } from "../parts/groups/02-why/audience";
import { Problem } from "../parts/groups/02-why/problem";
import { FeatureCarousel } from "../parts/groups/03-features/feature-carousel";
import { ScrollSwap } from "../parts/groups/03-features/feature-scroll-swap";
import { FlowDiagram } from "../parts/groups/04-how/flow-diagram";

/** The storm page in every language. One line is one section: add, remove or move lines here. */
export async function CoStormPage({ locale, story }: { locale: Locale; story: Story }) {
  const { steps, cards } = await pictures(locale);
  const { page: copy, labels } = locale === "ja" ? withPhrases(story) : story;
  return (
    <>
      <Problem lead text={copy.problem} />
      <FlowDiagram text={copy["flow-diagram"]} labels={story.labels["flow-diagram"]} table={table} />
      <ScrollSwap view="top" text={copy["feature-scroll-swap"]} labels={story.labels["feature-scroll-swap"]} media={steps} />
      <HeroResult size="large" text={copy["hero-result"]} {...labels["hero-result"]} />
      <FeatureCarousel text={copy["feature-carousel"]} labels={story.labels["feature-carousel"]} media={cards} />
      <Audience text={copy.audience} href={localePath("main", "/projects", locale)} />
    </>
  );
}
