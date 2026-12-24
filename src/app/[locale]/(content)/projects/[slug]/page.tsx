import { Fragment } from "react";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft } from "lucide-react";
import { Link } from "@/i18n/site-link";
import { locales, type Locale } from "@/i18n/config";
import { siteMetadata } from "@/lib/site-metadata";
import { showcases, showcaseSlugs, transcriptLines, type ShowcaseCopy } from "../showcases";
import { ShowcaseVideo } from "./showcase-video";
import { stories } from "../co-storm-lab";
import { CoStormPage } from "./co-storm-page";
import styles from "./showcase.module.css";

type Params = Promise<{ locale: string; slug: string }>;

export function generateStaticParams() {
  return locales.flatMap(locale => showcaseSlugs.map(slug => ({ locale, slug })));
}

async function load(params: Params) {
  const { locale, slug } = await params;
  const showcase = showcases[slug];
  if (!showcase || !locales.includes(locale as Locale)) notFound();
  const t = await getTranslations({ locale, namespace: "site.showcase" });
  const story = slug === "co-storm-lab" ? stories[locale as Locale] : undefined;
  return { locale, slug, showcase, t, story, copy: t.raw(`projects.${slug}`) as ShowcaseCopy };
}

export async function generateMetadata({ params }: { params: Params }) {
  const { locale, slug, copy, story } = await load(params);
  return siteMetadata({ locale, path: `/projects/${slug}`, title: copy.name, description: story ? story.page["hero-video"].body : copy.subline });
}

/** Keep each comma-separated phrase of the promise on one line where it fits. */
function phrases(text: string) {
  return (text.match(/[^,、]+[,、]?/g) ?? [text]).map((part, i) => (
    <Fragment key={i}>{part.startsWith(" ") ? " " : ""}<span className={styles.phrase}>{part.trimStart()}</span></Fragment>
  ));
}

export default async function ShowcasePage({ params }: { params: Params }) {
  const { locale, showcase, t, copy, story } = await load(params);
  setRequestLocale(locale);
  const { media, video } = showcase;

  const film = video && (
    <ShowcaseVideo
      src={`${media}/${locale}.mp4`}
      poster={`${media}/${locale}.jpg`}
      captions={`${media}/${locale}.vtt`}
      captionsBelow={!!story}
      locale={locale}
      length={Math.round(video.length)}
      lines={transcriptLines(story ? story.transcript : copy.transcript ?? {})}
      labels={{
        video: t("ui.video", { name: copy.name }), play: t("ui.play"), pause: t("ui.pause"),
        soundOn: t("ui.soundOn"), soundOff: t("ui.soundOff"), captions: t("ui.captions"),
        captionsLabel: t("ui.captionsLabel"), transcript: t("ui.transcript"),
        playVideo: t("ui.playVideo"), error: t("ui.error"),
        guide: story?.page["hero-video"].guide,
      }}
    />
  );

  if (story) return <CoStormPage locale={locale as Locale} story={story} film={film} />;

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
