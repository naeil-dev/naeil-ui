"use client";
/* eslint-disable @next/next/no-img-element -- one small site-owned picture. */

import { useEffect, useId, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { ArrowRight, Check, Clock, Copy, Download, RotateCcw, TriangleAlert, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shot } from "../../shared/media";
import { Heading, keep, Note, Section } from "../../shared/section";
import { findAnswer, type Answer } from "./answers";
import copy from "./copy.json";
import expertsDark from "./media/experts-dark.webp";
import experts from "./media/experts-light.webp";
import expertsPhoneDark from "./media/experts-phone-dark.webp";
import expertsPhone from "./media/experts-phone-light.webp";
import sourceDark from "../../shared/media/source-panel-dark.webp";
import source from "../../shared/media/source-panel-light.webp";
import shareDark from "./media/share-dark.webp";
import share from "./media/share-light.webp";
import sharePhoneDark from "./media/share-phone-dark.webp";
import sharePhone from "./media/share-phone-light.webp";
import stageDark from "../../shared/media/app-stage-phone-dark.webp";
import stage from "../../shared/media/app-stage-phone-light.webp";
import startDark from "./media/start-dark.webp";
import start from "./media/start-light.webp";
import startPhoneDark from "./media/start-phone-dark.webp";
import startPhone from "./media/start-phone-light.webp";
import styles from "./way.module.css";

export function Announcement() {
  const t = copy.parts.announcement;
  const [open, setOpen] = useState(true);
  const again = useRef<HTMLButtonElement>(null);
  const link = useRef<HTMLAnchorElement>(null);
  // The button that was pressed disappears, so focus moves to its counterpart.
  function toggle(next: boolean) {
    setOpen(next);
    requestAnimationFrame(() => (next ? link : again).current?.focus());
  }
  return (
    <Section width="full" flush="both" className={styles.news}>
      <div className={styles.strip} hidden={!open}>
        <a ref={link} href={t.href} target="_blank" rel="noreferrer"><span data-wide>{t.news}</span><span data-narrow>{t.short}</span><ArrowRight aria-hidden /></a>
        <button type="button" aria-label={t.close} onClick={() => toggle(false)}><X aria-hidden /></button>
      </div>
      <div className={styles.newsPage}>
        <Heading size="hero" title={t.title} body={t.body}>
          {!open && <Button ref={again} size="lg" variant="outline" onClick={() => toggle(true)}><RotateCcw aria-hidden />{t.again}</Button>}
        </Heading>
        <figure>
          <div aria-hidden>
            {Object.entries(t.panes).map(([key, name]) => <div key={key} data-pane={key}><b>{name}</b><i /><i /><i /><i /></div>)}
          </div>
          <figcaption><Note>{t.drawing}</Note></figcaption>
        </figure>
      </div>
    </Section>
  );
}

/** Index of the last block whose top passed 40% of the screen height. */
function useReading(count: number) {
  const box = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    const update = () => {
      const tops = [...box.current!.querySelectorAll("[data-stop]")].map(node => node.getBoundingClientRect().top);
      setCurrent(Math.max(0, tops.filter(top => top < innerHeight * 0.4).length - 1));
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => { removeEventListener("scroll", update); removeEventListener("resize", update); };
  }, [count]);
  return { box, current };
}

const screens = {
  start: [start, startDark, startPhone, startPhoneDark],
  experts: [experts, expertsDark, expertsPhone, expertsPhoneDark],
  stage: [stage, stageDark, stage, stageDark],
  share: [share, shareDark, sharePhone, sharePhoneDark],
};

export function SectionNav() {
  const t = copy.parts["section-nav"];
  const id = useId();
  const items = Object.entries(t.items);
  const { box, current } = useReading(items.length);
  return (
    <Section width="full" flush="bottom" className={styles.places}>
      <Heading size="large" align="center" title={t.title} />
      <nav aria-label={t.nav} style={{ "--at": current } as CSSProperties}>
        <ul>{items.map(([key, item], i) => <li key={key}><a href={`#${id}${key}`} aria-current={i === current || undefined} className="ui-focus">{item.name}</a></li>)}</ul>
      </nav>
      <div ref={box}>
        {items.map(([key, item]) => {
          const [wide, wideDark, narrow, narrowDark] = screens[key as keyof typeof screens];
          return (
            <article key={key} id={`${id}${key}`} data-stop data-place={key}>
              <div><h3>{item.title}</h3><p>{item.body}</p><Note>{item.note}</Note></div>
              <div>
                <div data-wide><Shot src={wide} dark={wideDark} alt={item.alt} /></div>
                <div data-narrow><Shot src={narrow} dark={narrowDark} alt={item.alt} /></div>
              </div>
            </article>
          );
        })}
      </div>
    </Section>
  );
}

