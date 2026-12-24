"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Shot, type Pair } from "../../shared/media";
import { Heading, Note, Section } from "../../shared/section";
import styles from "./screen-map.module.css";

type Words = { name: string; body: string };
interface ScreenMapProps {
  text: { title: string; body: string; groups: Record<string, Words>; screens: Record<string, Words>; note: string };
  labels: { open: string; close: string; previous: string; next: string; sample: string };
  /** Phone screens by group, then by screen name. Decides the order. Rows are coloured for three groups. */
  media: Record<string, Record<string, Pair>>;
  /** Screens that carry the `sample` label. */
  samples?: readonly string[];
}

export function ScreenMap({ text, labels, media, samples = [] }: ScreenMapProps) {
  const shots: Record<string, Pair> = Object.assign({}, ...Object.values(media));
  const names = Object.keys(shots);
  const [open, setOpen] = useState<string>();
  const opener = useRef<HTMLButtonElement>(null);
  const move = (by: number) => setOpen(name => names[(names.indexOf(name!) + by + names.length) % names.length]);
  return (
    <Section tone="soft" className={styles.map}>
      <Heading size="large" title={text.title} body={text.body} />
      <ol>
        {Object.entries(media).map(([key, group]) => (
          <li key={key}>
            <div><h3>{text.groups[key].name}</h3><p>{text.groups[key].body}</p></div>
            <ul>
              {Object.keys(group).map(name => (
                <li key={name}>
                  <button type="button" className="ui-focus" aria-label={`${text.screens[name].name} ${labels.open}`} onClick={event => { opener.current = event.currentTarget; setOpen(name); }}>
                    <Shot src={shots[name][0]} dark={shots[name][1]} alt="" />
                  </button>
                  <p>{text.screens[name].name}{samples.includes(name) && <b>{labels.sample}</b>}</p>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      <Note>{text.note}</Note>
      <Dialog open={!!open} onOpenChange={next => { if (!next) setOpen(undefined); }}>
        {open && <DialogContent closeLabel={labels.close} className={styles.zoom} onCloseAutoFocus={event => { event.preventDefault(); opener.current?.focus(); }}>
          <DialogTitle>{text.screens[open].name}{samples.includes(open) && ` · ${labels.sample}`}</DialogTitle>
          <DialogDescription>{text.screens[open].body}</DialogDescription>
          <div tabIndex={0} role="group" aria-label={text.screens[open].name} className="ui-focus"><Shot src={shots[open][0]} dark={shots[open][1]} alt={text.screens[open].name} /></div>
          <p>
            <Button variant="outline" size="icon" aria-label={labels.previous} onClick={() => move(-1)}><ArrowLeft aria-hidden /></Button>
            <Button variant="outline" size="icon" aria-label={labels.next} onClick={() => move(1)}><ArrowRight aria-hidden /></Button>
          </p>
        </DialogContent>}
      </Dialog>
    </Section>
  );
}
