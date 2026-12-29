import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft } from "lucide-react";
import { Link } from "@/i18n/site-link";
import { locales, type Locale } from "@/i18n/config";
import { siteMetadata } from "@/lib/site-metadata";
import { filmsFor, showcaseCatalog, showcaseSlugs, type FilmText } from "../showcases";
import { PageHeader } from "@/components/typography";
import Image from "next/image";
import project from "../../project-head.module.css";
import { Note } from "../parts/shared/section";
import { ShowcaseVideo } from "./showcase-video";
import { stories as stormStories, withPhrases } from "../co-storm-lab";
import { stories as jevStories } from "../jev";
import { CoStormPage } from "./co-storm-page";
import { JevPage } from "./jev-page";
import styles from "./showcase.module.css";

type Params = Promise<{ locale: string; slug: string }>;

export function generateStaticParams() {
  return showcaseSlugs.flatMap(slug => locales.map(locale => ({ locale, slug })));
}

interface OwnPage {
  /** For search results and shared links, instead of the subline of the card. */
  description?: string;
  film: FilmText;
  caption?: string;
  sections: ReactNode;
}

/** The projects with a page of their own. The others show their catalog copy. */
function ownPage(slug: string, locale: Locale): OwnPage | undefined {
  if (slug === "co-storm-lab") {
    const story = stormStories[locale];
    return {
      description: story.page["hero-video"].body,
      caption: story.page["hero-video"].caption,
      film: story,
      sections: <CoStormPage locale={locale} story={story} />,
    };
  }
  if (slug === "jev") {
    const story = jevStories[locale];
    return { film: story, sections: <JevPage locale={locale} story={story} /> };
  }
}

async function load(params: Params) {
  const { locale, slug } = await params;
  if (!locales.includes(locale as Locale) || !showcaseSlugs.includes(slug)) notFound();
  const t = await getTranslations({ locale, namespace: "site.showcase" });
  const showcase = showcaseCatalog(await getTranslations({ locale, namespace: "site.showcase.projects" })).find(project => project.slug === slug)!;
  return { locale, slug, showcase, t, own: ownPage(slug, locale as Locale) };
}

export async function generateMetadata({ params }: { params: Params }) {
  const { locale, slug, showcase: { copy }, own } = await load(params);
  return siteMetadata({ locale, path: `/projects/${slug}`, title: copy.name, description: own?.description ?? copy.subline });
}

export default async function ShowcasePage({ params }: { params: Params }) {
  const { locale, showcase, t, own } = await load(params);
  setRequestLocale(locale);

  const { copy } = showcase;
  const films = filmsFor(showcase, locale, own?.film ?? copy);
  const film = films.length > 0 && (
    <ShowcaseVideo
      films={films}
      captionsBelow={!!own}
      locale={locale}
      labels={{
        filmMaker: t.raw("ui.filmMaker"),
        video: t("ui.video", { name: copy.name }), play: t("ui.play"), pause: t("ui.pause"),
        soundOn: t("ui.soundOn"), soundOff: t("ui.soundOff"), captions: t("ui.captions"),
        captionsLabel: t("ui.captionsLabel"), transcript: t("ui.transcript"),
        playVideo: t("ui.playVideo"), error: t("ui.error"),
      }}
    />
  );

  return (
    <article className={styles.story} data-showcase="">
      <section className={styles.intro} aria-labelledby="showcase-title">
        <div className={project.head} data-project={showcase.slug}>
          <PageHeader className={styles.head} titleId="showcase-title" title={copy.name} description={withPhrases(copy.promise)} />
          <Image src={showcase.iconSrc ?? "/images/fish.png"} alt="" width={220} height={220}
            sizes="(max-width: 639px) 72px, 224px" className={styles.icon} />
        </div>
        {film}
        {own?.caption && <Note>{own.caption}</Note>}
      </section>
      {own ? own.sections : (
        <nav className={styles.back} aria-label={t("ui.backLabel")}>
          <Link href="/projects" className="ui-focus"><ArrowLeft size={16} aria-hidden />{t("ui.back")}</Link>
        </nav>
      )}
    </article>
  );
}
