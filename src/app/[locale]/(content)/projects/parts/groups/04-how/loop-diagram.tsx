"use client";

import { useId, useState } from "react";
import { useSteps } from "../../shared/motion";
import { Heading, Section } from "../../shared/section";
import styles from "./loop-diagram.module.css";

interface LoopDiagramProps {
  /** Exactly four steps: the ring has four places. */
  text: { title: string; steps: Record<string, { name: string; body: string }>; exit: string; exitBody: string };
  labels: { label: string; list: string };
}

export function LoopDiagram({ text, labels }: LoopDiagramProps) {
  const keys = Object.keys(text.steps);
  const arrow = useId();
  const { ref, step } = useSteps<HTMLDivElement>(keys.length, 1100);
  const [picked, setPicked] = useState<number>();
  const now = picked ?? Math.min(step, keys.length) - 1;
  const at = [[250, 430], [70, 250], [250, 70], [430, 250]];
  return (
    <Section width="full" className={styles.loopPart}>
      <div ref={ref} className={styles.loopInner}>
        <svg viewBox="0 0 500 600" role="img" aria-label={labels.label}>
          <defs><marker id={arrow} viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M1 1 L8 5 L1 9" className={styles.arrow} /></marker></defs>
          {[0, 1, 2, 3].map(i => {
            const point = (deg: number) => `${250 + 180 * Math.cos(deg * Math.PI / 180)} ${250 + 180 * Math.sin(deg * Math.PI / 180)}`;
            return <path key={i} d={`M${point(90 + i * 90 + 21)} A180 180 0 0 1 ${point(180 + i * 90 - 23)}`} className={styles.track} data-on={now >= i} markerEnd={`url(#${arrow})`} />;
          })}
          <path d="M250 484 V528" className={styles.track} data-on={now >= 3} markerEnd={`url(#${arrow})`} />
          {keys.map((key, i) => <g key={key} className={styles.node} data-on={now === i} data-past={now > i}>
            <circle cx={at[i][0]} cy={at[i][1]} r="56" />
            <text x={at[i][0]} y={at[i][1] + 7} textAnchor="middle">{text.steps[key].name}</text>
          </g>)}
          <rect x="180" y="540" width="140" height="52" rx="26" className={styles.exit} />
          <text x="250" y="573" textAnchor="middle" className={styles.exitName}>{text.exit}</text>
        </svg>
        <div>
          <Heading size="large" title={text.title} />
          <ol aria-label={labels.list}>
            {keys.map((key, i) => <li key={key}><button type="button" className="ui-focus" aria-pressed={now === i} onClick={() => setPicked(i)}><b>{text.steps[key].name}</b><span>{text.steps[key].body}</span></button></li>)}
          </ol>
          <p className={styles.exitText}>{text.exitBody}</p>
        </div>
      </div>
    </Section>
  );
}
