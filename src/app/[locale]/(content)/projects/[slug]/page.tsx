/* eslint-disable @next/next/no-img-element -- pre-sized static showcase media; no image-optimizer usage. */
import { Fragment } from "react";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft } from "lucide-react";
import { Link } from "@/i18n/site-link";
import { locales, type Locale } from "@/i18n/config";
import { siteMetadata } from "@/lib/site-metadata";
import { showcases, showcaseSlugs, transcriptLines, type ShowcaseCopy } from "../showcases";
import { ShowcaseVideo } from "./showcase-video";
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
  return { locale, slug, showcase, t, copy: t.raw(`projects.${slug}`) as ShowcaseCopy };
}

export async function generateMetadata({ params }: { params: Params }) {
  const { locale, slug, copy } = await load(params);
  return siteMetadata({ locale, path: `/projects/${slug}`, title: copy.name, description: copy.subline });
}

/** Keep each comma-separated phrase of the promise on one line where it fits. */
function phrases(text: string) {
  return (text.match(/[^,、]+[,、]?/g) ?? [text]).map((part, i) => (
    <Fragment key={i}>{part.startsWith(" ") ? " " : ""}<span className={styles.phrase}>{part.trimStart()}</span></Fragment>
  ));
}

export default async function ShowcasePage({ params }: { params: Params }) {
  const { locale, showcase, t, copy } = await load(params);
  setRequestLocale(locale);
  const { media, video, steps, screen } = showcase;

  return (
    <article className={styles.page} data-showcase="">
      <section className={`${styles.beat} ${styles.hero}`} aria-labelledby="showcase-title">
        {video && (
          <>
            <ShowcaseVideo
              src={`${media}/${locale}.mp4`}
              poster={`${media}/${locale}.jpg`}
              captions={`${media}/${locale}.vtt`}
              locale={locale}
              length={video.length}
              lines={transcriptLines(copy.transcript ?? {})}
              labels={{
                video: t("ui.video", { name: copy.name }), play: t("ui.play"), pause: t("ui.pause"),
                soundOn: t("ui.soundOn"), soundOff: t("ui.soundOff"), captions: t("ui.captions"),
                captionsLabel: t("ui.captionsLabel"), transcript: t("ui.transcript"),
                playVideo: t("ui.playVideo"), error: t("ui.error"),
              }}
            />
            {copy.videoNote && <p className={styles.note}>{copy.videoNote}</p>}
          </>
        )}
        <div className={styles.heroCopy}>
          <h1 id="showcase-title">{phrases(copy.promise)}</h1>
          <p className={styles.sub}>{copy.subline}</p>
          <p className={styles.status}>({copy.status} · {copy.access})</p>
        </div>
      </section>

      {copy.problem && (
        <section className={`${styles.beat} ${styles.problem}`} aria-labelledby="problem-title">
          <h2 id="problem-title">{copy.problem.title}</h2>
          <p>{copy.problem.body}</p>
        </section>
      )}

      {copy.how && steps && (
        <section className={styles.beat} aria-labelledby="how-title">
          <header className={styles.howHead}><h2 id="how-title">{copy.how.title}</h2></header>
          <ol className={styles.steps}>
            {Object.entries(copy.how.steps).map(([key, step], i) => (
              <li key={key} className={styles.step}>
                <figure><img src={steps[key].src} alt={step.alt} width={steps[key].width} height={steps[key].height} loading="lazy" /></figure>
                <div><span className={styles.num} aria-hidden>{i + 1}</span><h3>{step.title}</h3><p>{step.body}</p></div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {copy.output && screen && (
        <section className={styles.beat} aria-labelledby="output-title">
          <header className={styles.outputHead}><h2 id="output-title">{copy.output.title}</h2><p>{copy.output.body}</p></header>
          <figure className={styles.annotated}>
            <div className={styles.shot}>
              <img src={screen.src} alt={copy.output.alt} width={screen.width} height={screen.height} loading="lazy" />
              {Object.keys(copy.output.callouts).map((key, i) => (
                <span key={key} className={styles.pin} style={{ left: `${screen.pins[key].x}%`, top: `${screen.pins[key].y}%` }} aria-hidden>{i + 1}</span>
              ))}
            </div>
            <ul className={styles.callouts}>
              {Object.values(copy.output.callouts).map((callout, i) => (
                <li key={i}><span className={styles.pin} aria-hidden>{i + 1}</span><div><h3>{callout.title}</h3><p>{callout.body}</p></div></li>
              ))}
            </ul>
            <figcaption>{copy.output.caption}</figcaption>
          </figure>
        </section>
      )}

      {copy.proof && (
        <section className={`${styles.beat} ${styles.proof}`} aria-labelledby="proof-title">
          <h2 id="proof-title">{copy.proof.title}</h2>
          <p className={styles.question}><span>{t("ui.question")}</span>{t("ui.question").endsWith("：") ? "" : " "}{copy.proof.question}</p>
          <div className={styles.versus}>
            {(["miss", "catch"] as const).map(tone => {
              const side = copy.proof!.sides[tone];
              return (
                <article key={tone} className={`${styles.side} ${styles[tone]}`} aria-labelledby={`proof-${tone}`}>
                  <h3 id={`proof-${tone}`}>{side.label}</h3>
                  <p className={styles.sideBody}>{side.lead}<mark>{side.mark}</mark></p>
                  <div className={styles.figure}><strong aria-hidden>{side.figure}</strong><p>{side.count}</p></div>
                </article>
              );
            })}
          </div>
          <p className={styles.footnote}>{copy.proof.limit}</p>
        </section>
      )}

      <nav className={styles.back} aria-label={t("ui.backLabel")}>
        <Link href="/projects" className="ui-focus"><ArrowLeft size={16} aria-hidden />{t("ui.back")}</Link>
      </nav>
    </article>
  );
}
