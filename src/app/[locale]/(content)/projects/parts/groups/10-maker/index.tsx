import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";
import { Frame, Shot } from "../../shared/media";
import { Heading, keep, Note, phrases, Section } from "../../shared/section";
import { Face, people, type Person } from "../../shared/speaker";
import panel from "../../shared/media/source-panel-light.webp";
import panelDark from "../../shared/media/source-panel-dark.webp";
import type { PartMap } from "../../registry";
import { History, Research } from "./client";
import copy from "./copy.json";
import join from "./media/join-light.webp";
import joinDark from "./media/join-dark.webp";
import method from "./media/method-light.webp";
import methodDark from "./media/method-dark.webp";
import methodPhone from "./media/method-phone-light.webp";
import methodPhoneDark from "./media/method-phone-dark.webp";
import record from "./media/record-light.webp";
import recordDark from "./media/record-dark.webp";
import recordPhone from "./media/record-phone-light.webp";
import recordPhoneDark from "./media/record-phone-dark.webp";
import styles from "./maker.module.css";

const c = copy.parts;

function Facts() {
  const t = c["project-facts"];
  return (
    <Section className={styles.facts}>
      <h2>{keep(t.title)}</h2>
      <dl>{Object.entries(t.facts).map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{keep(value)}</dd></div>)}</dl>
    </Section>
  );
}

function FactSentence() {
  const t = c["project-facts:b"];
  return (
    <Section tone="soft" className={styles.sentence}>
      <h2 className="sr-only">{t.title}</h2>
      <p>
        {Object.entries(t.words).map(([key, word]) => (
          <span key={key} className={styles.word}><span><b>{word.value}</b><small>{word.label}</small></span>{word.after}{" "}</span>
        ))}
      </p>
    </Section>
  );
}

function Story() {
  const t = c["maker-story"];
  return (
    <Section tone="soft" className={styles.story}>
      <div className={styles.thought}>
        <svg viewBox="0 0 1000 460" preserveAspectRatio="none" aria-hidden>
          <ellipse cx="500" cy="235" rx="440" ry="170" /><ellipse cx="190" cy="170" rx="165" ry="120" /><ellipse cx="400" cy="120" rx="190" ry="116" /><ellipse cx="640" cy="128" rx="205" ry="122" />
          <ellipse cx="835" cy="205" rx="160" ry="128" /><ellipse cx="150" cy="290" rx="146" ry="110" /><ellipse cx="345" cy="345" rx="180" ry="108" /><ellipse cx="590" cy="348" rx="200" ry="108" /><ellipse cx="800" cy="315" rx="170" ry="106" />
        </svg>
        <h2>{phrases(t.title)}</h2>
        <i aria-hidden /><i aria-hidden /><i aria-hidden />
      </div>
      <div className={styles.storyText}>{Object.entries(t.body).map(([key, text]) => <p key={key}>{text}</p>)}</div>
      <figure>
        <Frame className={styles.wide}><Shot src={record} dark={recordDark} alt={t.alt} /></Frame>
        <Frame className={styles.narrow}><Shot src={recordPhone} dark={recordPhoneDark} alt={t.alt} /></Frame>
        <figcaption>{t.caption}</figcaption>
      </figure>
    </Section>
  );
}

function Letter() {
  const t = c["founder-letter"];
  return (
    <Section width="full" className={styles.letter}>
      <div className={styles.paper}>
        <div className={styles.stamp} aria-hidden>
          <span><Logo size={64} theme="light" label={null} /><b>{t.stamp}</b></span>
          <svg viewBox="0 0 160 90"><circle cx="45" cy="45" r="40" /><circle cx="45" cy="45" r="27" /><path d="M82 22q12-9 24 0t24 0t24 0M84 38q12-9 24 0t24 0t24 0M84 54q12-9 24 0t24 0t24 0M82 70q12-9 24 0t24 0t24 0" /></svg>
        </div>
        <h2>{t.title}</h2>
        {Object.entries(t.body).map(([key, text]) => <p key={key}>{text}</p>)}
        <footer>
          <svg viewBox="0 0 220 80" role="img" aria-label={t.sign}><path d="M8 58C28 20 44 6 46 22S24 74 34 70 60 34 66 38 56 66 66 64 86 40 92 42 84 64 94 62 122 14 128 18 108 66 120 64 140 44 148 46 146 62 158 58 182 46 212 40" /></svg>
          <span>{t.from}</span>
        </footer>
      </div>
      <Note example>{t.note}</Note>
    </Section>
  );
}

function Credits() {
  const t = c["team-credits"];
  const cast = (Object.keys(people) as Person[]).filter(who => who !== "company");
  return (
    <Section tone="night" className={styles.credits}>
      <h2>{t.title}</h2>
      <dl>{Object.entries(t.crew).map(([job, name]) => <div key={job}><dt>{job}</dt><dd>{keep(name)}</dd></div>)}</dl>
      <h3>{t.cast}</h3>
      <ul>{cast.map(who => <li key={who}><Face who={who} />{people[who].name}</li>)}</ul>
      <Note>{t.castNote} {t.note}</Note>
      <Button asChild variant="outline" size="lg"><a href="https://github.com/naeil-dev" target="_blank" rel="noreferrer">{t.link}<ArrowUpRight aria-hidden /></a></Button>
    </Section>
  );
}

