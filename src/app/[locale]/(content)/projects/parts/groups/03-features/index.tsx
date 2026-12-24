import type { CSSProperties } from "react";
import { Moon, Sun } from "lucide-react";
import { Frame, Shot } from "../../shared/media";
import { Heading, keep, Note, Section } from "../../shared/section";
import type { PartMap } from "../../registry";
import { Accordion, AgentReady, FeatureTabs, IconGrid, ListVisual } from "./client";
import { media } from "../../samples";
import { FeatureCarousel } from "./feature-carousel";
import { ScrollSwap } from "./feature-scroll-swap";
import copy from "./copy.json";
import { changes, firstWeekday } from "./history";
import { Crop, Screen } from "./screen";
import { screens, type ScreenName } from "./screens";
import live from "./media/live-scene-dark.webp";
import titleEn from "./media/title-en-light.webp";
import titleJa from "./media/title-ja-light.webp";
import titleKo from "./media/title-ko-light.webp";
import styles from "./features.module.css";

const c = copy.parts;

function Alternating() {
  const t = c["feature-alternating"];
  return (
    <Section width="full" className={styles.alternating}>
      <Heading size="large" title={t.title} />
      {Object.entries(t.rows).map(([key, row]) => (
        <article key={key} data-row={key}>
          <div className={styles.rowText}>
            <h3>{row.title}</h3>
            <p>{row.body}</p>
            {"note" in row && <Note example>{row.note}</Note>}
          </div>
          <div className={styles.rowShot}><div className={styles.sheet}><Screen name={key as ScreenName} alt={row.alt} /></div></div>
        </article>
      ))}
    </Section>
  );
}

function BigShot() {
  const t = c["feature-big-shot"];
  return (
    <Section tone="soft" flush="bottom" className={styles.bigShot}>
      <div className={styles.bigHead}>
        <Heading size="large" title={t.title} />
        <div><p>{t.body}</p><Note>{t.note}</Note></div>
      </div>
      <div className={styles.bigSheet}><Screen name="reading" alt={t.alt} /></div>
    </Section>
  );
}

function Bento() {
  const t = c["feature-bento"];
  return (
    <Section className={styles.bento}>
      <Heading title={t.title} />
      <ul>
        <li data-cell="share">
          <div><h3>{t.share.title}</h3><p>{t.share.body}</p></div>
          <div className={styles.sheet}><Crop name="share" alt={t.share.alt} /></div>
        </li>
        <li data-cell="language">
          <h3>{t.language.title}</h3>
          <div className={styles.titles}>
            <Shot src={titleKo} alt={t.language.ko} /><Shot src={titleJa} alt={t.language.ja} /><Shot src={titleEn} alt={t.language.en} />
          </div>
        </li>
        <li data-cell="limit">
          <svg viewBox="0 0 200 116" aria-hidden><path d="M14 104a86 86 0 0 1 172 0" /><path d="M14 104a86 86 0 0 1 172 0" pathLength="100" /></svg>
          <strong>{t.limit.mark}</strong>
          <h3>{t.limit.title}</h3><p>{t.limit.body}</p>
        </li>
        <li data-cell="download">
          <h3>{t.download.title}</h3><p>{t.download.body}</p>
          <div className={styles.sheet}><Crop name="menu" alt={t.download.alt} /></div>
        </li>
        <li data-cell="theme">
          <div className={styles.halves} role="img" aria-label={t.theme.alt}>
            <Shot src={screens.list.phone[0]} alt="" /><Shot src={screens.list.phone[1]} alt="" />
            <Sun aria-hidden /><Moon aria-hidden />
          </div>
          <h3>{t.theme.title}</h3><p>{t.theme.body}</p>
        </li>
        <li data-cell="phone">
          <h3>{t.phone.title}</h3><p>{t.phone.body}</p>
          <Frame kind="phone"><Shot src={screens.report.phone[0]} dark={screens.report.phone[1]} alt={t.phone.alt} /></Frame>
        </li>
      </ul>
      <Note>{t.note}</Note>
    </Section>
  );
}

