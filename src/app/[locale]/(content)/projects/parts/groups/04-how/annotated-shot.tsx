"use client";

import { useState, type CSSProperties } from "react";
import { Shot, type Pair } from "../../shared/media";
import { Heading, Note, Section } from "../../shared/section";
import styles from "./annotated-shot.module.css";

interface AnnotatedShotProps {
  text: { title: string; body: string; spots: Record<string, { title: string; body: string }>; note: string };
  labels: { alt: string; choose: string };
  media: { wide: Pair; phone: Pair };
  /** Top and height of each spot, in percent of the picture. Keyed like the spots. */
  fields: Record<string, readonly [top: number, height: number]>;
  /** The spot that is open at the start. */
  first: string;
}

export function AnnotatedShot({ text, labels, media, fields, first }: AnnotatedShotProps) {
  const keys = Object.keys(fields);
  const [now, setNow] = useState(first);
  return (
    <Section tone="soft" className={styles.annotated}>
      <Heading align="center" title={text.title} body={text.body} />
      <div className={styles.board}>
        <div className={styles.sheetShot}>
          <div className={styles.forWide}><Shot src={media.wide[0]} dark={media.wide[1]} alt={labels.alt} /></div>
          <div className={styles.forPhone}><Shot src={media.phone[0]} dark={media.phone[1]} alt={labels.alt} /></div>
          <div role="group" aria-label={labels.choose}>
            {keys.map(key => <button key={key} type="button" className="ui-focus" aria-pressed={now === key} aria-label={text.spots[key].title} style={{ top: `${fields[key][0]}%`, height: `${fields[key][1]}%` }} onClick={() => setNow(key)} />)}
          </div>
        </div>
        <dl>
          {keys.map((key, i) => <div key={key} data-side={i % 2 ? "right" : "left"} data-on={now === key} style={{ "--at": `${fields[key][0] + fields[key][1] / 2}%`, "--end": `${fields[key][0] + fields[key][1]}%` } as CSSProperties}><dt>{text.spots[key].title}</dt><dd>{text.spots[key].body}</dd></div>)}
        </dl>
      </div>
      <Note>{text.note}</Note>
    </Section>
  );
}