/** Every chapter opens with a picture of its own answer. */
function ChapterPicture({ name }: { name: keyof typeof copy.parts["side-index"]["items"] }) {
  const p = copy.parts["side-index"].pictures;
  if (name === "read") return <ul className={styles.papers}>{p.read.map(kind => <li key={kind}><i aria-hidden /><b>{kind}</b></li>)}</ul>;
  if (name === "cannot") return <ul className={styles.papers} data-no>{p.cannot.map(kind => <li key={kind}><i aria-hidden /><b>{kind}</b><X aria-hidden /></li>)}</ul>;
  if (name === "check") return (
    <figure className={styles.proof}>
      <blockquote>{p.check.sentence} <mark>[9]</mark></blockquote>
      <div><Shot src={source} dark={sourceDark} alt={p.check.alt} /></div>
      <figcaption>{p.check.caption}</figcaption>
    </figure>
  );
  if (name === "keep") return <ul className={styles.drawers}>{p.keep.map(kept => <li key={kept}>{kept}</li>)}</ul>;
  if (name === "send") return (
    <div className={styles.sending}>
      <ul>{p.send.what.map(sent => <li key={sent}>{sent}</li>)}</ul>
      <ArrowRight aria-hidden />
      <b>{p.send.to}</b>
    </div>
  );
  return <div className={styles.quota} role="img" aria-label={p.time.alt}><b>80%</b><i /><span>{p.time.stop}</span></div>;
}

export function SideIndex() {
  const t = copy.parts["side-index"];
  const id = useId();
  const items = Object.entries(t.items);
  const { box, current } = useReading(items.length);
  return (
    <Section className={styles.reader}>
      <Heading size="large" title={t.title} body={keep(t.body)} />
      <div>
        <nav aria-label={t.nav} style={{ "--at": current, "--count": items.length } as CSSProperties}>
          <ol>{items.map(([key, item], i) => <li key={key} data-read={i <= current || undefined}><a href={`#${id}${key}`} aria-current={i === current || undefined} className="ui-focus">{item.name}</a></li>)}</ol>
        </nav>
        <div ref={box}>
          {items.map(([key, item]) => (
            <section key={key} id={`${id}${key}`} data-stop>
              <h3>{item.name}</h3>
              <ChapterPicture name={key as keyof typeof t.items} />
              {item.text.map(text => <p key={text}>{text}</p>)}
            </section>
          ))}
        </div>
      </div>
    </Section>
  );
}

type Group = keyof typeof copy.parts.finder.groups;
type Method = keyof typeof copy.parts.finder.methods;