function Cards() {
  const t = c["feature-cards"];
  return (
    <Section className={styles.cards}>
      <Heading title={t.title} />
      {Object.entries(t.cards).map(([key, card]) => (
        <article key={key} data-card={key}>
          <div className={styles.cardShot}><div className={styles.sheet}>{key === "list" ? <><Crop name="listDemo" alt={card.alt} /><Crop name="listMine" alt="" /></> : key === "details" ? <Shot src={screens.details.phone[0]} dark={screens.details.phone[1]} alt={card.alt} /> : <Screen name={key as ScreenName} alt={card.alt} />}</div></div>
          <h3>{card.title}</h3>
          <p>{card.body}</p>
          <Note example={key === "list"}>{card.note}</Note>
        </article>
      ))}
    </Section>
  );
}

function ListText() {
  const t = c["feature-list-text"];
  return (
    <Section className={styles.listText}>
      <Heading title={t.title} />
      <div>
        {Object.entries(t.groups).map(([name, items]) => (
          <section key={name}><h3>{name}</h3><ul>{items.map(item => <li key={item}>{item}</li>)}</ul></section>
        ))}
      </div>
    </Section>
  );
}

function Stack() {
  const t = c["feature-stack"];
  return (
    <Section className={styles.stack}>
      <Heading size="large" align="center" title={t.title} />
      <ol>
        {Object.entries(t.cards).map(([key, card], i) => (
          <li key={key} data-card={key} style={{ "--i": i } as CSSProperties}>
            <h3><span aria-hidden>{i + 1}</span>{card.title}</h3>
            <div><p>{card.body}</p><div className={styles.sheet}><Screen name={key as ScreenName} alt={card.alt} /></div></div>
          </li>
        ))}
      </ol>
      <Note>{t.note}</Note>
    </Section>
  );
}

function Scene() {
  const t = c["scene-fullbleed"];
  return (
    <Section tone="night" width="full" flush="both" className={styles.scene}>
      <div>
        <div className={styles.lens}><Shot src={live} alt={t.alt} /></div>
        <div className={styles.sceneText}><Heading size="hero" title={t.title} body={t.body} /><Note>{t.note}</Note></div>
      </div>
    </Section>
  );
}

const level = (count: number) => count === 0 ? 0 : count < 5 ? 1 : count < 15 ? 2 : count < 30 ? 3 : 4;

function PersonalStats() {
  const t = c["personal-stats"];
  return (
    <Section className={styles.stats}>
      <Heading title={t.title} body={keep(t.body)} />
      <div className={styles.passport}>
        <div className={styles.calendar} role="img" aria-label={t.calendar}>
          {changes.map((count, day) => <i key={day} data-level={level(count)} style={day === 0 ? { gridRowStart: firstWeekday + 1 } : undefined} />)}
        </div>
        <p className={styles.scale} aria-hidden>{t.less}{[0, 1, 2, 3, 4].map(step => <i key={step} data-level={step} />)}{t.more}</p>
        <dl>{Object.entries(t.stats).map(([key, stat]) => <div key={key} data-stat={key}><dt>{stat.name}</dt><dd>{stat.value}</dd></div>)}</dl>
      </div>
      <Note>{t.note}</Note>
    </Section>
  );
}

export const parts: PartMap = {
  "feature-alternating": Alternating,
  "feature-big-shot": BigShot,
  "feature-bento": Bento,
  "feature-tabs": FeatureTabs,
  "feature-accordion": Accordion,
  "feature-list-visual": ListVisual,
  "feature-cards": Cards,
  "feature-icon-grid": IconGrid,
  "feature-list-text": ListText,
  "feature-carousel": () => <FeatureCarousel text={c["feature-carousel"]} labels={c["feature-carousel"]} media={{ stage: screens.stage, report: screens.report, source: { ...screens.source, beside: true }, copy: screens.copy }} />,
  "feature-stack": Stack,
  "feature-scroll-swap": () => <ScrollSwap text={c["feature-scroll-swap"]} labels={c["feature-scroll-swap"]} media={media["feature-scroll-swap"]} />,
  "scene-fullbleed": Scene,
  "agent-ready": AgentReady,
  "personal-stats": PersonalStats,
};
