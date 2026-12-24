import type { CSSProperties } from "react";
import { Heading, Note, Section } from "../../shared/section";
import type { PartMap } from "../../registry";
import { media } from "../../samples";
import { Audience } from "./audience";
import { Definition } from "./definition";
import { Problem } from "./problem";
import { UseCases } from "./use-cases";
import copy from "./copy.json";
import styles from "./why.module.css";

const c = copy.parts;

function Statement() {
  const words = c.statement.text.split(" ");
  return (
    <Section width="full" flush="both" className={styles.statement}>
      <h2 style={{ "--count": words.length } as CSSProperties}>
        {words.map((word, i) => <span key={i}><span style={{ "--i": i } as CSSProperties}>{word}</span>{" "}</span>)}
      </h2>
    </Section>
  );
}

function Pillars() {
  const t = c.pillars;
  return (
    <Section className={styles.pillars}>
      <Heading title={t.title} />
      <ul>
        {Object.entries(t.items).map(([key, item]) => (
          <li key={key} data-key={key}>
            <span aria-hidden>{item.mark}</span>
            <h3>{item.title}</h3>
            <p>{item.body}</p>
            {"note" in item && <Note>{item.note}</Note>}
          </li>
        ))}
      </ul>
    </Section>
  );
}

/** Flat portraits drawn here, so nobody mistakes the AI roles' faces for users. */
function Portrait({ who }: { who: string }) {
  return (
    <svg viewBox="0 0 160 160" aria-hidden data-who={who}>
      <circle cx="80" cy="80" r="80" className={styles.back} />
      <g clipPath={`circle(80px at 80px 80px)`}>
        {who === "solo" && <path d="M38 84c-4-40 16-60 42-60s46 20 42 60c2 24 6 34 10 44H28c4-10 8-20 10-44z" className={styles.hair} />}
        <path d="M22 168c2-34 26-46 58-46s56 12 58 46z" className={styles.cloth} />
        <path d="M68 100h24v24c0 8-24 8-24 0z" className={styles.skinDark} />
        <ellipse cx="80" cy="80" rx="27" ry="32" className={styles.skin} />
        {who === "buyer" && <><path d="M51 78c-4-34 12-46 32-46 18 0 30 12 26 44-4-12-8-18-14-22-14 6-32 6-38 4-4 6-5 12-6 20z" className={styles.hair} /><g className={styles.glasses}><circle cx="69" cy="82" r="9" /><circle cx="92" cy="82" r="9" /><path d="M78 81h5" /></g></>}
        {who === "lead" && <><path d="M52 74c-2-28 12-40 30-40 20 0 28 14 26 40-3-10-6-14-10-18-12 4-30 0-36-2-6 6-8 12-10 20z" className={styles.hair} /><path d="M70 122l10 14 10-14 6 6-16 40-16-40z" className={styles.shirt} /></>}
        {who === "solo" && <path d="M52 76c0-26 14-38 28-38s28 12 28 38c-10-4-20-12-24-22-6 12-20 20-32 22z" className={styles.hair} />}
        {who !== "buyer" && <g className={styles.ink}><circle cx="69" cy="83" r="2.6" /><circle cx="91" cy="83" r="2.6" /></g>}
        {who === "buyer" && <g className={styles.ink}><circle cx="69" cy="82" r="2.4" /><circle cx="92" cy="82" r="2.4" /></g>}
        <path d="M73 97c4 4 10 4 14 0" className={styles.mouth} />
      </g>
    </svg>
  );
}

function Personas() {
  const t = c.personas;
  const ids = Object.keys(t.people) as (keyof typeof t.people)[];
  return (
    <Section className={styles.personas}>
      <Heading title={t.title} />
      <div className={styles.people}>
        {ids.map(id => (
          <article key={id}>
            <Portrait who={id} />
            <h3>{t.people[id].name}</h3>
            <p>{t.people[id].intro}</p>
            <dl>{Object.entries(t.rows).map(([row, values]) => <div key={row}><dt>{row}</dt><dd>{values[id]}</dd></div>)}</dl>
          </article>
        ))}
      </div>
      <Note example>{t.note}</Note>
    </Section>
  );
}

export const parts: PartMap = {
  definition: () => <Definition text={c.definition} />,
  problem: () => <Problem text={c.problem} />,
  statement: Statement,
  pillars: Pillars,
  audience: () => <Audience text={c.audience} />,
  "use-cases": () => <UseCases text={c["use-cases"]} labels={c["use-cases"]} media={media["use-cases"]} />,
  personas: Personas,
};
