"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shot } from "../../shared/media";
import { Heading, Note, Section } from "../../shared/section";
import copy from "./copy.json";
import styles from "./how.module.css";
import method from "./media/walk-method-light.webp";
import methodDark from "./media/walk-method-dark.webp";
import methodPhone from "./media/walk-method-phone-light.webp";
import methodPhoneDark from "./media/walk-method-phone-dark.webp";
import live from "./media/walk-live-light.webp";
import liveDark from "./media/walk-live-dark.webp";
import livePhone from "./media/walk-live-phone-light.webp";
import livePhoneDark from "./media/walk-live-phone-dark.webp";
import question from "./media/walk-question-light.webp";
import questionDark from "./media/walk-question-dark.webp";
import questionPhone from "./media/walk-question-phone-light.webp";
import questionPhoneDark from "./media/walk-question-phone-dark.webp";
import file from "./media/walk-file-light.webp";
import fileDark from "./media/walk-file-dark.webp";
import filePhone from "./media/walk-file-phone-light.webp";
import filePhoneDark from "./media/walk-file-phone-dark.webp";

const c = copy.parts;

/* ---- 36 ---- */
const walk = {
  method: [method, methodDark, methodPhone, methodPhoneDark],
  live: [live, liveDark, livePhone, livePhoneDark],
  question: [question, questionDark, questionPhone, questionPhoneDark],
  file: [file, fileDark, filePhone, filePhoneDark],
};
type Walk = keyof typeof walk;

export function StepsScroll() {
  const t = c["steps-scroll"];
  const scenes = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState<Walk>("method");
  useEffect(() => {
    // The scene crossing the middle of the screen is the current one.
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) setNow((entry.target as HTMLElement).dataset.scene as Walk);
    }, { rootMargin: "-45% 0px -50% 0px" });
    for (const scene of scenes.current!.children) observer.observe(scene);
    return () => observer.disconnect();
  }, []);
  function go(key: string) {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scenes.current!.querySelector(`[data-scene="${key}"]`)!.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  }
  return (
    <Section className={styles.walk}>
      <Heading size="large" title={t.title} />
      <nav aria-label={t.nav}>
        <ol>{Object.entries(t.items).map(([key, item]) => <li key={key}><button type="button" className="ui-focus" aria-current={now === key ? "step" : undefined} onClick={() => go(key)}>{item.name}</button></li>)}</ol>
      </nav>
      <div ref={scenes} className={styles.scenes}>
        {Object.entries(t.items).map(([key, item]) => {
          const [light, dark, phone, phoneDark] = walk[key as Walk];
          return <article key={key} data-scene={key}>
            <h3>{item.title}</h3>
            <p>{item.body}</p>
            <div className={styles.scene}>
              <div className={styles.forWide}><Shot src={light} dark={dark} alt={item.alt} /></div>
              <div className={styles.forPhone}><Shot src={phone} dark={phoneDark} alt={item.alt} /></div>
            </div>
          </article>;
        })}
        <Note>{t.note}</Note>
      </div>
    </Section>
  );
}

/* ---- 40 ---- */
/** What is printed on each plate, in the plate's own flat 300 × 300 space. */
const prints = {
  conclusion: <><rect x="34" y="60" width="232" height="26" rx="6" /><rect x="34" y="106" width="232" height="26" rx="6" /><rect x="34" y="152" width="140" height="26" rx="6" /></>,
  report: <>{[40, 124, 208].map(y => <g key={y}><rect x="34" y={y} width="96" height="16" rx="5" /><rect x="34" y={y + 28} width="232" height="8" rx="4" opacity=".6" /><rect x="34" y={y + 46} width="190" height="8" rx="4" opacity=".6" /></g>)}</>,
  talk: <>{[30, 98, 166, 234].map((y, i) => <g key={y}><circle cx={i % 2 ? 250 : 50} cy={y + 20} r="18" /><rect x={i % 2 ? 70 : 84} y={y} width="146" height="42" rx="14" opacity=".6" /></g>)}</>,
  source: <>{[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => <rect key={i} x={34 + (i % 3) * 82} y={34 + Math.floor(i / 3) * 82} width="66" height="68" rx="6" opacity={[1, 5].includes(i) ? 1 : .5} />)}</>,
  record: <>{[180, 90, 220, 130, 60, 160].map((w, i) => <rect key={i} x="34" y={36 + i * 40} width={w} height="18" rx="4" opacity=".75" />)}</>,
};
type Plate = keyof typeof prints;

