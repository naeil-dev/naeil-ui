"use client";

import { useState, type CSSProperties } from "react";
import { ChevronsLeftRight, Download, Ellipsis, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shot } from "../../shared/media";
import { Heading, keep, Note, Section } from "../../shared/section";
import copy from "./copy.json";
import jaPhoneDark from "./media/ja-phone-dark.webp";
import jaPhone from "./media/ja-phone-light.webp";
import jaDark from "./media/ja-wide-dark.webp";
import ja from "./media/ja-wide-light.webp";
import koPhoneDark from "./media/ko-phone-dark.webp";
import koPhone from "./media/ko-phone-light.webp";
import koDark from "./media/ko-wide-dark.webp";
import ko from "./media/ko-wide-light.webp";
import styles from "./compare.module.css";

const c = copy.parts;

export function BeforeAfter() {
  const t = c["before-after"];
  const [at, setAt] = useState(50);
  return (
    <Section tone="soft" className={styles.before}>
      <Heading size="large" align="center" title={t.title} body={t.body} />
      <div className={styles.slider} style={{ "--at": `${at}%` } as CSSProperties}>
        <div className={styles.wide}><Shot src={ko} dark={koDark} alt={t.afterAlt} /></div>
        <div className={styles.phone}><Shot src={koPhone} dark={koPhoneDark} alt={t.afterAlt} /></div>
        <div className={styles.cover}>
          <div className={styles.wide}><Shot src={ja} dark={jaDark} alt={t.beforeAlt} /></div>
          <div className={styles.phone}><Shot src={jaPhone} dark={jaPhoneDark} alt={t.beforeAlt} /></div>
        </div>
        <input type="range" min={0} max={100} value={at} onChange={event => setAt(Number(event.target.value))}
          aria-label={t.slider} aria-valuetext={t.position.replace("{before}", String(at)).replace("{after}", String(100 - at))} />
        <span className={styles.handle} aria-hidden><i><ChevronsLeftRight /></i></span>
      </div>
      <p className={styles.sides}><b>{t.before}</b><b>{t.after}</b></p>
      <Note>{t.note}</Note>
    </Section>
  );
}

const ring = [[160, 34], [262, 108], [223, 228], [97, 228], [58, 108]];

/** How questions travel in each way of working. Dots are roles, all played by one AI. */
function Diagram({ kind }: { kind: "moderator" | keyof typeof c.versus.others }) {
  const line = (from: number[], to: number[], key: string | number) => <path key={key} d={`M${from} L${to}`} />;
  return (
    <svg viewBox="0 0 320 270" aria-hidden data-kind={kind}>
      {kind === "moderator" && ring.map((dot, i) => line([160, 140], dot, i))}
      {kind === "peers" && ring.flatMap((from, i) => ring.slice(i + 1).map((to, j) => line(from, to, `${i}-${j}`)))}
      {kind === "roles" && <path d="M34 140H286" />}
      {kind === "basic" && <circle cx="160" cy="140" r="116" data-ring />}
      {(kind === "moderator" || kind === "peers") && ring.map(([x, y]) => <circle key={x + y} cx={x} cy={y} r="22" />)}
      {kind === "roles" && [34, 97, 160, 223, 286].map((x, i) => <circle key={x} cx={x} cy="140" r={i === 0 ? 30 : 18} data-main={i === 0 || undefined} />)}
      {kind === "basic" && [[118, 92], [208, 100], [222, 176], [148, 206], [88, 160]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="18" />)}
      {(kind === "moderator" || kind === "basic") && <circle cx="160" cy="140" r="34" data-main />}
    </svg>
  );
}

export function Versus() {
  const t = c.versus;
  const [name, setName] = useState<keyof typeof t.others>("peers");
  const other = t.others[name];
  return (
    <Section width="full" className={styles.versus}>
      <div className={styles.versusHead}>
        <Heading title={t.title} />
        <div role="group" aria-label={t.label}>
          {Object.entries(t.others).map(([key, { tab }]) => <button key={key} type="button" className="ui-focus" aria-pressed={key === name} onClick={() => setName(key as typeof name)}>{tab}</button>)}
        </div>
      </div>
      <div className={styles.ring}>
        <div data-side="fixed"><Diagram kind="moderator" /><h3>{t.fixed.name}</h3><ul>{t.fixed.facts.map(fact => <li key={fact}>{keep(fact)}</li>)}</ul></div>
        <div data-side="other" aria-live="polite"><Diagram kind={name} /><h3>{other.name}</h3><ul>{other.facts.map(fact => <li key={fact}>{keep(fact)}</li>)}</ul></div>
      </div>
      <Note>{t.note}</Note>
    </Section>
  );
}

const glyphs = { default: Download, outline: X, ghost: Ellipsis, destructive: Trash2 };

export function ModelLineup() {
  const t = c["model-lineup"];
  const [state, setState] = useState<keyof typeof t.states>("plain");
  return (
    <Section className={styles.lineup}>
      <Heading size="large" align="center" title={t.title} body={t.body} />
      <div role="group" aria-label={t.label}>
        {Object.entries(t.states).map(([key, label]) => <button key={key} type="button" className="ui-focus" aria-pressed={key === state} onClick={() => setState(key as typeof state)}>{label}</button>)}
      </div>
      <ul>
        {(Object.keys(t.models) as (keyof typeof t.models)[]).map(key => {
          const model = t.models[key], Icon = glyphs[key];
          return (
            <li key={key} data-model={key}>
              <div><Button type="button" variant={key} disabled={state === "off"}>{state === "icon" && <Icon aria-hidden />}{model.demo}</Button></div>
              <h3>{model.name}</h3><code>{model.code}</code><p>{model.body}</p>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
