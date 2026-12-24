import { keep, phrases, Section } from "../../shared/section";
import styles from "./definition.module.css";

export function Definition({ text }: { text: { title: string; lead: string; body: string; terms: Record<string, string> } }) {
  return (
    <Section className={styles.definition}>
      <h2>{keep(text.title)}</h2>
      <div>
        <p className={styles.lead}>{phrases(text.lead)}</p>
        <p className={styles.definitionBody}>{text.body}</p>
        <dl>{Object.entries(text.terms).map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}</dl>
      </div>
    </Section>
  );
}