export function Layers() {
  const t = c["layers-diagram"];
  const keys = Object.keys(prints) as Plate[];
  const [now, setNow] = useState<Plate>("source");
  return (
    <Section className={styles.layers}>
      <svg viewBox="0 0 680 720" role="img" aria-label={t.label}>
        {[...keys].reverse().map(key => {
          const i = keys.indexOf(key);
          return <g key={key} className={styles.plate} data-plate={key} data-on={now === key} style={{ "--y": `${i * 92}px` } as CSSProperties} onClick={() => setNow(key)}>
            <g transform="translate(310 12) matrix(.866 .5 -.866 .5 0 0)">
              <rect x="14" y="14" width="300" height="300" rx="16" className={styles.edge} />
              <rect width="300" height="300" rx="16" />
              <g className={styles.print}>{prints[key]}</g>
            </g>
          </g>;
        })}
      </svg>
      <div>
        <Heading size="large" title={t.title} />
        <ul aria-label={t.label}>
          {keys.map(key => <li key={key}><button type="button" className="ui-focus" aria-pressed={now === key} data-plate={key} onClick={() => setNow(key)}><i aria-hidden /><span><b>{t.layers[key].name}</b><span>{t.layers[key].body}</span></span></button></li>)}
        </ul>
        <Note>{t.note}</Note>
      </div>
    </Section>
  );
}

/* ---- 44 ---- */
export function CodeExample() {
  const t = c["code-example"];
  const [variant, setVariant] = useState<keyof typeof t.variants>("outline");
  const [size, setSize] = useState<keyof typeof t.sizes>("lg");
  const [state, setState] = useState<"copied" | "failed">();
  const lines = ['import { Button } from "@naeil/ui/ui";', "", "<Button", ...(variant === "default" ? [] : [`  variant="${variant}"`]), ...(size === "default" ? [] : [`  size="${size}"`]), ">", `  ${t.button}`, "</Button>"];
  async function copyCode() {
    try { await navigator.clipboard.writeText(lines.join("\n")); setState("copied"); } catch { setState("failed"); }
  }
  const choices = (legend: string, options: Record<string, string>, value: string, set: (key: never) => void) => (
    <fieldset>
      <legend>{legend}</legend>
      {Object.entries(options).map(([key, name]) => <label key={key}><input type="radio" name={`how-${legend}`} checked={value === key} onChange={() => { set(key as never); setState(undefined); }} /><span>{name}</span></label>)}
    </fieldset>
  );
  return (
    <Section width="full" flush="both" className={styles.code}>
      <div className={`${styles.codeSide} dark`}>
        <Heading size="large" title={t.title} body={t.body} />
        <pre tabIndex={0} className="ui-focus" aria-label="코드"><code>{lines.map((line, i) => <span key={i} data-changed={/^ {2}(variant|size)/.test(line)}>{line || " "}</span>)}</code></pre>
        <Button variant="outline" onClick={copyCode}>{state === "copied" ? <Check aria-hidden /> : <Copy aria-hidden />}<span aria-live="polite">{state ? t[state] : t.copy}</span></Button>
      </div>
      <div className={styles.codeResult}>
        <div role="group" aria-label={t.result} data-size={size}><Button variant={variant} size={size}>{t.button}</Button></div>
        <div>{choices(t.variant, t.variants, variant, setVariant)}{choices(t.size, t.sizes, size, setSize)}</div>
      </div>
    </Section>
  );
}
