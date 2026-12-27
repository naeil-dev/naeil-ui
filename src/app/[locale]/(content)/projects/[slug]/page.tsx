import { Fragment, type ReactNode } from "react";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft } from "lucide-react";
import { Link } from "@/i18n/site-link";
import { locales, type Locale } from "@/i18n/config";
import { siteMetadata } from "@/lib/site-metadata";
import { filmsFor, showcaseCatalog, showcaseSlugs, type FilmText } from "../showcases";
import { ShowcaseVideo } from "./showcase-video";
import { stories as stormStories } from "../co-storm-lab";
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
  sections: (film: ReactNode) => ReactNode;
}

/** The projects with a page of their own. The others show their catalog copy. */
function ownPage(slug: string, locale: Locale): OwnPage | undefined {
  if (slug === "co-storm-lab") {
    const story = stormStories[locale];
    return { description: story.page["hero-video"].body, film: story, sections: film => <CoStormPage locale={locale} story={story} film={film} /> };
  }
  if (slug === "jev") {
    const story = jevStories[locale];
    return { film: story, sections: film => <JevPage locale={locale} story={story} film={film} /> };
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
  const { locale, slug, showcase: { copy, media, films }, own } = await load(params);
  const metadata = await siteMetadata({ locale, path: `/projects/${slug}`, title: copy.name, description: own?.description ?? copy.subline });
  if (films && metadata.openGraph?.url) {
    const images = [new URL(`${media}/${locale}.jpg`, metadata.openGraph.url)];
    metadata.openGraph.images = images;
    metadata.twitter = { ...metadata.twitter, images };
  }
  return metadata;
}

/** Keep each comma-separated phrase of the promise on one line where it fits. */
function phrases(text: string) {
  return (text.match(/[^,、]+[,、]?/g) ?? [text]).map((part, i) => (
    <Fragment key={i}>{part.startsWith(" ") ? " " : ""}<span className={styles.phrase}>{part.trimStart()}</span></Fragment>
  ));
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
        filmBy: t("ui.filmBy"),
        video: t("ui.video", { name: copy.name }), play: t("ui.play"), pause: t("ui.pause"),
        soundOn: t("ui.soundOn"), soundOff: t("ui.soundOff"), captions: t("ui.captions"),
        captionsLabel: t("ui.captionsLabel"), transcript: t("ui.transcript"),
        playVideo: t("ui.playVideo"), error: t("ui.error"),
      }}
    />
  );

  if (own) return <article className={styles.story} data-showcase="">{own.sections(film)}</article>;

  // A project without its own page: the film if it has one, and its catalog copy.
  return (
    <article className={styles.page} data-showcase="">
      <section className={`${styles.beat} ${styles.hero}`} aria-labelledby="showcase-title">
        {film}
        <div className={styles.heroCopy}>
          <h1 id="showcase-title">{phrases(copy.promise)}</h1>
          <p className={styles.sub}>{copy.subline}</p>
          <p className={styles.status}>({copy.status} · {copy.access})</p>
        </div>
      </section>

      <nav className={styles.back} aria-label={t("ui.backLabel")}>
        <Link href="/projects" className="ui-focus"><ArrowLeft size={16} aria-hidden />{t("ui.back")}</Link>
      </nav>
    </article>
  );
}
