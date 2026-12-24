import Link from "next/link";
import { ArrowLeft, ArrowRight, CornerDownRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shot } from "../../shared/media";
import { Heading, keep, Note, phrases, Section } from "../../shared/section";
import film from "../../shared/media/film-15-6.webp";
import conclusionDark from "../../shared/media/app-conclusion-phone-dark.webp";
import conclusion from "../../shared/media/app-conclusion-phone-light.webp";
import type { PartMap } from "../../registry";
import { Announcement, AskBox, Finder, FloatingButton, SectionNav, SideIndex } from "./client";
import copy from "./copy.json";
import styles from "./way.module.css";

const c = copy.parts;

function NewsPill() {
  const t = c["announcement:b"];
  const news = c.announcement;
  return (
    <Section tone="night" className={styles.pillHero}>
      <a href={news.href} target="_blank" rel="noreferrer" className="ui-focus"><b>{news.tag}</b><span>{news.short}</span><ArrowRight aria-hidden /></a>
      <Heading align="center" size="hero" title={t.title} body={t.body}>
        <Button asChild size="lg"><Link href="/ko/design">{t.button}</Link></Button>
      </Heading>
    </Section>
  );
}

/** The path itself is the headline: each step down is larger. */
function Path() {
  const t = c.breadcrumb;
  return (
    <Section width="full" className={styles.path}>
      <nav aria-label={t.nav}>
        <ol>
          <li><Link href="/ko" className="ui-focus">{t.home}</Link></li>
          <li><CornerDownRight aria-hidden /><Link href="/ko/projects" className="ui-focus">{t.projects}</Link></li>
          <li><CornerDownRight aria-hidden /><h2 aria-current="page">{keep(t.here)}</h2><span>{t.mark}</span></li>
        </ol>
      </nav>
    </Section>
  );
}

function BackLine() {
  const t = c["breadcrumb:b"];
  return (
    <Section className={styles.back}>
      <Link href="/ko/projects" className="ui-focus"><ArrowLeft aria-hidden />{t.back}</Link>
      <Heading size="large" title={t.title} body={t.body} />
      <div><div className={styles.onWide}><Shot src={film} alt={t.alt} /></div><div className={styles.onNarrow}><Shot src={conclusion} dark={conclusionDark} alt={t.phoneAlt} /></div></div>
      <Note>{t.note}</Note>
    </Section>
  );
}

function Chapter() {
  const t = c["chapter-heading"];
  return (
    <Section width="full" flush="both" className={styles.chapter}>
      <b aria-hidden>{t.number}</b>
      <div>
        <h2>{phrases(t.title)}</h2>
        <p>{t.body}</p>
      </div>
      <ol aria-label={t.progress}>
        {t.chapters.map((name, i) => <li key={name} data-state={i < 1 ? "past" : i === 1 ? "now" : "next"} aria-current={i === 1 ? "step" : undefined}>{name}</li>)}
      </ol>
    </Section>
  );
}

export const parts: PartMap = {
  announcement: Announcement,
  "announcement:b": NewsPill,
  "section-nav": SectionNav,
  "side-index": SideIndex,
  breadcrumb: Path,
  "breadcrumb:b": BackLine,
  finder: Finder,
  "ask-box": AskBox,
  "floating-button": FloatingButton,
  "chapter-heading": Chapter,
};
