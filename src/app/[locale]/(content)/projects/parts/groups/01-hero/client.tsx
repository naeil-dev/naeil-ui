"use client";

import { useId, useState, type FormEvent } from "react";
import { Check, Copy, RotateCcw, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Heading, Note, Section } from "../../shared/section";
import { useSteps } from "../../shared/motion";
import { Face, people, Speaker, type Person } from "../../shared/speaker";
import copy from "./copy.json";
import { answers, findAnswer, type AnswerKey } from "./answers";
import styles from "./hero.module.css";

const c = copy.parts;

export function Ask() {
  const t = c["hero-input"];
  const id = useId();
  const [value, setValue] = useState(t.examples.difference);
  const [found, setFound] = useState<AnswerKey | "none">("difference");
  function submit(event: FormEvent) {
    event.preventDefault();
    if (value.trim()) setFound(findAnswer(value) ?? "none");
  }
  return (
    <Section tone="soft" width="text" className={styles.ask}>
      <Heading size="hero" align="center" title={t.title} />
      <form onSubmit={submit} role="search" aria-label={t.label}>
        <label className="sr-only" htmlFor={id}>{t.label}</label>
        <Search aria-hidden />
        <Input id={id} value={value} onChange={event => setValue(event.target.value)} placeholder={t.placeholder} autoComplete="off" />
        <Button type="submit" size="lg">{t.button}</Button>
      </form>
      <ul>
        {Object.entries(t.examples).map(([key, question]) => (
          <li key={key}><button type="button" className="ui-focus" aria-pressed={found === key} onClick={() => { setValue(question); setFound(key as AnswerKey); }}>{question}</button></li>
        ))}
      </ul>
      <div className={styles.answer} aria-live="polite">
        {found === "none" && <p>{t.none}</p>}
        {found !== "none" && <div key={found}><b>{answers[found].from}</b><p>{answers[found].text}</p></div>}
      </div>
      <Note>{t.note}</Note>
    </Section>
  );
}

const snippets = {
  button: ['<Button>저장</Button>', '<Button variant="outline">취소</Button>', '<Button variant="destructive">삭제</Button>'],
  input: ['<label htmlFor="name">이름</label>', '<Input id="name" placeholder="이름을 적어 주세요" />', '<Button>다음</Button>'],
  switch: ['<Switch aria-label="새 소식" defaultChecked />', '<Switch aria-label="소리" />', '<Badge>켜짐</Badge>'],
};
type Demo = keyof typeof snippets;

function DemoResult({ demo, lines }: { demo: Demo; lines: number }) {
  const id = useId();
  const row = (n: number, children: React.ReactNode) => <div data-on={lines >= n} inert={lines < n}>{children}</div>;
  if (demo === "button") return <>
    {row(1, <Button size="lg">저장</Button>)}{row(2, <Button size="lg" variant="outline">취소</Button>)}{row(3, <Button size="lg" variant="destructive">삭제</Button>)}
  </>;
  if (demo === "input") return <>
    {row(1, <label htmlFor={id}>이름</label>)}{row(2, <Input id={id} placeholder="이름을 적어 주세요" />)}{row(3, <Button size="lg">다음</Button>)}
  </>;
  return <>
    {row(1, <span className={styles.setting}>새 소식<Switch aria-label="새 소식" defaultChecked /></span>)}
    {row(2, <span className={styles.setting}>소리<Switch aria-label="소리" /></span>)}
    {row(3, <Badge>켜짐</Badge>)}
  </>;
}

function Typing({ demo }: { demo: Demo }) {
  const t = c["hero-live-demo"];
  const lines = snippets[demo];
  const total = lines.join("").length;
  const { ref, step, done, replay } = useSteps<HTMLDivElement>(total, 32);
  // Where each line starts in the running count of typed characters.
  const starts = lines.map((_, i) => lines.slice(0, i).join("").length);
  const complete = lines.filter((line, i) => step >= starts[i] + line.length).length;
  return (
    <div ref={ref} className={styles.bench}>
      <div className={`${styles.editor} dark`}>
        <pre className="sr-only"><code>{lines.join("\n")}</code></pre>
        <pre aria-hidden><code>
          {lines.map((line, i) => {
            const typed = Math.max(0, Math.min(line.length, step - starts[i]));
            return <span key={i}>{line.slice(0, typed)}<i>{line.slice(typed)}</i></span>;
          })}
        </code></pre>
        <button type="button" className="ui-focus" onClick={replay} disabled={!done}><RotateCcw aria-hidden size={16} />{t.replay}</button>
      </div>
      <div className={styles.output} role="group" aria-label={t.result} data-demo={demo}><DemoResult demo={demo} lines={complete} /></div>
    </div>
  );
}

