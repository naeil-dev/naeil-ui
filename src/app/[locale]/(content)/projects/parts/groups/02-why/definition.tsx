import { Heading, keep, phrases, Section } from "../../shared/section";
import shared from "../../shared/shared.module.css";
import styles from "./definition.module.css";

interface DefinitionProps {
  /** `title` asks and `lead` answers. With a `maker` the answer leads and the name and maker form the credit. `shapes` draws the three ways to answer. */
  text: { title: string; maker?: string; lead: string; body?: string; terms?: Record<string, string>; shapes?: Record<Shape, { name: string; ask: string }> };
  /** Words inside the drawings, and what each drawing shows. */
  labels?: { shapes: Record<Shape, { alt: string; words: string[] }> };
}

type Shape = "yesno" | "choice" | "score";

/** An answer without a sentence: a place on a line, one of four, a step. The marked place is only an example. */
function Answer({ shape, alt, words }: { shape: Shape; alt: string; words: string[] }) {
  return (
    <div role="img" aria-label={alt} className={styles.answer} data-shape={shape}>
      {shape === "yesno" && <><i /><span>{words[0]}<b>0</b></span><span>{words[1]}<b>1</b></span></>}
      {shape === "choice" && words.map((word, i) => <span key={word} data-on={i === 1}>{word}</span>)}
      {shape === "score" && <>{[0, 1, 2, 3, 4].map(step => <i key={step} data-on={step === 3}>{step}</i>)}<span>{words[0]}</span><span>{words[1]}</span></>}
    </div>
  );
}

export function Definition({ text, labels }: DefinitionProps) {
  return (
    <Section className={styles.definition}>
      {!text.maker && <h2>{keep(text.title)}</h2>}
      <div className={text.maker ? styles.named : undefined}>
        {text.maker ? (
          <Heading title={text.lead} body={`${text.title} · ${text.maker}`} />
        ) : <p className={styles.lead}>{phrases(text.lead)}</p>}
        {text.body && <p className={styles.definitionBody}>{text.body}</p>}
        {text.terms && <dl>{Object.entries(text.terms).map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}</dl>}
      </div>
      {text.shapes && labels && <ul className={`${shared.mediaPanel} ${styles.shapes}`}>
        {(Object.keys(text.shapes) as Shape[]).map(shape => {
          const { name, ask } = text.shapes![shape];
          return <li key={shape}>
            <p className={styles.asked}>{ask}</p>
            <Answer shape={shape} {...labels.shapes[shape]} />
            <h3>{name}</h3>
          </li>;
        })}
      </ul>}
    </Section>
  );
}
