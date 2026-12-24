"use client";

import { useId, useState } from "react";
import { Check, Copy, FileText, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSteps } from "../../shared/motion";
import { Heading, keep, Note, Section } from "../../shared/section";
import copy from "./copy.json";
import { Crop, Screen } from "./screen";
import type { CropName, ScreenName } from "./screens";
import styles from "./features.module.css";

const c = copy.parts;

export function FeatureTabs() {
  const t = c["feature-tabs"];
  return (
    <Section tone="night" className={styles.tabs}>
      <Heading size="large" align="center" title={t.title} />
      <Tabs defaultValue="new" className={styles.tabsRoot}>
        {Object.entries(t.tabs).map(([key, tab]) => (
          <TabsContent key={key} value={key} className={styles.tabPanel}>
            <div className={styles.tabScreen}><Screen name={key as ScreenName} alt={tab.alt} /></div>
            <p>{tab.body}</p>
          </TabsContent>
        ))}
        <TabsList aria-label={t.label} className={styles.dock}>
          {Object.entries(t.tabs).map(([key, tab], i) => <TabsTrigger key={key} value={key}><span aria-hidden>{i + 1}</span>{tab.tab}</TabsTrigger>)}
        </TabsList>
      </Tabs>
      <Note>{t.note}</Note>
    </Section>
  );
}

export function Accordion() {
  const t = c["feature-accordion"];
  const id = useId();
  const [open, setOpen] = useState("answer");
  const items = Object.entries(t.items);
  const pictures: Record<string, CropName> = { answer: "question", join: "proposal", stop: "stop" };
  const picture = (key: string, alt: string) => <div className={styles.sheet}><Crop name={pictures[key]} alt={alt} /></div>;
  return (
    <Section className={styles.accordion}>
      <Heading size="large" title={t.title} />
      <div className={styles.bars}>
        {items.map(([key, item]) => (
          <div key={key} data-bar={key} data-open={open === key}>
            <h3><button type="button" className="ui-focus" aria-expanded={open === key} aria-controls={`${id}-${key}`} onClick={() => setOpen(key)}>{item.title}<Plus aria-hidden /></button></h3>
            <div id={`${id}-${key}`} hidden={open !== key}>
              <p>{item.body}</p>
              {"note" in item && <Note example>{item.note}</Note>}
              <div className={styles.barShot}>{picture(key, item.alt)}</div>
            </div>
          </div>
        ))}
      </div>
      <div className={styles.barStage} data-bar={open}>
        {items.map(([key, item]) => <div key={key} hidden={open !== key}>{picture(key, item.alt)}</div>)}
      </div>
    </Section>
  );
}

export function ListVisual() {
  const t = c["feature-list-visual"];
  const points = Object.entries(t.points);
  const { ref, step, done } = useSteps<HTMLDivElement>(points.length, 1600);
  return (
    <Section tone="soft" className={styles.listVisual}>
      <div className={styles.reading} ref={ref}>
        <div className={styles.sheet}><Screen name="read" alt={t.alt} /></div>
        {points.map(([key], i) => <span key={key} data-mark={key} data-on={done || step > i} data-now={!done && step === i + 1} aria-hidden>{i + 1}</span>)}
      </div>
      <div>
        <Heading title={t.title} />
        <ol>{points.map(([key, text], i) => <li key={key} data-on={done || step > i}><span aria-hidden>{i + 1}</span>{text}</li>)}</ol>
        <Note example>{t.note}</Note>
      </div>
    </Section>
  );
}

