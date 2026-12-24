"use client";

import { useId, useState, useSyncExternalStore } from "react";
import { ArrowRight, Check, Copy, Minus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Logo } from "@/components/logo";
import { Frame, Shot } from "../../shared/media";
import { Heading, keep, Note, Section } from "../../shared/section";
import copy from "./copy.json";
import styles from "./practical.module.css";
import laptop from "./media/laptop-light.webp";
import laptopDark from "./media/laptop-dark.webp";
import handset from "./media/handset-light.webp";
import handsetDark from "./media/handset-dark.webp";

const c = copy.parts;

/** Round choices in a row; one is always on. */
function Choice<T extends string>({ label, options, value, onChange }: { label: string; options: Record<T, string>; value: T; onChange: (value: T) => void }) {
  const name = useId();
  return (
    <fieldset className={styles.choice}>
      <legend className="sr-only">{label}</legend>
      {(Object.keys(options) as T[]).map(key => <label key={key}><input type="radio" name={name} checked={value === key} onChange={() => onChange(key)} /><span>{options[key]}</span></label>)}
    </fieldset>
  );
}

/* ---- 80b ---- */
export function Plans() {
  const t = c["pricing:b"];
  const [period, setPeriod] = useState<"month" | "year">("month");
  return (
    <Section className={styles.plans}>
      <div className={styles.plansHead}><Heading size="large" title={t.title} /><Choice label={t.period} options={{ month: t.month, year: t.year }} value={period} onChange={setPeriod} /></div>
      <div className={styles.planPair}>
        {Object.entries(t.plans).map(([key, plan]) => (
          <article key={key} data-plan={key}>
            <h3>{plan.name}</h3>
            <p>{plan.body}</p>
            <p className={styles.amount} aria-live="polite">{plan.price[period]}<small>{period === "month" ? t.month : t.year}</small></p>
            <ul>{plan.items.map(item => <li key={item}><Check aria-hidden />{item}</li>)}</ul>
          </article>
        ))}
      </div>
      <Note example>{t.note}</Note>
    </Section>
  );
}

/* ---- 83 ---- */
type Extra = keyof typeof c.ecosystem.items;

