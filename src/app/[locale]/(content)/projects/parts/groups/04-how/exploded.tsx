import type { CSSProperties } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Heading, Section } from "../../shared/section";
import copy from "./copy.json";
import styles from "./how.module.css";

/** Real @naeil/ui parts, one per sheet. Scrolling pulls the sheets apart (CSS only). */
export function ExplodedView() {
  const t = copy.parts["exploded-view"];
  const names = Object.entries(t.layers);
  return (
    <Section width="full" className={styles.exploded}>
      <div className={styles.explodedInner}>
        <Heading size="large" title={t.title} body={t.body} />
        <div className={styles.cardStage} role="img" aria-label={t.label}>
          <div className={styles.cardStack} inert>
            <div style={{ "--z": 0 } as CSSProperties} data-sheet="base" />
            <div style={{ "--z": 1 } as CSSProperties} data-sheet="text"><b>{t.card.title}</b><p>{t.card.body}</p><span>{t.card.field}</span></div>
            <div style={{ "--z": 2 } as CSSProperties} data-sheet="field"><Input tabIndex={-1} aria-label={t.card.field} placeholder={t.card.placeholder} /></div>
            <div style={{ "--z": 3 } as CSSProperties} data-sheet="action"><Button tabIndex={-1} variant="outline">{t.card.cancel}</Button><Button tabIndex={-1}>{t.card.save}</Button></div>
          </div>
        </div>
        <dl>{names.map(([key, layer]) => <div key={key} data-sheet={key}><dt>{layer.name}</dt><dd>{layer.body}</dd></div>)}</dl>
      </div>
    </Section>
  );
}