export function IconGrid() {
  const t = c["feature-icon-grid"];
  const i = t.items;
  const [saved, setSaved] = useState(false);
  const demos: Record<keyof typeof i, React.ReactNode> = {
    button: <Button type="button" onClick={() => setSaved(true)}>{saved && <Check aria-hidden />}{saved ? i.button.done : i.button.demo}</Button>,
    switch: <Switch defaultChecked aria-label={i.switch.demo} />,
    checkbox: <label className={styles.check}><Checkbox defaultChecked />{i.checkbox.demo}</label>,
    select: (
      <Select defaultValue={i.select.options[0]}>
        <SelectTrigger aria-label={i.select.demo}><SelectValue /></SelectTrigger>
        <SelectContent>{i.select.options.map(option => <SelectItem key={option} value={option}>{option}</SelectItem>)}</SelectContent>
      </Select>
    ),
    tabs: (
      <Tabs defaultValue={i.tabs.options[0]}>
        <TabsList aria-label={i.tabs.demo}>{i.tabs.options.map(option => <TabsTrigger key={option} value={option}>{option}</TabsTrigger>)}</TabsList>
        {i.tabs.options.map(option => <TabsContent key={option} value={option} className="sr-only">{option}</TabsContent>)}
      </Tabs>
    ),
    input: <Input aria-label={i.input.demo} placeholder={i.input.placeholder} />,
    badge: <><Badge variant="success">{i.badge.options[0]}</Badge><Badge variant="warning">{i.badge.options[1]}</Badge></>,
    dialog: (
      <Dialog>
        <DialogTrigger asChild><Button type="button" variant="outline">{i.dialog.demo}</Button></DialogTrigger>
        <DialogContent>
          <DialogHeader><DialogTitle>{i.dialog.heading}</DialogTitle><DialogDescription>{i.dialog.text}</DialogDescription></DialogHeader>
          <DialogFooter><DialogClose asChild><Button type="button">{i.dialog.close}</Button></DialogClose></DialogFooter>
        </DialogContent>
      </Dialog>
    ),
  };
  return (
    <Section className={styles.iconGrid}>
      <Heading title={t.title} body={t.body} />
      <ul>
        {Object.entries(i).map(([key, item]) => (
          <li key={key}>
            <div>{demos[key as keyof typeof i]}</div>
            <h3>{item.name}</h3><p>{item.body}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function AgentReady() {
  const t = c["agent-ready"];
  const [name, setName] = useState<keyof typeof t.jobs>("settings");
  const [message, setMessage] = useState("");
  const job = t.jobs[name];
  async function copyPrompt() {
    try { await navigator.clipboard.writeText(job.prompt); setMessage(t.copied); } catch { setMessage(t.failed); }
  }
  return (
    <Section width="full" flush="both" className={styles.agent}>
      <div className={styles.agentAsk}>
        <Heading size="large" title={t.title} body={t.body} />
        <div role="group" aria-label={t.label} className={styles.jobs}>
          {Object.entries(t.jobs).map(([key, { tab }]) => (
            <button key={key} type="button" className="ui-focus" aria-pressed={key === name} onClick={() => { setName(key as typeof name); setMessage(""); }}>{tab}</button>
          ))}
        </div>
        <div className={styles.prompt}>
          <p>{keep(job.prompt)}</p>
          <Button type="button" onClick={copyPrompt}><Copy aria-hidden />{t.copy}</Button>
        </div>
        <p role="status">{message}</p>
      </div>
      <div className={styles.agentScene}>
        <div role="group" aria-label={t.scene}>
          <p className={styles.said}>{keep(job.prompt)}</p>
          <div className={styles.files}><span>{t.read}</span>{job.files.map(file => <code key={file}><FileText aria-hidden />{file}</code>)}</div>
          <p>{job.reply}</p>
          <div className={styles.made} key={name}>
            {name === "settings"
              ? <><label>{t.demo.comment}<Switch defaultChecked /></label><label>{t.demo.week}<Switch /></label></>
              : <><label>{t.demo.name}<Input placeholder={t.demo.placeholder} /></label><Button type="button">{t.demo.save}</Button></>}
          </div>
        </div>
        <Note example>{t.note}</Note>
      </div>
    </Section>
  );
}
