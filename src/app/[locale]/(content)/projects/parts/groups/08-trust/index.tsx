import { ArrowUp } from "lucide-react";
import { Heading, Note, Section } from "../../shared/section";
import type { PartMap } from "../../registry";
import copy from "./copy.json";
import styles from "./trust.module.css";

const c = copy.parts;

function PrivacyPromise() {
  const t = c["privacy-promise"];
  return (
    <Section width="full" flush="bottom" className={styles.promise}>
      <Heading size="large" align="center" title={t.title} />
      <div className={styles.envelope}>
        <svg viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden><path d="M0 200L500 0l500 200v200H0z" /></svg>
        <dl>{Object.entries(t.facts).map(([key, fact]) => <div key={key}><dt>{fact.name}</dt><dd>{fact.body}</dd></div>)}</dl>
        <svg viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden><path d="M0 0l500 190L1000 0v300H0z" /><path d="M0 300L410 156M1000 300L590 156" /></svg>
      </div>
    </Section>
  );
}

/** Flat posters. The colour of each comes from the tile's own ink and accent. */
const pictures: Record<keyof typeof c["security-grid"]["items"], React.ReactNode> = {
  door: <><path d="M40 200V84a60 60 0 0 1 120 0v116z" /><path d="M100 200V44l60 -14v184z" data-accent /><circle cx="116" cy="128" r="6" /></>,
  name: <><rect x="18" y="58" width="164" height="112" rx="14" /><circle cx="62" cy="104" r="19" data-accent /><path d="M34 148a28 22 0 0 1 56 0z" data-accent /><path d="M108 98h52M108 126h36" data-line /></>,
  eye: <><path d="M6 114q94-104 188 0q-94 104-188 0z" /><circle cx="100" cy="114" r="37" data-accent /><circle cx="100" cy="114" r="15" /></>,
  cut: <><path d="M88 70l20-20a37 37 0 0 1 52 52l-22 22M112 158l-20 20a37 37 0 0 1-52-52l22-22" data-line data-thick /><path d="M58 66l-16-16M84 48l-5-22M40 92l-22-5M142 162l16 16M116 180l5 22M160 136l22 5" data-line data-accent /></>,
};

function SecurityGrid() {
  const t = c["security-grid"];
  return (
    <Section width="full" flush="top" className={styles.guards}>
      <div><Heading size="large" title={t.title} /><Note>{t.note}</Note></div>
      <ul>
        {Object.entries(t.items).map(([key, item]) => (
          <li key={key} data-guard={key}>
            <svg viewBox="0 0 200 228" aria-hidden>{pictures[key as keyof typeof pictures]}</svg>
            <h3>{item.title}</h3><p>{item.body}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Footnotes() {
  const t = c.footnotes;
  const label = (text: string, i: number) => text.replace("{n}", String(i + 1));
  return (
    <Section className={styles.footnotes}>
      <h2>{t.title}</h2>
      <p className={styles.claim}>
        {t.claim.map((piece, i) => (
          <span key={piece.number}>{piece.text}<span><b>{piece.number}</b><sup><a id={`claim-${i + 1}`} className="ui-focus" href={`#condition-${i + 1}`} aria-label={label(t.go, i)}>{i + 1}</a></sup></span>{piece.after} </span>
        ))}
      </p>
      <ol>
        {t.notes.map((note, i) => (
          <li key={note} id={`condition-${i + 1}`} tabIndex={-1}>
            <span aria-hidden>{i + 1}</span><p>{note}</p>
            <a className="ui-focus" href={`#claim-${i + 1}`} aria-label={label(t.back, i)}><ArrowUp aria-hidden /></a>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export const parts: PartMap = {
  "privacy-promise": PrivacyPromise,
  "security-grid": SecurityGrid,
  footnotes: Footnotes,
};