export function LiveDemo() {
  const t = c["hero-live-demo"];
  return (
    <Section className={styles.demo}>
      <Heading size="hero" title={t.title} body={t.body} />
      <Tabs defaultValue="button">
        <TabsList aria-label={t.result}>{Object.entries(t.tabs).map(([key, name]) => <TabsTrigger key={key} value={key}>{name}</TabsTrigger>)}</TabsList>
        {(Object.keys(snippets) as Demo[]).map(demo => <TabsContent key={demo} value={demo}><Typing demo={demo} /></TabsContent>)}
      </Tabs>
    </Section>
  );
}

const commands = { pnpm: "pnpm add @naeil/ui", npm: "npm install @naeil/ui", yarn: "yarn add @naeil/ui" };

function Specimen({ name }: { name: string }) {
  return (
    <div className={styles.specimen}>
      <p>{name}</p>
      <div><Button>저장</Button><Button variant="outline">취소</Button></div>
      <Input aria-label={`${name} 입력칸`} placeholder="이름을 적어 주세요" />
      <div><Switch aria-label={`${name} 스위치`} defaultChecked /><Badge>새로 나옴</Badge><Badge variant="outline">초안</Badge></div>
    </div>
  );
}

export function Install() {
  const t = c["hero-install"];
  const [tool, setTool] = useState<keyof typeof commands>("pnpm");
  const [state, setState] = useState<"copied" | "failed">();
  const name = useId();
  async function copyCommand() {
    try { await navigator.clipboard.writeText(commands[tool]); setState("copied"); } catch { setState("failed"); }
  }
  return (
    <Section width="full" flush="bottom" className={styles.install}>
      <Heading align="center" title={t.title} />
      <code className={styles.command}>{commands[tool]}</code>
      <div className={styles.installTools}>
        <fieldset>
          <legend className="sr-only">설치 도구</legend>
          {Object.keys(commands).map(key => (
            <label key={key}><input type="radio" name={name} className="sr-only" checked={tool === key} onChange={() => { setTool(key as keyof typeof commands); setState(undefined); }} />{key}</label>
          ))}
        </fieldset>
        <Button size="lg" onClick={copyCommand}>{state === "copied" ? <Check aria-hidden /> : <Copy aria-hidden />}{state === "copied" ? t.copied : t.copy}</Button>
      </div>
      <p role="status" className={state === "failed" ? styles.copyFailed : "sr-only"}>{state && t[state]}</p>
      <p className={styles.installBody}>{t.body}</p>
      <div className={styles.halves}>
        <div className="light" data-half="light"><Specimen name={t.light} /></div>
        <div className="dark" data-half="dark"><Specimen name={t.dark} /></div>
      </div>
    </Section>
  );
}

export function Chat() {
  const t = c["hero-chat"];
  const lines = Object.entries(t.lines) as [Person, string][];
  const { ref, step, done, replay } = useSteps<HTMLDivElement>(lines.length, 1100);
  return (
    <Section width="full" flush="both" className={styles.chat}>
      <div className={styles.chatText}>
        <Heading size="hero" title={t.title} body={t.body} />
        <Button variant="outline" size="lg" onClick={replay} disabled={!done}><RotateCcw aria-hidden />{t.replay}</Button>
        <Note example>{t.caption}</Note>
      </div>
      <div ref={ref} className={styles.handset}>
        <div className={styles.handsetScreen}>
          <div className={styles.room}>
            <span>{(["moderator", "engineering", "regulation"] as const).map(who => <Face key={who} who={who} />)}</span>
            <b>{t.room}</b>
          </div>
          <ol>
            {lines.map(([who, line], i) => (
              <li key={who} data-who={who} data-on={step > i} aria-label={people[who].name}>
                <Speaker who={who}><p>{line}</p></Speaker>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Section>
  );
}
