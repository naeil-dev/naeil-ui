"use client";

import { useId, useState } from "react";
import { Maximize2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Heading, Note, phrases, Section } from "../../shared/section";
import { Face, people, type Person } from "../../shared/speaker";
import copy from "./copy.json";
import styles from "./showing.module.css";

const c = copy.parts;

/* 49 A small working model of the first two steps of the app */
type Method = keyof (typeof c)["embedded-demo"]["methods"];
const arrows: Record<Method, string[]> = {
  roles: ["M150 96 Q86 130 82 186", "M210 96 Q274 130 278 186"],
  single: ["M180 112 V206"],
  moderated: ["M144 92 Q74 118 70 182", "M94 186 Q104 134 156 108", "M216 92 Q286 118 290 182", "M266 186 Q256 134 204 108"],
  peer: ["M116 192 Q180 138 244 192", "M244 224 Q180 278 116 224"],
};

function Trial() {
  const t = c["embedded-demo"];
  const id = useId();
  const [topic, setTopic] = useState<keyof typeof t.topics>("pickup");
  const [method, setMethod] = useState<Method>("moderated");
  const chosen = t.methods[method];
  return (
    <div className={styles.trial}>
      <div className={styles.trialForm}>
        <fieldset data-kind="topic">
          <legend>{t.topicLabel}</legend>
          {Object.entries(t.topics).map(([key, name]) => (
            <label key={key}><input type="radio" className="sr-only" name={`${id}-topic`} checked={topic === key} onChange={() => setTopic(key as typeof topic)} />{name}</label>
          ))}
        </fieldset>
        <fieldset data-kind="method">
          <legend>{t.methodLabel}</legend>
          {(Object.keys(t.methods) as Method[]).map(key => (
            <label key={key}><input type="radio" name={`${id}-method`} checked={method === key} onChange={() => setMethod(key)} />{t.methods[key].name}{key === "roles" && <Badge variant="outline">{t.recommended}</Badge>}</label>
          ))}
        </fieldset>
      </div>
      <div className={styles.trialResult} aria-live="polite">
        <p>{t.result}</p>
        <h3>{phrases(t.topics[topic])}</h3>
        <div className={styles.table} data-method={method}>
          <svg key={method} viewBox="0 0 360 320" aria-hidden>
            <defs><marker id={`${id}-tip`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 10 5 0 10z" fill="currentColor" /></marker></defs>
            {arrows[method].map(d => <path key={d} d={d} fill="none" stroke="currentColor" strokeWidth="2.5" strokeDasharray={method === "roles" || method === "single" ? "5 7" : undefined} markerEnd={`url(#${id}-tip)`} />)}
          </svg>
          {chosen.who && <span data-seat="lead"><Face who="moderator" />{chosen.who}</span>}
          <span data-seat="a"><Face who="sales" />{t.experts.a}</span>
          <span data-seat="b"><Face who="engineering" />{t.experts.b}</span>
        </div>
        <p>{chosen.body}</p>
      </div>
    </div>
  );
}

export function EmbeddedDemo() {
  const t = c["embedded-demo"];
  return (
    <Section className={styles.embedded}>
      <Heading size="large" title={t.title} body={t.body}>
        <Dialog>
          <DialogTrigger asChild><Button size="lg" variant="outline"><Maximize2 aria-hidden />{t.open}</Button></DialogTrigger>
          <DialogContent closeLabel={t.close} aria-describedby={undefined} className={styles.trialDialog}><DialogTitle>{t.window}</DialogTitle><Trial /></DialogContent>
        </Dialog>
      </Heading>
      <Trial />
      <Note>{t.note}</Note>
    </Section>
  );
}

/* 50 Pick a question, read that stretch of the record */
export function Dialogue() {
  const t = c["sample-dialogue"];
  return (
    <Section width="full" flush="both" className={styles.dialogue}>
      <Tabs defaultValue="software" orientation="vertical">
        <div className={styles.dialogueSide}>
          <Heading size="large" title={t.title} body={t.body} />
          <TabsList aria-label={t.body}>{Object.entries(t.scenes).map(([key, name]) => <TabsTrigger key={key} value={key}>{name}</TabsTrigger>)}</TabsList>
          <Note>{t.caption}</Note>
        </div>
        {Object.entries(t.lines).map(([key, lines]) => (
          <TabsContent key={key} value={key} className={styles.dialogueLines}>
            <ol>
              {lines.map(({ who, n, text }, i) => {
                const again = i > 0 && lines[i - 1].who === who;
                return (
                  <li key={i} data-asks={who === "moderator"} data-again={again} style={{ animationDelay: `${i * 160}ms` }}>
                    {!again && <p><Face who={who as Person} /><b>{people[who as Person].name}</b><span>{t.turn.replace("{n}", String(n))}</span></p>}
                    <blockquote>{phrases(text)}</blockquote>
                  </li>
                );
              })}
            </ol>
          </TabsContent>
        ))}
      </Tabs>
    </Section>
  );
}

/* 57 One role fills the stage */
export function Cast() {
  const t = c["cast-picker"];
  const id = useId();
  const [who, setWho] = useState<keyof typeof t.people>("purchasing");
  const person = t.people[who];
  return (
    <Section width="full" flush="both" className={styles.cast}>
      <div className={styles.castStage} data-who={who}>
        <div className={styles.castTop}>
          <Heading title={t.title} />
          <fieldset>
            <legend className="sr-only">{t.pick}</legend>
            {(Object.keys(t.people) as (keyof typeof t.people)[]).map(key => (
              <label key={key}><input type="radio" className="sr-only" name={id} checked={who === key} onChange={() => setWho(key)} /><Face who={key} /><span>{people[key].name}</span></label>
            ))}
          </fieldset>
        </div>
        <div className={styles.castOne} key={who} aria-live="polite">
          <Face who={who} className={styles.castFace} />
          <div>
            <p>{t.ai}</p>
            <h3>{people[who].name}</h3>
            <p>{person.intro}</p>
            <figure><figcaption>{t.said}</figcaption><blockquote>{phrases(person.quote)}</blockquote></figure>
          </div>
        </div>
        <p className={styles.castNote}>{t.caption}</p>
      </div>
    </Section>
  );
}
