import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Heading, keep, Note, phrases, Section } from "../../shared/section";
import type { PartMap } from "../../registry";
import copy from "./copy.json";
import releases from "./releases.json";
import styles from "./proof.module.css";

const c = copy.parts;

/* 66 The glare on one side, the quiet on the other */
function OwnResult() {
  const t = c["own-result"];
  return (
    <Section width="full" flush="both" className={styles.result}>
      <div className={styles.glare}>
        <Heading size="large" title={t.title} body={t.body} />
        <p className={styles.count}><b>{t.before.count}</b>{t.before.unit}</p>
        <div className={styles.strip} aria-hidden>{Array.from({ length: 30 }, (_, i) => <i key={i} />)}</div>
        <p><strong>{t.before.name}</strong>{t.before.body}</p>
      </div>
      <div className={styles.quiet}>
        <p className={styles.count}><b>{t.after.count}</b>{t.after.unit}</p>
        <div className={styles.strip} aria-hidden>{Array.from({ length: 30 }, (_, i) => <i key={i} />)}</div>
        <p><strong>{t.after.name}</strong>{t.after.body}</p>
        <Note>{keep(t.caption)}</Note>
      </div>
    </Section>
  );
}

/* 67 One scale for all four bars: bytes over the whole package */
const whole = 8_431_376;
const fetched = { ja: 413.6 * 1024, ko: 293.2 * 1024, en: 76.6 * 1024 };
function Benchmark() {
  const t = c.benchmark;
  return (
    <Section width="full" className={styles.benchmark}>
      <Heading size="large" title={t.title} body={t.body} />
      <dl>
        <div data-bar="whole"><dt>{t.whole.name}</dt><dd style={{ "--part": 1 } as CSSProperties}><i aria-hidden /><b>{t.whole.size}</b></dd></div>
      </dl>
      <h3>{t.group}</h3>
      <dl>
        {(Object.keys(fetched) as (keyof typeof fetched)[]).map(key => (
          <div key={key}><dt>{t.rows[key].name}</dt><dd style={{ "--part": fetched[key] / whole } as CSSProperties}><i aria-hidden /><b>{t.rows[key].size}</b></dd></div>
        ))}
      </dl>
      <Note>{t.caption}</Note>
    </Section>
  );
}

/* 68 The numbers are the picture */
function BigNumbers() {
  const t = c["big-numbers"];
  return (
    <Section width="full" className={styles.numbers}>
      <Heading title={t.title} />
      <ul>{Object.entries(t.items).map(([key, item]) => <li key={key} data-number={key}><b>{item.count}</b><div><h3>{item.name}</h3><p>{item.body}</p></div></li>)}</ul>
    </Section>
  );
}

/* 69 Every release is a dot, stacked by week; the last four are told in words */
const start = Date.UTC(2026, 2, 1);
const week = (date: string) => Math.floor((Date.parse(date) - start) / (7 * 86_400_000));
const weeks = Array.from({ length: week("2026-12-24") + 1 }, (_, i) => releases.filter(date => week(date) === i).length);
const repo = "https://github.com/naeil-dev/naeil-ui";
const day = new Intl.DateTimeFormat("ko-KR", { month: "long", day: "numeric", timeZone: "UTC" });
function Releases() {
  const t = c["oss-stats"];
  const latest = releases.slice(-4).reverse();
  return (
    <Section width="full" tone="night" className={styles.releases}>
      <Heading size="large" title={t.title} body={t.body}>
        <Button asChild size="lg" variant="outline"><a href={repo}>{t.link}<ArrowUpRight aria-hidden /></a></Button>
      </Heading>
      <div className={styles.dots} role="img" aria-label={t.chart} style={{ "--weeks": weeks.length } as CSSProperties}>
        {weeks.map((count, i) => <span key={i}>{Array.from({ length: count }, (_, n) => <i key={n} />)}</span>)}
        {[3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(month => <small key={month} style={{ gridColumnStart: week(`2026-${String(month).padStart(2, "0")}-01`) + 1 }}>{t.month.replace("{n}", String(month))}</small>)}
      </div>
      <p className={styles.legend}><i aria-hidden />{t.legend}</p>
      <h3>{t.recent}</h3>
      <ul>
        {Object.entries(t.releases).map(([version, text], i) => (
          <li key={version}><a className="ui-focus" href={`${repo}/releases/tag/v${version}`}><b>{version}</b><span>{text}</span><time dateTime={latest[i]}>{day.format(Date.parse(latest[i]))}</time><ArrowUpRight aria-hidden /></a></li>
        ))}
      </ul>
      <Note>{t.caption}</Note>
    </Section>
  );
}

/* 70 One sentence, nothing else */
function SingleQuote() {
  const t = c["single-quote"];
  return (
    <Section width="full" flush="both" className={styles.quote}>
      <figure>
        <blockquote>{phrases(t.quote)}</blockquote>
        <figcaption><b>{keep(t.source)}</b>{t.about}</figcaption>
      </figure>
    </Section>
  );
}

/** Keys are inventory ids. See docs/showcase/parts.md. */
export const parts: PartMap = {
  "own-result": OwnResult,
  "benchmark": Benchmark,
  "big-numbers": BigNumbers,
  "oss-stats": Releases,
  "single-quote": SingleQuote,
};
