import type { ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import { localePath } from "@/naeil-locale";
import { withPhrases } from "../co-storm-lab";
import { pictures, type Story } from "../jev";
import { CenterShot } from "../parts/groups/01-hero/hero-center-shot";
import { HeroVideo } from "../parts/groups/01-hero/hero-video";
import { Definition } from "../parts/groups/02-why/definition";
import { Problem } from "../parts/groups/02-why/problem";
import { UseCases } from "../parts/groups/02-why/use-cases";
import { ScrollSwap } from "../parts/groups/03-features/feature-scroll-swap";
import { AnnotatedShot } from "../parts/groups/04-how/annotated-shot";
import { SingleQuote } from "../parts/groups/06-proof/single-quote";

/** The Jev page in every language. One line is one section: add, remove or move lines here. */
export async function JevPage({ locale, story, film }: { locale: Locale; story: Story; film: ReactNode }) {
  const { page: copy, labels } = locale === "ja" ? { ...story, page: withPhrases(story.page) } : story;
  const { run, criteria, fields, cards, asks } = await pictures(locale);
  return (
    <>
      <HeroVideo as="h1" fit="screen" text={copy["hero-video"]} film={film} />
      <Problem lead text={copy.problem} />
      <Definition text={copy.definition} labels={labels.definition} />
      <ScrollSwap text={copy["feature-scroll-swap"]} />
      <SingleQuote text={{ ...copy["single-quote"], ...copy["single-quote"].lead }} />
      <CenterShot night text={copy.app} labels={labels.app} media={{ run }} />
      <AnnotatedShot text={copy["annotated-shot"]} labels={labels["annotated-shot"]} media={criteria} fields={fields} first="options" />
      <UseCases text={copy["use-cases"]} labels={labels["use-cases"]} media={cards} asks={asks} href={localePath("main", "/projects", locale)} />
    </>
  );
}
