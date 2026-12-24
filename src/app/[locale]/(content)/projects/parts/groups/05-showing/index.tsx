import type { CSSProperties, ReactNode } from "react";
import { Laptop, Smartphone } from "lucide-react";
import { Logo } from "@/components/logo";
import radius from "@/tokens/radius.json";
import semantic from "@/tokens/semantic.json";
import { Frame, Shot } from "../../shared/media";
import { Heading, keep, Note, Section } from "../../shared/section";
import type { PartMap } from "../../registry";
import copy from "./copy.json";
import { Film } from "./film";
import { Marquee, Wall } from "./flow";
import { Examples, Views } from "./gallery";
import { Calculator, Listen, Prompts, Result } from "./controls";
import { LiveSunset } from "./live";
import { Toggle } from "./toggle";
import { Cast, Dialogue, EmbeddedDemo } from "./pickers";
import laptopDark from "./media/device-laptop-dark.webp";
import laptop from "./media/device-laptop-light.webp";
import phoneDark from "./media/device-phone-dark.webp";
import phone from "./media/device-phone-light.webp";
import designLight from "./media/site-design-light.webp";
import homeDark from "./media/site-home-dark.webp";
import projectsDark from "./media/site-projects-dark.webp";
import styles from "./showing.module.css";

const c = copy.parts;

function DemoVideo() {
  const t = c["demo-video"];
  return (
    <Section className={styles.demo}>
      <div className={styles.demoHead}><Heading size="large" title={t.title} body={t.body} /><p>{t.length}</p></div>
      <Film />
      <Note>{t.caption}</Note>
    </Section>
  );
}

const works = { home: homeDark, phone, experts: laptop, projects: projectsDark, design: designLight };

function Showcase() {
  const t = c.showcase;
  return (
    <Section tone="night" width="full" className={styles.works}>
      <Heading size="large" title={t.title} body={t.body} />
      <ul>
        {(Object.keys(works) as (keyof typeof works)[]).map(key => (
          <li key={key} data-work={key}><Shot src={works[key]} alt={t.items[key].alt} /><p>{keep(t.items[key].name)}</p></li>
        ))}
      </ul>
      <Note>{keep(t.caption)}</Note>
    </Section>
  );
}

/** 80 x 56 pictograms: ink is currentColor, paper is var(--paper). */
const signs: Record<keyof (typeof c)["content-catalog"]["items"], ReactNode> = {
  button: <><rect x="8" y="16" width="64" height="24" rx="8" /><path d="M28 28h24" className="p" /></>,
  input: <><rect x="8" y="16" width="64" height="24" rx="6" className="o" /><path d="M18 22v12" className="s" /></>,
  textarea: <><rect x="10" y="6" width="60" height="44" rx="6" className="o" /><path d="M20 18h40M20 27h32M20 36h18" className="s" /></>,
  select: <><rect x="8" y="16" width="64" height="24" rx="6" className="o" /><path d="M18 28h22M54 25l5 6 5-6" className="s" /></>,
  checkbox: <><rect x="24" y="12" width="32" height="32" rx="7" /><path d="m32 28 6 7 11-14" className="p" /></>,
  switch: <><rect x="16" y="14" width="48" height="28" rx="14" /><circle cx="50" cy="28" r="10" className="f" /></>,
  tabs: <><path d="M10 16h16M34 16h16M58 16h12M8 28h64" className="s" /><path d="M34 26h16v4H34z" /></>,
  badge: <><rect x="18" y="18" width="44" height="20" rx="4" /><circle cx="28" cy="28" r="3.5" className="f" /><path d="M36 28h16" className="p" /></>,
  avatar: <><circle cx="40" cy="28" r="22" /><circle cx="40" cy="23" r="7" className="f" /><path d="M26 43a14 14 0 0 1 28 0" className="f" /></>,
  card: <><rect x="14" y="4" width="52" height="48" rx="8" className="o" /><path d="M14 26V12a8 8 0 0 1 8-8h36a8 8 0 0 1 8 8v14z" /><path d="M24 35h32M24 43h18" className="s" /></>,
  dialog: <><rect x="4" y="4" width="72" height="48" rx="4" opacity=".28" /><rect x="20" y="13" width="40" height="30" rx="6" /><path d="M28 22h20" className="p" /><rect x="42" y="31" width="12" height="6" rx="2" className="f" /></>,
  sheet: <><rect x="8" y="6" width="64" height="44" rx="6" className="o" /><path d="M46 6h20a6 6 0 0 1 6 6v32a6 6 0 0 1-6 6H46z" /></>,
  menu: <><rect x="10" y="4" width="24" height="12" rx="4" /><rect x="10" y="20" width="46" height="32" rx="6" className="o" /><path d="M19 29h26M19 36h18M19 43h22" className="s" /></>,
  toast: <><rect x="6" y="6" width="68" height="44" rx="6" opacity=".28" /><rect x="28" y="30" width="42" height="16" rx="5" /><path d="M36 38h24" className="p" /></>,
  navigation: <><rect x="6" y="6" width="68" height="44" rx="6" className="o" /><path d="M6 20v-8a6 6 0 0 1 6-6h56a6 6 0 0 1 6 6v8z" /><path d="M14 13h8M34 13h10M50 13h10" className="p" /></>,
  footer: <><rect x="6" y="6" width="68" height="44" rx="6" className="o" /><path d="M6 32h68v12a6 6 0 0 1-6 6H12a6 6 0 0 1-6-6z" /><path d="M14 41h10M42 41h8M56 41h8" className="p" /></>,
};