function ExtraArt({ of }: { of: Extra }) {
  if (of === "shell") return <div className={styles.artShell}><div><Logo variant="horizontal" size={24} theme="light" label={null} /><i /><i /><i /></div><p>{c.ecosystem.items.shell.inside}</p><div><Logo variant="wordmark" size={16} theme="light" label={null} /><i /><i /></div></div>;
  if (of === "locale") return <div className={styles.artLocale}>{c.ecosystem.items.locale.greetings.map((word, i) => <p key={word} lang={["ko", "ja", "en"][i]}>{word}</p>)}</div>;
  if (of === "theme") return <svg viewBox="0 0 600 420" preserveAspectRatio="xMidYMid slice" className={styles.artTheme}><rect width="300" height="420" fill="#fdf3dc" /><rect x="300" width="300" height="420" fill="#12172b" /><path d="M300 80 a130 130 0 0 0 0 260z" fill="#f2a33c" /><path d="M300 80 a130 130 0 0 1 0 260z" fill="#dfe5ff" />{[[380, 60], [500, 120], [540, 300], [450, 360]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" fill="#dfe5ff" />)}{[0, 1, 2, 3, 4].map(i => { const a = (110 + i * 35) * Math.PI / 180, at = (r: number) => `${Math.round(300 + r * Math.cos(a))} ${Math.round(210 + r * Math.sin(a))}`; return <path key={i} d={`M${at(150)} L${at(185)}`} stroke="#f2a33c" strokeWidth="12" strokeLinecap="round" />; })}</svg>;
  return <div className={styles.artCheck}>{c.ecosystem.items.check.lines.map(line => <p key={line}><Check />{line}</p>)}</div>;
}

export function Ecosystem() {
  const t = c.ecosystem;
  const keys = Object.keys(t.items) as Extra[];
  return (
    <Section className={styles.extras}>
      <Heading size="large" title={t.title} />
      <Tabs defaultValue="shell">
        <TabsList aria-label={t.tabs}>{keys.map(key => <TabsTrigger key={key} value={key}>{t.items[key].tab}</TabsTrigger>)}</TabsList>
        {keys.map(key => (
          <TabsContent key={key} value={key} className={styles.extra} data-extra={key}>
            <div className={styles.extraArt} aria-hidden><ExtraArt of={key} /></div>
            <div><h3>{t.items[key].title}</h3><p>{t.items[key].body}</p><code>{t.items[key].path}</code></div>
          </TabsContent>
        ))}
      </Tabs>
    </Section>
  );
}

/* ---- 84 ---- */
type Template = keyof typeof c.templates.items;

function TemplateArt({ of }: { of: Template }) {
  if (of === "pickup") return (
    <svg viewBox="0 0 320 170" aria-hidden>
      <path d="M196 60 h112 v98 h-112z" fill="#fff6e8" /><path d="M186 60 l12 -34 h108 l12 34z" fill="#b63d1c" />
      {[0, 1, 2].map(i => <path key={i} d={`M${204 + i * 40} 60 l${6 - i * 4} -34 h18 l${2} 34z`} fill="#ffd9c4" />)}
      <path d="M210 104 h84 v54 h-84z" fill="#d97b4e" /><path d="M0 158 h320" stroke="#6b2510" strokeWidth="4" />
      {[0, 1, 2, 3].map(i => <g key={i} fill={["#6b2510", "#fff6e8", "#6b2510", "#fff6e8"][i]}><circle cx={22 + i * 46} cy="98" r="12" /><path d={`M${4 + i * 46} 156 c0 -58 36 -58 36 0z`} /></g>)}
    </svg>
  );
  return (
    <svg viewBox="0 0 320 170" aria-hidden>
      <rect x="20" y="62" width="280" height="46" rx="10" fill="#1f3a78" />
      {[0, 1, 2, 3, 4, 5].map(i => { const x = 62 + (i % 3) * 98, up = i < 3, empty = i === 4; return <circle key={i} cx={x} cy={up ? 34 : 136} r="22" fill={empty ? "none" : ["#fff", "#ffc97f", "#fff", "#ffc97f", "", "#fff"][i]} stroke={empty ? "#1f3a78" : "none"} strokeWidth="4" strokeDasharray="7 7" />; })}
    </svg>
  );
}

export function Templates() {
  const t = c.templates;
  const [now, setNow] = useState<Template>("pickup");
  const item = t.items[now];
  const rows = [[t.labels.topic, item.topic], [t.labels.background, item.background], [t.labels.mode, item.mode], [t.labels.turns, item.turns]];
  return (
    <Section tone="soft" className={styles.templates}>
      <Heading size="large" title={t.title} body={t.body} />
      <div role="group" aria-label={t.choose} className={styles.templatePick}>
        {(Object.keys(t.items) as Template[]).map(key => <button key={key} type="button" className="ui-focus" data-template={key} aria-pressed={now === key} onClick={() => setNow(key)}><TemplateArt of={key} /><b>{t.items[key].topic}</b></button>)}
      </div>
      <div className={styles.sheet} role="group" aria-label={t.filled} aria-live="polite">
        <dl key={now}>
          {rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          <div><dt>{t.labels.experts}</dt><dd>{t.experts.map(name => <span key={name}>{name}</span>)}</dd></div>
        </dl>
      </div>
      <Note>{t.note}</Note>
    </Section>
  );
}

/* ---- 85 ---- */
type Device = keyof typeof c.downloads.devices;
const quiet = () => () => {};

export function Downloads() {
  const t = c.downloads;
  // Unknown on the server, so the label appears only once the browser has answered.
  const mine = useSyncExternalStore<Device | undefined>(quiet, () => window.matchMedia("(pointer: coarse) and (max-width: 640px)").matches ? "phone" : "computer", () => undefined);
  const [picked, setPicked] = useState<Device>();
  const now = picked ?? mine ?? "computer";
  return (
    <Section width="full" className={styles.devices}>
      <Heading size="large" align="center" title={t.title} body={t.body} />
      <div className={styles.desk} data-now={now}>
        <div className={styles.laptop}><div><Shot src={laptop} dark={laptopDark} alt={t.devices.computer.alt} /></div><i /></div>
        <div className={styles.handset}><Frame kind="phone" ratio="390/700"><Shot src={handset} dark={handsetDark} alt={t.devices.phone.alt} /></Frame></div>
      </div>
      <div role="group" aria-label={t.choose} className={styles.devicePick}>
        {(Object.keys(t.devices) as Device[]).map(key => <button key={key} type="button" className="ui-focus" aria-pressed={now === key} onClick={() => setPicked(key)}><b>{t.devices[key].name}{mine === key && <small>{t.yours}</small>}</b><span>{t.devices[key].body}</span></button>)}
      </div>
      <p className={styles.files}>{t.files}</p>
      <Note>{t.note}</Note>
    </Section>
  );
}

/* ---- 86 ---- */
const adds = { pnpm: "pnpm add @naeil/ui", npm: "npm install @naeil/ui", yarn: "yarn add @naeil/ui" };

export function InstallSteps() {
  const t = c["install-steps"];
  const [tool, setTool] = useState<keyof typeof adds>("pnpm");
  const [done, setDone] = useState<{ key: string; ok: boolean }>();
  const code = {
    add: adds[tool],
    style: '@import "@naeil/ui/globals.css";\n@import "@naeil/ui/fonts.css";\n@source "../node_modules/@naeil/ui/dist";',
    use: 'import { Button } from "@naeil/ui/ui";\n\n<Button>저장</Button>',
  };
  async function copyCode(key: keyof typeof code) {
    try { await navigator.clipboard.writeText(code[key]); setDone({ key, ok: true }); } catch { setDone({ key, ok: false }); }
  }
  return (
    <Section className={styles.install}>
      <div>
        <Heading size="large" title={t.title} body={t.body} />
        <div className={styles.first}><p>{t.resultName}</p><Button size="lg">{t.result}</Button></div>
      </div>
      <ol>
        {(Object.keys(code) as (keyof typeof code)[]).map(key => (
          <li key={key}>
            <div><h3>{t.steps[key]}</h3>{key === "add" && <Choice label={t.tool} options={{ pnpm: "pnpm", npm: "npm", yarn: "yarn" }} value={tool} onChange={value => { setTool(value); setDone(undefined); }} />}</div>
            <div className={`${styles.snippet} dark`}>
              <p>{t.file[key]}<button type="button" className="ui-focus" onClick={() => copyCode(key)} aria-label={`${t.steps[key]} ${t.copy}`}>{done?.key === key && done.ok ? <Check aria-hidden /> : <Copy aria-hidden />}<span aria-live="polite">{done?.key === key ? (done.ok ? t.copied : t.failed) : t.copy}</span></button></p>
              <pre tabIndex={0} aria-label={t.file[key]} className="ui-focus"><code>{code[key]}</code></pre>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

/* ---- 87 ---- */
type Release = keyof typeof c.changelog.releases;
/** Days before the 1st in a Sunday-first week, and days in the month. 2026. */
const months = [{ key: "11", skip: 0, days: 30 }, { key: "12", skip: 2, days: 31 }] as const;

export function Changelog() {
  const t = c.changelog;
  const [now, setNow] = useState<Release>("12-18");
  const release = t.releases[now];
  const [month, day] = now.split("-").map(Number);
  const say = (m: number, d: number) => t.day.replace("{month}", String(m)).replace("{day}", String(d));
  return (
    <Section width="full" className={styles.changes}>
      <div className={styles.changesInner}>
        <div>
          <Heading size="large" title={t.title} body={t.body} />
          <div className={styles.release} aria-live="polite"><p>{say(month, day)}</p><b>{release.version}</b><p>{release.body}</p></div>
          <Button asChild variant="link"><a href="https://github.com/naeil-dev/naeil-ui/releases">{t.all}<ArrowRight aria-hidden /></a></Button>
        </div>
        <div className={styles.months}>
          {months.map(({ key, skip, days }) => (
            <div key={key} role="group" aria-label={t.months[key]}>
              <h3>{t.months[key]}</h3>
              <div className={styles.days}>
                {t.week.map(name => <span key={name} aria-hidden>{name}</span>)}
                {Array.from({ length: days }, (_, i) => {
                  const id = `${key}-${String(i + 1).padStart(2, "0")}`, start = i === 0 ? { gridColumnStart: skip + 1 } : undefined;
                  return id in t.releases
                    ? <button key={id} type="button" className="ui-focus" style={start} aria-pressed={now === id} onClick={() => setNow(id as Release)}><span className="sr-only">{t.months[key]} </span>{i + 1}</button>
                    : <i key={id} style={start} aria-hidden>{i + 1}</i>;
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

/* ---- 90 ---- */
type Filter = keyof typeof c["coverage-list"]["filters"];

export function Coverage() {
  const t = c["coverage-list"];
  const id = useId();
  const [word, setWord] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const flat = (text: string) => text.toLowerCase().replace(/\s/g, "");
  const groups = Object.entries(t.groups).map(([key, group]) => ({
    key, name: group.name,
    items: (["yes", "no"] as const).filter(kind => filter === "all" || filter === kind).flatMap(kind => group[kind].filter(item => flat(item + group.name).includes(flat(word))).map(item => ({ item, kind }))),
  }));
  const count = groups.reduce((sum, group) => sum + group.items.length, 0);
  return (
    <Section tone="soft" className={styles.coverage}>
      <div className={styles.coverageHead}>
        <Heading size="large" title={t.title} body={t.body} />
        <div role="search" aria-label={t.search}>
          <label htmlFor={id} className="sr-only">{t.search}</label>
          <Search aria-hidden /><Input id={id} value={word} onChange={event => setWord(event.target.value)} placeholder={t.placeholder} autoComplete="off" />
          <Choice label={t.filter} options={t.filters} value={filter} onChange={setFilter} />
          <p role="status">{t.count.replace("{count}", String(count))}</p>
        </div>
      </div>
      {count === 0 && <p className={styles.none}>{t.none}</p>}
      <div className={styles.coverageGroups}>
        {groups.filter(group => group.items.length).map(group => (
          <div key={group.key}>
            <h3>{group.name}</h3>
            <ul>{group.items.map(({ item, kind }) => <li key={item} data-kind={kind}>{kind === "yes" ? <Check aria-hidden /> : <Minus aria-hidden />}{keep(item)}<span className="sr-only">{t.filters[kind]}</span></li>)}</ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
