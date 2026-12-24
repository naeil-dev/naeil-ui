"use client";

import { useId, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight, Maximize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Shot } from "../../shared/media";
import { Heading, keep, Note, phrases, Section } from "../../shared/section";
import downloadDark from "./media/view-download-dark.webp";
import download from "./media/view-download-light.webp";
import downloadPhoneDark from "./media/view-download-phone-dark.webp";
import downloadPhone from "./media/view-download-phone-light.webp";
import editDark from "./media/view-edit-dark.webp";
import edit from "./media/view-edit-light.webp";
import editPhoneDark from "./media/view-edit-phone-dark.webp";
import editPhone from "./media/view-edit-phone-light.webp";
import limitsDark from "./media/view-limits-dark.webp";
import limits from "./media/view-limits-light.webp";
import limitsPhoneDark from "./media/view-limits-phone-dark.webp";
import limitsPhone from "./media/view-limits-phone-light.webp";
import methodDark from "./media/view-method-dark.webp";
import method from "./media/view-method-light.webp";
import methodPhoneDark from "./media/view-method-phone-dark.webp";
import methodPhone from "./media/view-method-phone-light.webp";
import translationDark from "./media/view-translation-dark.webp";
import translation from "./media/view-translation-light.webp";
import translationPhoneDark from "./media/view-translation-phone-dark.webp";
import translationPhone from "./media/view-translation-phone-light.webp";
import { Cover, groundOfCover, inkOnCover, type DeckKey } from "./covers";
import copy from "./copy.json";
import styles from "./showing.module.css";

const c = copy.parts;

/* 52 Covers in a row; each one opens and turns */
function Deck({ deck }: { deck: DeckKey }) {
  const t = c["example-gallery"];
  const { title, line, pages, kind } = t.decks[deck];
  const [page, setPage] = useState(0);
  const total = pages.length + 1;
  const ink = { "--ink": inkOnCover[deck], "--ground": groundOfCover[deck] } as CSSProperties;
  return (
    <Dialog onOpenChange={() => setPage(0)}>
      <DialogTrigger asChild>
        <button type="button" className={`${styles.cover} ui-focus`} style={ink}>
          <Cover deck={deck} /><span><small>{t.kinds[kind as keyof typeof t.kinds]}</small><b>{phrases(title)}</b>{line}</span>
        </button>
      </DialogTrigger>
      <DialogContent closeLabel={t.close} aria-describedby={undefined} className={styles.deckDialog}>
        <DialogTitle>{title}</DialogTitle>
        <div className={styles.slide} data-page={page} style={ink} aria-live="polite">
          <Cover deck={deck} />
          <p>{phrases(page === 0 ? line : pages[page - 1])}</p>
        </div>
        <div className={styles.deckTools}>
          <Button variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}><ArrowLeft aria-hidden />{t.previous}</Button>
          <span>{t.page.replace("{total}", String(total)).replace("{n}", String(page + 1))}</span>
          <Button variant="outline" disabled={page === total - 1} onClick={() => setPage(page + 1)}>{t.next}<ArrowRight aria-hidden /></Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function Examples() {
  const t = c["example-gallery"];
  const id = useId();
  const list = useRef<HTMLUListElement>(null);
  const [kind, setKind] = useState("all");
  const kinds = { all: t.all, ...t.kinds };
  const shown = (Object.keys(t.decks) as DeckKey[]).filter(key => kind === "all" || t.decks[key].kind === kind);
  return (
    <Section width="full" className={styles.examples}>
      <div className={styles.examplesHead}>
        <Heading size="large" title={t.title} body={t.body} />
        <fieldset>
          <legend className="sr-only">{t.filter}</legend>
          {Object.entries(kinds).map(([key, name]) => <label key={key}><input type="radio" className="sr-only" name={id} checked={kind === key} onChange={() => { setKind(key); list.current!.scrollLeft = 0; }} />{name}</label>)}
        </fieldset>
      </div>
      <ul ref={list} aria-label={t.list} tabIndex={0} className="ui-focus">{shown.map(key => <li key={key}><Deck deck={key} /></li>)}</ul>
      <Note example>{t.caption}</Note>
    </Section>
  );
}

/* 55 One large view, a quiet list to choose from */
const views = {
  edit: [edit, editDark, editPhone, editPhoneDark],
  method: [method, methodDark, methodPhone, methodPhoneDark],
  limits: [limits, limitsDark, limitsPhone, limitsPhoneDark],
  translation: [translation, translationDark, translationPhone, translationPhoneDark],
  download: [download, downloadDark, downloadPhone, downloadPhoneDark],
};
type View = keyof typeof views;
const order = Object.keys(views) as View[];

export function Views() {
  const t = c["photo-gallery"];
  const id = useId();
  const [view, setView] = useState<View>("edit");
  const [light, dark, phone, phoneDark] = views[view];
  const { name, body, alt } = t.views[view];
  const move = (by: number) => setView(order[(order.indexOf(view) + by + order.length) % order.length]);
  return (
    <Section className={styles.views}>
      <div className={styles.viewStage}>
        <div key={view} className={styles.viewPicture}>
          <div className={styles.wide}><Shot src={light} dark={dark} alt={alt} /></div>
          <div className={styles.narrow}><Shot src={phone} dark={phoneDark} alt={alt} /></div>
        </div>
        <Dialog>
          <DialogTrigger asChild><Button size="icon" variant="outline" aria-label={`${name} ${t.zoom}`}><Maximize2 aria-hidden /></Button></DialogTrigger>
          <DialogContent closeLabel={t.close} aria-describedby={undefined} className={styles.viewDialog}><DialogTitle>{name}</DialogTitle><div tabIndex={0} role="group" aria-label={alt}><Shot src={light} dark={dark} alt={alt} /></div></DialogContent>
        </Dialog>
      </div>
      <div className={styles.viewSide}>
        <Heading title={t.title} />
        <fieldset>
          <legend className="sr-only">{t.pick}</legend>
          {order.map(key => (
            <label key={key}><input type="radio" className="sr-only" name={id} checked={view === key} onChange={() => setView(key)} /><span>{t.views[key].name}</span></label>
          ))}
        </fieldset>
        <p aria-live="polite">{keep(body)}</p>
        <div>
          <Button size="icon" variant="outline" aria-label={t.previous} onClick={() => move(-1)}><ArrowLeft aria-hidden /></Button>
          <Button size="icon" variant="outline" aria-label={t.next} onClick={() => move(1)}><ArrowRight aria-hidden /></Button>
        </div>
        <Note>{t.caption}</Note>
      </div>
    </Section>
  );
}
