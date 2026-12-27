"use client";

import { useState, type CSSProperties } from "react";
import { Shot, type Pair } from "../../shared/media";
import { Heading, Note, Section } from "../../shared/section";
import styles from "./annotated-shot.module.css";

/** Percent of the picture. */
type Spots = Record<string, readonly number[]>;

interface AnnotatedShotProps {
  text: { title: string; body?: string; spots: Record<string, { title: string; body: string }>; note?: string };
  /** `parts` describes the pictures of `media.parts`. */
  labels: { alt: string; choose: string; parts?: Record<string, string> };
  /** The spot that is open at the start. */
  first: string;
}
/** One form with its fields below each other: [top, height] of each spot, notes left and right, on a phone a note over the picture. */
interface RowProps { media: { wide: Pair; phone: Pair }; fields: Spots }
/** A form with its fields side by side: [left, top, width, height] of each spot, every note above its own column, on a phone one picture per spot under its note. */
interface ColumnProps { media: { wide: Pair; parts: Record<string, Pair> }; fields: { wide: Spots; phone: Spots } }

const box = ([left, top, width, height]: readonly number[]) => ({ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` });

export function AnnotatedShot({ text, labels, first, ...shots }: AnnotatedShotProps & (RowProps | ColumnProps)) {
  const keys = Object.keys(text.spots);
  const [now, setNow] = useState(first);
  const buttons = (style: (key: string) => CSSProperties) => (
    <div role="group" aria-label={labels.choose}>
      {keys.map(key => <button key={key} type="button" className="ui-focus" aria-pressed={now === key} aria-label={text.spots[key].title} style={style(key)} onClick={() => setNow(key)} />)}
    </div>
  );
  if ("parts" in shots.media) {
    const { media, fields } = shots as ColumnProps;
    return (
      <Section tone="soft" className={styles.annotated}>
        <Heading align="center" title={text.title} />
        <div className={styles.columns}>
          <dl>
            {keys.map(key => <div key={key} data-on={now === key} style={{ "--left": `${fields.wide[key][0]}%`, "--width": `${fields.wide[key][2]}%` } as CSSProperties}>
              <dt>{text.spots[key].title}</dt>
              <dd>{text.spots[key].body}<div className={styles.part}><Shot src={media.parts[key][0]} dark={media.parts[key][1]} alt={labels.parts?.[key] ?? ""} /><i style={box(fields.phone[key])} aria-hidden /></div></dd>
            </div>)}
          </dl>
          <div className={styles.whole}><Shot src={media.wide[0]} dark={media.wide[1]} alt={labels.alt} />{buttons(key => box(fields.wide[key]))}</div>
        </div>
      </Section>
    );
  }
  const { media, fields } = shots as RowProps;
  return (
    <Section tone="soft" className={styles.annotated}>
      <Heading align="center" title={text.title} body={text.body} />
      <div className={styles.board}>
        <div className={styles.sheetShot}>
          <div className={styles.forWide}><Shot src={media.wide[0]} dark={media.wide[1]} alt={labels.alt} /></div>
          <div className={styles.forPhone}><Shot src={media.phone[0]} dark={media.phone[1]} alt={labels.alt} /></div>
          {buttons(key => ({ top: `${fields[key][0]}%`, height: `${fields[key][1]}%` }))}
        </div>
        <dl>
          {keys.map((key, i) => <div key={key} data-side={i % 2 ? "right" : "left"} data-on={now === key} style={{ "--at": `${fields[key][0] + fields[key][1] / 2}%`, "--end": `${fields[key][0] + fields[key][1]}%` } as CSSProperties}><dt>{text.spots[key].title}</dt><dd>{text.spots[key].body}</dd></div>)}
        </dl>
      </div>
      {text.note && <Note>{text.note}</Note>}
    </Section>
  );
}
