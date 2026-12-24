import { FileJson, FileText, Link2 } from "lucide-react";
import { Heading, Note, Section } from "../../shared/section";
import type { PartMap } from "../../registry";
import { BeforeAfter, ModelLineup, Versus } from "./client";
import copy from "./copy.json";
import styles from "./compare.module.css";

const c = copy.parts;
const icons = { share: Link2, markdown: FileText, json: FileJson };
const ways = ["share", "markdown", "json"] as const;

// The phone layout changes display, which drops table semantics, so the roles are written out.
function ComparisonTable() {
  const t = c["comparison-table"];
  return (
    <Section className={styles.tableSection}>
      <Heading size="large" title={t.title} />
      <table role="table" className={styles.table}>
        <caption className="sr-only">{t.caption}</caption>
        <thead role="rowgroup">
          <tr role="row">
            <th role="columnheader" scope="col"><span className="sr-only">{t.corner}</span></th>
            {ways.map(way => {
              const Icon = icons[way];
              return <th key={way} role="columnheader" scope="col"><Icon aria-hidden /><b>{t.columns[way]}</b><span>{t.formats[way]}</span></th>;
            })}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {t.rows.map(row => (
            <tr key={row.name} role="row">
              <th role="rowheader" scope="row">{row.name}</th>
              {ways.map(way => <td key={way} role="cell">{row[way]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      <Note>{t.note}</Note>
    </Section>
  );
}

function FitCheck() {
  const t = c["fit-check"];
  return (
    <Section className={styles.fit}>
      <Heading title={t.title} />
      {([["yes", t.yes, t.fits], ["no", t.no, t.misfits]] as const).map(([key, name, items]) => (
        <div key={key} data-fit={key}>
          <h3>
            <svg viewBox="0 0 100 100" aria-hidden>{key === "yes" ? <circle cx="50" cy="50" r="38" /> : <path d="M18 18l64 64M82 18L18 82" />}</svg>
            {name}
          </h3>
          <ul>{items.map(item => <li key={item}>{item}</li>)}</ul>
        </div>
      ))}
    </Section>
  );
}

export const parts: PartMap = {
  "before-after": BeforeAfter,
  "comparison-table": ComparisonTable,
  versus: Versus,
  "model-lineup": ModelLineup,
  "fit-check": FitCheck,
};
