import type { ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import { localePath } from "@/naeil-locale";
import { pictures, table, withPhrases, type Story } from "../co-storm-lab";
import { HeroResult } from "../parts/groups/01-hero/hero-result";
import { HeroVideo } from "../parts/groups/01-hero/hero-video";
import { Audience } from "../parts/groups/02-why/audience";
import { Problem } from "../parts/groups/02-why/problem";
import { FeatureCarousel } from "../parts/groups/03-features/feature-carousel";
import { ScrollSwap } from "../parts/groups/03-features/feature-scroll-swap";
import { FlowDiagram } from "../parts/groups/04-how/flow-diagram";
import styles from "./co-storm-page.module.css";

/** The Co-STORM-Lab page in every language. One line is one section: add, remove or move lines here. */
export async function CoStormPage({ locale, story, film }: { locale: Locale; story: Story; film: ReactNode }) {
  const { steps, cards } = await pictures(locale);
  const { page: copy, labels } = locale === "ja" ? withPhrases(story) : story;
  return (
    <article className={styles.page} data-showcase="">
      <HeroVideo as="h1" fit="screen" text={copy["hero-video"]} film={film} />
      <Problem lead text={copy.problem} example={labels.problem.example} />
      <FlowDiagram text={copy["flow-diagram"]} labels={story.labels["flow-diagram"]} table={table} />
      <ScrollSwap view="top" text={copy["feature-scroll-swap"]} labels={story.labels["feature-scroll-swap"]} media={steps} />
      <HeroResult size="large" text={copy["hero-result"]} {...labels["hero-result"]} />
      <FeatureCarousel text={copy["feature-carousel"]} labels={story.labels["feature-carousel"]} media={cards} />
      <Audience text={copy.audience} href={localePath("main", "/projects", locale)} />
    </article>
  );
}
