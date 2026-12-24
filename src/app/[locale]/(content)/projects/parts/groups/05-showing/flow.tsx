"use client";

import { Fragment, useId, useState, type ReactNode } from "react";
import { MoreHorizontal, Pause, Play, Search, Share2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarGroup } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Heading, Section } from "../../shared/section";
import { Face } from "../../shared/speaker";
import copy from "./copy.json";
import styles from "./showing.module.css";

const c = copy.parts;

function FlowButton({ paused, onClick, labels }: { paused: boolean; onClick: () => void; labels: { pause: string; resume: string } }) {
  return <button type="button" className={`${styles.flowButton} ui-focus`} onClick={onClick}>{paused ? <Play aria-hidden /> : <Pause aria-hidden />}{paused ? labels.resume : labels.pause}</button>;
}

/* 54 The real components, laid like tiles. The wall is a picture: inert and hidden from assistive tech. */
function Tiles({ column }: { column: number }) {
  const w = c["shot-wall"].words;
  const id = useId();
  const columns: ReactNode[][] = [
    [
      <div key="a" className={styles.row}><Button size="lg">{w.save}</Button><Button size="lg" variant="outline">{w.cancel}</Button></div>,
      <Card key="b"><CardHeader><CardTitle>{w.today}</CardTitle><CardDescription>{w.todayBody}</CardDescription></CardHeader><CardContent><Button variant="secondary">{w.open}</Button></CardContent></Card>,
      <div key="c" className={styles.row}><Badge>{w.new}</Badge><Badge variant="outline">{w.draft}</Badge><Badge variant="secondary">{w.done}</Badge></div>,
      <div key="d"><label htmlFor={`${id}-memo`}>{w.memo}</label><Textarea id={`${id}-memo`} placeholder={w.memoHint} /></div>,
    ],
    [
      <div key="a"><label htmlFor={`${id}-name`}>{w.name}</label><Input id={`${id}-name`} placeholder={w.nameHint} /></div>,
      <div key="b" className={styles.lines}><span>{w.news}<Switch defaultChecked /></span><span>{w.sound}<Switch /></span><span>{w.weekly}<Switch defaultChecked /></span></div>,
      <Button key="c" size="lg" variant="destructive">{w.delete}</Button>,
      <Tabs key="d" defaultValue="mine"><TabsList><TabsTrigger value="all">{w.all}</TabsTrigger><TabsTrigger value="mine">{w.mine}</TabsTrigger><TabsTrigger value="shared">{w.shared}</TabsTrigger></TabsList></Tabs>,
    ],
    [
      <Tabs key="a" defaultValue="all"><TabsList><TabsTrigger value="all">{w.all}</TabsTrigger><TabsTrigger value="mine">{w.mine}</TabsTrigger></TabsList></Tabs>,
      <div key="b" className={styles.lines}><span><Checkbox defaultChecked />{w.agree}</span><span><Checkbox />{w.keep}</span></div>,
      <div key="c" className={styles.row}><AvatarGroup>{["가", "나", "다"].map(x => <Avatar key={x} size="lg"><AvatarFallback>{x}</AvatarFallback></Avatar>)}</AvatarGroup><Button variant="outline"><Share2 aria-hidden />{w.share}</Button></div>,
      <div key="d"><Select><SelectTrigger><SelectValue placeholder={w.language} /></SelectTrigger></Select></div>,
      <div key="e" className={styles.row}><Button size="icon" variant="outline"><MoreHorizontal /></Button><Button size="icon"><Search /></Button><Button variant="ghost">{w.next}</Button></div>,
    ],
    [
      <div key="a" className={styles.row}><Badge>{w.wait}</Badge><Badge variant="secondary">{w.weekly}</Badge></div>,
      <Card key="b"><CardHeader><CardTitle>{w.weekly}</CardTitle><CardDescription>{w.todayBody}</CardDescription></CardHeader><CardContent className={styles.row}><Button>{w.open}</Button><Button variant="ghost">{w.cancel}</Button></CardContent></Card>,
      <div key="c"><Input defaultValue={w.today} /></div>,
      <div key="d" className={styles.lines}><span>{w.news}<Switch /></span><span>{w.shared}<Switch defaultChecked /></span></div>,
    ],
  ];
  return <div>{columns[column].map((tile, i) => <div key={i} className={styles.tile}>{tile}</div>)}</div>;
}

export function Wall() {
  const t = c["shot-wall"];
  const [paused, setPaused] = useState(false);
  return (
    <Section width="full" flush="both" tone="soft" className={styles.wall}>
      <div className={styles.wallText}>
        <Heading size="large" title={t.title} body={t.body} />
        <FlowButton paused={paused} onClick={() => setPaused(!paused)} labels={t} />
      </div>
      <div className={styles.wallPlane} data-paused={paused} aria-hidden inert>
        {[0, 1, 2, 3].map(column => <div key={column}>{[0, 1, 2, 3, 4, 5].map(i => <Tiles key={i} column={column} />)}</div>)}
      </div>
    </Section>
  );
}

/* 65 Four words, going round */
export function Marquee() {
  const t = c["marquee-text"];
  const [paused, setPaused] = useState(false);
  const words = Object.entries(t.words);
  const marks: ReactNode[] = [<Face key="q" who="moderator" />, <Face key="e" who="regulation" />, <i key="a">?</i>, <i key="n">[9]</i>];
  const run = words.map(([key, word], i) => <Fragment key={key}><b>{word}</b>{marks[i]}</Fragment>);
  return (
    <Section width="full" flush="both" className={styles.marquee}>
      <h2 className="sr-only">{t.title}: {Object.values(t.words).join(", ")}</h2>
      <div data-paused={paused} aria-hidden><p>{run}</p><p>{run}</p><p>{run}</p></div>
      <FlowButton paused={paused} onClick={() => setPaused(!paused)} labels={t} />
    </Section>
  );
}
