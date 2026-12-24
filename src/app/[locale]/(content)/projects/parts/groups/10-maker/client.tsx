"use client";

import { useId, useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Heading, keep, Section } from "../../shared/section";
import copy from "./copy.json";
import pages from "./pages.json";
import styles from "./maker.module.css";

type Finding = keyof typeof pages.at;

/** pages.json: length of each surveyed page and where a section type starts, in px. Counted 2026-12-24. */
export function Research() {
  const t = copy.parts["research-process"];
  const name = useId();
  const [finding, setFinding] = useState<Finding>("cta-band");
  const at = new Map(pages.at[finding].map(([page, y]) => [page, y / pages.heights[page]]));
  return (
    <Section className={styles.research}>
      <Heading size="large" title={t.title} body={t.body} />
      <fieldset>
        <legend className="sr-only">{t.legend}</legend>
        {Object.entries(t.findings).map(([key, item]) => (
          <label key={key} data-on={finding === key}>
            <input type="radio" name={name} checked={finding === key} onChange={() => setFinding(key as Finding)} />
            <b>{pages.at[key as Finding].length}{t.unit}</b><span>{item.title}</span>
          </label>
        ))}
      </fieldset>
      <figure>
        <div className={styles.axis} aria-hidden><span>{t.axis.top}</span><span>{t.axis.bottom}</span></div>
        <div className={styles.bars} role="img" aria-label={`${t.total} ${at.size}${t.unit}: ${t.findings[finding].title}`}>
          {pages.heights.map((_, page) => <i key={page} data-on={at.has(page)} style={{ "--at": at.get(page) } as CSSProperties} />)}
        </div>
        <figcaption>{t.chart}</figcaption>
      </figure>
    </Section>
  );
}

const day = (date: string) => Date.parse(date) / 864e5;

export function History() {
  const t = copy.parts["version-history"];
  const [index, setIndex] = useState(t.versions.length - 1);
  const start = day("2026-03-01");
  const now = t.versions[index];
  const [, month, date] = now.date.split("-").map(Number);
  return (
    <Section width="full" className={styles.history}>
      <div className={styles.historyHead}>
        <Heading title={keep(t.title)} />
        <div>
          <Button variant="outline" size="icon" aria-label={t.previous} aria-disabled={index === 0} onClick={() => setIndex(Math.max(0, index - 1))}><ArrowLeft aria-hidden /></Button>
          <Button variant="outline" size="icon" aria-label={t.next} aria-disabled={index === t.versions.length - 1} onClick={() => setIndex(Math.min(t.versions.length - 1, index + 1))}><ArrowRight aria-hidden /></Button>
        </div>
      </div>
      <div className={styles.now} aria-live="polite" key={now.v}>
        <p>{now.v}</p>
        <div><time dateTime={now.date}>2026년 {month}월 {date}일</time><p>{now.text}</p></div>
      </div>
      <div className={styles.ruler} style={{ "--day": day(now.date) - start } as CSSProperties}>
        <div>
          {[3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(m => <span key={m} aria-hidden style={{ "--day": day(`2026-${String(m).padStart(2, "0")}-01`) - start } as CSSProperties}>{m}월</span>)}
          {t.versions.map(({ v, date }, i) => (
            <button key={v} type="button" tabIndex={-1} aria-label={`${v}`} aria-current={i === index} style={{ "--day": day(date) - start } as CSSProperties} onClick={() => setIndex(i)} />
          ))}
        </div>
      </div>
    </Section>
  );
}