export function Finder() {
  const t = copy.parts.finder;
  const id = useId();
  const [group, setGroup] = useState<Group>();
  const [method, setMethod] = useState<Method>();
  const all = Object.keys(t.methods) as Method[];
  const left = all.filter(key => method ? key === method : !group || t.methods[key].group === group);
  const inGroup = all.filter(key => t.methods[key].group === group);
  return (
    <Section width="full" className={styles.finder}>
      <Heading size="large" title={t.title} body={keep(t.body)} />
      <div>
        <div>
          <fieldset>
            <legend>{t.first}</legend>
            {(Object.keys(t.groups) as Group[]).map(key => (
              <label key={key}><input type="radio" name={`${id}a`} checked={group === key} onChange={() => { setGroup(key); setMethod(undefined); }} />{t.groups[key].name}</label>
            ))}
          </fieldset>
          {group && (
            <fieldset key={group}>
              <legend>{t.groups[group].question}</legend>
              {inGroup.map(key => (
                <label key={key}><input type="radio" name={`${id}b`} checked={method === key} onChange={() => setMethod(key)} />{t.methods[key].choice}</label>
              ))}
            </fieldset>
          )}
          {group && <button type="button" className="ui-focus" onClick={() => { setGroup(undefined); setMethod(undefined); }}><RotateCcw aria-hidden />{t.reset}</button>}
        </div>
        <div>
          <p role="status">{t.left} <b>{left.length}</b>{t.unit}</p>
          <ul>
            {all.map(key => (
              <li key={key} data-state={!left.includes(key) ? "out" : method ? "found" : "in"} aria-hidden={!left.includes(key) || undefined}>
                <h3>{keep(t.methods[key].name)}</h3>
                {method === key && <p>{keep(t.methods[key].body)}</p>}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <Note>{t.note}</Note>
    </Section>
  );
}

export function AskBox() {
  const t = copy.parts["ask-box"];
  const id = useId();
  const [value, setValue] = useState("");
  const [asked, setAsked] = useState<{ text: string; answer?: Answer }>();
  function submit(event: FormEvent) {
    event.preventDefault();
    if (value.trim()) setAsked({ text: value.trim(), answer: findAnswer(value) });
  }
  return (
    <Section width="full" className={styles.desk}>
      <div>
        <h2>{t.title}</h2>
        <div className={styles.talk}>
          <img src="/images/diver.png" width={256} height={256} alt="" />
          <div role="status">
            {asked && <p data-me>{asked.text}</p>}
            <p key={asked?.text}>{!asked ? keep(t.hello) : asked.answer ? t.items[asked.answer].answer : t.none}</p>
          </div>
        </div>
        <form onSubmit={submit}>
          <label htmlFor={id} className="sr-only">{t.label}</label>
          <input id={id} value={value} onChange={event => setValue(event.target.value)} placeholder={t.placeholder} maxLength={60} autoComplete="off" />
          <button type="submit">{t.button}</button>
        </form>
        <ul aria-label={t.suggest}>
          {(Object.keys(t.items) as Answer[]).map(key => (
            <li key={key}><button type="button" aria-pressed={asked?.answer === key} onClick={() => { setValue(""); setAsked({ text: t.items[key].ask, answer: key }); }}>{t.items[key].ask}</button></li>
          ))}
        </ul>
        <Note>{t.note}</Note>
      </div>
    </Section>
  );
}

export function FloatingButton() {
  const t = copy.parts["floating-button"];
  const s = t.samples;
  const id = useId();
  const toggle = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  async function copyCommand() {
    try { await navigator.clipboard.writeText(t.command); setState("copied"); } catch { setState("failed"); }
  }
  const samples: Record<keyof typeof t.items, ReactNode> = {
    button: <><Button size="lg">{s.save}</Button><Button size="lg" variant="outline">{s.cancel}</Button></>,
    switch: <><Switch id={`${id}s`} defaultChecked /><label htmlFor={`${id}s`}>{s.alarm}</label></>,
    tabs: <Tabs defaultValue="a"><TabsList><TabsTrigger value="a">{s.tabA}</TabsTrigger><TabsTrigger value="b">{s.tabB}</TabsTrigger></TabsList><TabsContent value="a">{s.tabAText}</TabsContent><TabsContent value="b">{s.tabBText}</TabsContent></Tabs>,
    input: <Input aria-label={s.field} placeholder={s.field} />,
    badge: <><Badge><Check aria-hidden />{s.done}</Badge><Badge variant="outline"><Clock aria-hidden />{s.wait}</Badge><Badge variant="outline"><TriangleAlert aria-hidden />{s.error}</Badge></>,
    checkbox: <><Checkbox id={`${id}c`} defaultChecked /><label htmlFor={`${id}c`}>{s.agree}</label></>,
  };
  return (
    <Section className={styles.shelf}>
      <Heading size="hero" title={t.title} body={t.body} />
      <dl>{Object.entries(t.items).map(([key, name]) => <div key={key}><dt>{name}</dt><dd>{samples[key as keyof typeof samples]}</dd></div>)}</dl>
      <div className={styles.float} onKeyDown={event => { if (event.key === "Escape" && open) { setOpen(false); toggle.current?.focus(); } }}>
        <div id={`${id}p`} hidden={!open}>
          <p>{t.panel}</p>
          <div><code>{t.command}</code><Button onClick={copyCommand}>{state === "copied" ? <Check aria-hidden /> : <Copy aria-hidden />}{state === "copied" ? t.copied : t.copy}</Button></div>
          <p role="status">{state === "failed" ? t.failed : ""}</p>
        </div>
        <button ref={toggle} type="button" aria-expanded={open} aria-controls={`${id}p`} onClick={() => { setOpen(!open); setState("idle"); }}>{open ? <X aria-hidden /> : <Download aria-hidden />}{open ? t.close : t.open}</button>
      </div>
    </Section>
  );
}
