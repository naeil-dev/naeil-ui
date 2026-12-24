"use client";
/* eslint-disable @next/next/no-img-element -- one pre-sized poster. */

import { useId, useState, useSyncExternalStore, type FormEvent } from "react";
import { ArrowUpRight, Check, Copy, Mail, Share2 } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { keep, Note, phrases, Section } from "../../shared/section";
import copy from "./copy.json";
import { findItem, type Item } from "./find";
import styles from "./next.module.css";

const docs = "https://github.com/naeil-dev/naeil-ui/blob/v0.22.1/docs/components/";

function Sample({ item }: { item: Item }) {
  const s = copy.parts["cta-input"].samples;
  const id = useId();
  switch (item) {
    case "button": return <><Button size="lg">{s.save}</Button><Button size="lg" variant="outline">{s.cancel}</Button></>;
    case "switch": return <><Switch id={id} defaultChecked /><label htmlFor={id}>{s.alarm}</label></>;
    case "checkbox": return <><Checkbox id={id} defaultChecked /><label htmlFor={id}>{s.agree}</label></>;
    case "input": return <Input aria-label={s.email} placeholder={s.email} />;
    case "tabs": return <Tabs defaultValue="a"><TabsList><TabsTrigger value="a">{s.tabA}</TabsTrigger><TabsTrigger value="b">{s.tabB}</TabsTrigger></TabsList><TabsContent value="a">{s.tabAText}</TabsContent><TabsContent value="b">{s.tabBText}</TabsContent></Tabs>;
    case "badge": return <><Badge>{s.done}</Badge><Badge variant="outline">{s.draft}</Badge></>;
    case "avatar": return <Avatar><AvatarFallback>{s.person}</AvatarFallback></Avatar>;
  }
}

/** Has a final consonant, so the subject marker is 이 instead of 가. */
const closed = (word: string) => /[가-힣]$/.test(word) && (word.charCodeAt(word.length - 1) - 44032) % 28 > 0;

export function AskPart() {
  const t = copy.parts["cta-input"];
  const id = useId();
  const [value, setValue] = useState(t.start);
  const found = findItem(value);
  return (
    <Section className={styles.ask}>
      <h2><label htmlFor={id}>{t.title}</label></h2>
      <p className={styles.askLine}>
        <span>{t.before}</span>
        <span className={styles.blank}>
          <span aria-hidden>{value || " "}</span>
          <input id={id} value={value} onChange={event => setValue(event.target.value)} maxLength={12} autoComplete="off" spellCheck={false} />
        </span>
        <span>{closed(value.trim()) || !value ? "이" : "가"} {t.after}</span>
      </p>
      <div className={styles.found} aria-live="polite">
        {found
          ? <><div key={found}><Sample item={found} /></div><Button asChild variant="link" size="lg"><a href={`${docs}${found}.md`} target="_blank" rel="noreferrer">{t.items[found].name} {t.open}<ArrowUpRight aria-hidden /></a></Button></>
          : <p>{t.none}</p>}
      </div>
      <ul aria-label={t.list}>
        {(Object.keys(t.items) as Item[]).map(key => <li key={key}><button type="button" className="ui-focus" aria-pressed={found === key} onClick={() => setValue(t.items[key].name)}>{t.items[key].name}</button></li>)}
      </ul>
    </Section>
  );
}

/** Example only: nothing is stored or sent. */
export function Newsletter() {
  const t = copy.parts.newsletter;
  const id = useId();
  const [state, setState] = useState<"idle" | "wrong" | "done">("idle");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const field = event.currentTarget.elements.namedItem("email") as HTMLInputElement;
    const ok = field.value.trim() !== "" && field.validity.valid;
    setState(ok ? "done" : "wrong");
    if (ok) event.currentTarget.reset(); else field.focus();
  }
  return (
    <form noValidate onSubmit={submit} className={styles.mail}>
      <label htmlFor={id}>{t.label}</label>
      <div>
        <Input id={id} name="email" type="email" placeholder={t.placeholder} autoComplete="off" aria-invalid={state === "wrong"} aria-describedby={`${id}-state`} onChange={() => setState("idle")} />
        <Button type="submit" size="lg">{t.button}</Button>
      </div>
      <p id={`${id}-state`} role="status" data-state={state}>{state === "wrong" ? t.empty : state === "done" ? t.done : ""}</p>
    </form>
  );
}

const never = () => () => {};

export function Share() {
  const t = copy.parts["share-links"];
  const canShare = useSyncExternalStore(never, () => typeof navigator.share === "function", () => false);
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  async function copyUrl() {
    try { await navigator.clipboard.writeText(t.url); setState("copied"); } catch { setState("failed"); }
  }
  return (
    <Section className={styles.share}>
      <div className={styles.talk} role="img" aria-label={`${t.message} ${t.card}. ${t.reply}`}>
        <div aria-hidden>
          <p data-me>{t.message}</p>
          <div className={styles.card}>
            <img src="/images/projects/co-storm-lab/ko.jpg" width={1280} height={720} alt="" loading="lazy" />
            <b>{keep(t.card)}</b><span>{t.cardBody}</span><small>naeil.dev</small>
          </div>
          <p>{t.reply}</p>
        </div>
      </div>
      <div className={styles.send}>
        <h2>{phrases(t.title)}</h2>
        <code>{t.url.replace("https://", "")}</code>
        <div>
          <Button size="lg" onClick={copyUrl}>{state === "copied" ? <Check aria-hidden /> : <Copy aria-hidden />}{state === "copied" ? t.copied : t.copy}</Button>
          <Button asChild size="lg" variant="outline"><a href={`mailto:?subject=${encodeURIComponent(t.subject)}&body=${encodeURIComponent(t.url)}`}><Mail aria-hidden />{t.mail}</a></Button>
          {canShare && <Button size="lg" variant="outline" onClick={() => navigator.share({ title: t.subject, url: t.url }).catch(() => {})}><Share2 aria-hidden />{t.share}</Button>}
        </div>
        <p role="status">{state === "failed" ? t.failed : ""}</p>
        <Note example>{t.note}</Note>
      </div>
    </Section>
  );
}