function Catalog() {
  const t = c["content-catalog"];
  return (
    <Section width="full" className={styles.catalog}>
      <Heading size="large" title={t.title} body={t.body} />
      <ul>{(Object.keys(signs) as (keyof typeof signs)[]).map(key => <li key={key}><svg viewBox="0 0 80 56" aria-hidden>{signs[key]}</svg>{t.items[key]}</li>)}</ul>
    </Section>
  );
}

function Everywhere() {
  const t = c["works-everywhere"];
  return (
    <Section width="full" flush="bottom" className={styles.devices}>
      <Heading size="large" align="center" title={t.title} body={t.body} />
      <ul><li><Laptop aria-hidden />{t.laptop}</li><li><Smartphone aria-hidden />{t.phone}</li></ul>
      <div className={styles.desk}>
        <div className={styles.laptop}><div><Shot src={laptop} dark={laptopDark} alt={t.laptopAlt} /></div><i /></div>
        <Frame kind="phone" className={styles.handset}><Shot src={phone} dark={phoneDark} alt={t.phoneAlt} /></Frame>
      </div>
      <div className={styles.shelf}><Note>{t.caption}</Note></div>
    </Section>
  );
}

const swatches = ["foreground", "muted-foreground", "border-strong", "border", "background"] as const;
const meaning = ["success", "warning", "error", "info"] as const;
const corners = { tag: radius.radius.sm, control: radius.radius.md, panel: radius.radius.lg };

function Identity() {
  const t = c["visual-identity"];
  return (
    <Section width="full" flush="both" className={styles.identity}>
      <div data-cell="logo"><Heading title={t.title} /><Logo variant="horizontal" size={120} theme="light" label=".naeil" /><div><h3>{t.logo}</h3><p>{t.logoBody}</p></div></div>
      <div data-cell="type"><p aria-hidden>가Aあ</p><div><h3>{t.type}</h3><p>{t.typeBody}</p></div></div>
      <div data-cell="color">
        <ul>
          {swatches.map(name => <li key={name} style={{ background: semantic.semantic.light[name].$value }}><span>{semantic.semantic.light[name].$value}</span></li>)}
        </ul>
        <div><h3>{t.color}</h3><p>{t.colorBody}</p><span aria-hidden>{meaning.map(name => <i key={name} style={{ background: semantic.semantic.light[name].$value }} />)}</span></div>
      </div>
      <div data-cell="shape">
        <h3>{t.shape}</h3>
        <ul>{(Object.keys(corners) as (keyof typeof corners)[]).map(key => <li key={key}><i style={{ "--r": corners[key].$value } as CSSProperties} /><b>{corners[key].$value}</b>{t.corners[key]}</li>)}</ul>
      </div>
    </Section>
  );
}

/** Keys are inventory ids. See docs/showcase/parts.md. */
export const parts: PartMap = {
  "demo-video": DemoVideo,
  "embedded-demo": EmbeddedDemo,
  "sample-dialogue": Dialogue,
  "sample-result": Result,
  "example-gallery": Examples,
  "showcase": Showcase,
  "shot-wall": Wall,
  "photo-gallery": Views,
  "content-catalog": Catalog,
  "cast-picker": Cast,
  "calculator": Calculator,
  "audio-player": Listen,
  "toggle-compare": Toggle,
  "prompt-examples": Prompts,
  "works-everywhere": Everywhere,
  "live-data": LiveSunset,
  "visual-identity": Identity,
  "marquee-text": Marquee,
};
