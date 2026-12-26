import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import story from "../../../co-storm-lab/ko.json";
import { ShowcaseVideo } from "../../../[slug]/showcase-video";
import { showcases, transcriptLines } from "../../../showcases";
import messages from "../../../../../../../../messages/ko.json";
import { Heading, keep, Note, Section } from "../../shared/section";
import { Frame, Shot } from "../../shared/media";
import { Loop } from "../../shared/motion";
import film from "../../shared/media/film-44-0.webp";
import followupDark from "../../shared/media/app-followup-dark.webp";
import followupLight from "../../shared/media/app-followup-light.webp";
import stagePhoneDark from "../../shared/media/app-stage-phone-dark.webp";
import stagePhoneLight from "../../shared/media/app-stage-phone-light.webp";
import tablePhoneDark from "../../shared/media/app-table-phone-dark.webp";
import tablePhoneLight from "../../shared/media/app-table-phone-light.webp";
import sourcePhoneDark from "../../shared/media/app-source-phone-dark.webp";
import sourcePhoneLight from "../../shared/media/app-source-phone-light.webp";
import reportDark from "../../shared/media/app-report-dark.webp";
import reportLight from "../../shared/media/app-report-light.webp";
import panelDark from "../../shared/media/source-panel-dark.webp";
import panelLight from "../../shared/media/source-panel-light.webp";
import type { PartMap } from "../../registry";
import { Ask, Chat, Install, LiveDemo } from "./client";
import { HeroResult } from "./hero-result";
import { HeroVideo } from "./hero-video";
import copy from "./copy.json";
import styles from "./hero.module.css";

const c = copy.parts;
const storm = "/ko/projects/co-storm-lab";
const media = showcases["co-storm-lab"].media;

function CenterShot() {
  const t = c["hero-center-shot"];
  return (
    <Section flush="bottom" className={styles.center}>
      <Heading size="hero" align="center" title={t.title} body={t.body}>
        <Button asChild size="lg"><Link href={storm}>{t.button}</Link></Button>
      </Heading>
      <figure>
        <figcaption>{t.caption}</figcaption>
        <div className={styles.wideShot}>
          <Frame kind="window"><Shot src={reportLight} dark={reportDark} alt={t.reportAlt} /><i className={styles.pressed} aria-hidden /></Frame>
          <Frame className={styles.panel}><Shot src={panelLight} dark={panelDark} alt={t.alt} /></Frame>
        </div>
        <Frame kind="phone" className={styles.phoneShot}>
          <Shot src={tablePhoneLight} dark={tablePhoneDark} alt={t.reportAlt} />
          <div className={styles.sheet}><Shot src={sourcePhoneLight} dark={sourcePhoneDark} alt={t.alt} /></div>
        </Frame>
      </figure>
    </Section>
  );
}

function Split() {
  const t = c["hero-split"];
  return (
    <Section width="full" flush="both" className={styles.split}>
      <Heading size="hero" title={t.title} body={t.body}>
        <Button asChild size="lg" variant="outline"><Link href={storm}>{t.button}<ArrowRight aria-hidden /></Link></Button>
      </Heading>
      <figure>
        <Loop src={`${media}/ko-experts.mp4`} poster={`${media}/ko-experts.jpg`} label={t.video} />
        <figcaption>{t.caption}</figcaption>
      </figure>
    </Section>
  );
}

function StormFilm() {
  const ui = messages.site.showcase.ui;
  return (
    <ShowcaseVideo
      src={`${media}/ko.mp4`} poster={`${media}/ko.jpg`} captions={`${media}/ko.vtt`} locale="ko"
      length={Math.round(showcases["co-storm-lab"].video!.length)}
      lines={transcriptLines(story.transcript)}
      labels={{ ...ui, video: ui.video.replace("{name}", ".naeil storm") }}
    />
  );
}

function Photo() {
  const t = c["hero-photo"];
  return (
    <Section width="full" flush="both" className={styles.photo}>
      <Heading size="hero" align="center" title={t.title} body={t.body}>
        <Button asChild size="lg"><Link href="/ko/projects">{t.button}</Link></Button>
      </Heading>
    </Section>
  );
}

/** Second layout for the discussion: the real stage first, the promise under it. */
function Stage() {
  const t = c["hero-chat:b"];
  return (
    <Section tone="soft" className={styles.stage}>
      <figure>
        <div className={styles.stageWide}><Shot src={followupLight} dark={followupDark} alt={t.alt} /></div>
        <div className={styles.stagePhone}><Shot src={stagePhoneLight} dark={stagePhoneDark} alt={t.phoneAlt} /></div>
      </figure>
      <div className={styles.stageText}>
        <Heading size="hero" title={t.title} />
        <div><p>{t.body}</p><Note>{t.caption}</Note></div>
      </div>
    </Section>
  );
}

/* eslint-disable @next/next/no-img-element -- existing decorative site artwork. */
function Minimal() {
  const t = c["hero-minimal"];
  return (
    <Section width="text" className={styles.minimal}>
      <img src="/images/jellyfish.png" alt="" width={256} height={256} />
      <Heading size="hero" align="center" title={t.title} body={t.body} />
      <Link href={storm} className="ui-focus">{t.button}<ArrowRight aria-hidden size={18} /></Link>
    </Section>
  );
}

function Chip({ band, extra }: { band: string; extra: string }) {
  const pins = Array.from({ length: 11 }, (_, i) => <i key={i} style={{ "--i": i } as CSSProperties} />);
  return (
    <div className={styles.chipStage} aria-hidden>
      <div className={styles.chip}>
        <div className={styles.pins}>{pins}</div>
        <div className={styles.pins} data-side="far">{pins}</div>
        <div className={styles.chipBase} />
        <div className={styles.chipFront} />
        <div className={styles.chipSide} />
        <div className={styles.chipTop}>
          <b>C-UB</b>
          <span>{band}</span>
          <span>{extra}</span>
        </div>
      </div>
    </div>
  );
}

function ObjectHero() {
  const t = c["hero-object"];
  return (
    <Section tone="night" width="full" className={styles.object}>
      <Chip band={t.band} extra={t.extra} />
      <Heading size="hero" title={t.title} body={t.body} />
      <Note>{t.caption}</Note>
    </Section>
  );
}

function CaseStudy() {
  const t = c["hero-casestudy"];
  return (
    <Section width="full" flush="both" className={styles.study}>
      <div className={styles.studyTop}>
        <Heading size="large" title={t.title} />
      </div>
      <div className={styles.studyBottom}>
        <figure><Shot src={film} alt={t.alt} /><figcaption>{t.caption}</figcaption></figure>
        <div>
          <p>{keep(t.body)}</p>
          <dl>{Object.entries(t.facts).map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
        </div>
      </div>
    </Section>
  );
}

export const parts: PartMap = {
  "hero-center-shot": CenterShot,
  "hero-split": Split,
  "hero-video": () => <HeroVideo text={c["hero-video"]} film={<StormFilm />} />,
  "hero-photo": Photo,
  "hero-input": Ask,
  "hero-live-demo": LiveDemo,
  "hero-install": Install,
  "hero-result": () => <HeroResult text={c["hero-result"]} paper={c["hero-result"].paper} source={c["hero-result"].source} />,
  "hero-chat": Chat,
  "hero-chat:b": Stage,
  "hero-minimal": Minimal,
  "hero-object": ObjectHero,
  "hero-casestudy": CaseStudy,
};