function Beliefs() {
  const t = c.beliefs;
  const pictures = {
    first: <><Shot className={styles.wide} src={method} dark={methodDark} alt={t.items.first.alt} /><Shot className={styles.narrow} src={methodPhone} dark={methodPhoneDark} alt={t.items.first.alt} /></>,
    source: <Shot src={panel} dark={panelDark} alt={t.items.source.alt} />,
    people: <Shot src={join} dark={joinDark} alt={t.items.people.alt} />,
  };
  return (
    <Section className={styles.beliefs}>
      <h2>{t.title}</h2>
      <ol>
        {Object.entries(t.items).map(([key, item]) => (
          <li key={key} data-key={key}>
            <div><h3>{phrases(item.title)}</h3><p>{item.body}</p></div>
            <figure>
              <div>{pictures[key as keyof typeof pictures]}</div>
              {"note" in item && <figcaption>{item.note}</figcaption>}
            </figure>
          </li>
        ))}
      </ol>
    </Section>
  );
}

/** Sketches from docs/design/logo-ocean-concepts-2026-10-10. */
const sketches = {
  wave: <><path className={styles.sun} d="M88 126A57 57 0 1 1 201 116C181 132 164 135 144 127C120 117 107 116 88 126Z" /><path d="M27 157C61 157 67 132 99 132C122 132 133 148 156 148C180 148 198 136 226 137C207 151 196 178 160 179C131 180 118 163 96 163C67 163 54 177 27 157Z" /></>,
  light: <><path className={styles.sun} d="M84 119A48 48 0 1 1 173 119Z" /><path d="M111 137C128 131 147 134 155 144C143 151 122 153 104 147Z" /><path d="M85 166C105 155 125 160 143 162C156 164 166 162 177 158C175 171 158 180 139 178C118 175 102 173 85 177Z" /><path d="M53 204C84 182 110 187 137 192C161 197 184 193 207 182C197 204 168 219 137 215C104 211 78 201 53 204Z" /></>,
  hug: <><path d="M211 104C190 73 156 65 126 77C97 89 80 118 84 147C103 138 122 145 140 157C168 176 194 172 219 151C211 185 184 215 146 222C97 232 48 202 38 155C27 105 54 57 103 43C149 29 196 55 211 104Z" /><circle className={styles.sun} cx="151" cy="115" r="28" /></>,
};

function Options() {
  const t = c["options-explored"];
  return (
    <Section width="full" flush="both" className={styles.options}>
      <div className={styles.dropped}>
        <Heading title={t.title} body={t.body} />
        <ul>
          {Object.entries(t.dropped).map(([key, item]) => (
            <li key={key}>
              <svg viewBox="16 24 224 210" aria-hidden>{sketches[key as keyof typeof sketches]}</svg>
              <div><h3>{item.name}</h3><p>{item.why}</p></div>
            </li>
          ))}
        </ul>
      </div>
      <div className={styles.chosen}>
        <Logo size={360} theme="dark" label={null} />
        <p>{t.chosen.label}</p>
        <h3>{t.chosen.name}</h3>
        <p>{t.chosen.why}</p>
      </div>
    </Section>
  );
}

function Lessons() {
  const { title, first, second } = c.lessons;
  return (
    <Section className={styles.lessons}>
      <Heading size="large" title={title} />
      <article>
        <figure>
          <div className={styles.frames} role="img" aria-label={`${first.strip}: ${first.wrong}`}>
            {["blank", "wrong", "start", "half", "full"].map(step => <span key={step} data-step={step}><i /><i /><i /><i /></span>)}
          </div>
          <figcaption><b>{first.wrong}</b><span>{first.frames}</span></figcaption>
        </figure>
        <div><h3>{first.title}</h3><p>{first.body}</p></div>
      </article>
      <article data-side="right">
        <figure className={styles.measure} aria-hidden>
          <div><span data-lines="3"><b>{second.before}</b></span><span data-lines="5"><b>{second.after}</b></span></div>
          <p>{second.bottom}</p>
          <figcaption>{second.note}</figcaption>
        </figure>
        <div><h3>{second.title}</h3><p>{second.body}</p></div>
      </article>
    </Section>
  );
}

function Vision() {
  const t = c.vision;
  return (
    <Section width="full" flush="bottom" className={styles.vision}>
      <Heading size="large" align="center" title={t.title} body={t.body} />
      <p className={styles.visionNote}>{t.note}</p>
      <ul>
        {Object.entries(t.pages).map(([key, name]) => (
          <li key={key} data-page={key}>
            <h3>{keep(name)}</h3>
            <div aria-hidden><i /><i /><i /><i /><i /><i /></div>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Constraints() {
  const t = c.constraints;
  return (
    <Section width="full" className={styles.constraints}>
      <div>
        <Heading title={t.title} body={t.body} />
        <div className={styles.drawing} aria-hidden>
          <span className={styles.height}>{t.height}</span>
          <span className={styles.big}>{t.label}</span>
          <div>{Object.entries(t.samples).map(([lang, text]) => <span key={lang} lang={lang}>{text}</span>)}</div>
        </div>
        <ul>{Object.entries(t.items).map(([key, item]) => <li key={key}><h3>{item.title}</h3><p>{item.body}</p></li>)}</ul>
      </div>
    </Section>
  );
}

export const parts: PartMap = {
  "project-facts": Facts,
  "project-facts:b": FactSentence,
  "maker-story": Story,
  "founder-letter": Letter,
  "team-credits": Credits,
  beliefs: Beliefs,
  "research-process": Research,
  "options-explored": Options,
  lessons: Lessons,
  "version-history": History,
  vision: Vision,
  constraints: Constraints,
};
