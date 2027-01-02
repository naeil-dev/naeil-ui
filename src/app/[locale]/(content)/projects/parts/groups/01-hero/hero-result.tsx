import { cn } from "@/lib/utils";
import { Heading, Note, Section } from "../../shared/section";
import { Fold } from "./fold";
import styles from "./hero-result.module.css";

interface Row {
  name: string; verdict: string; reason: string;
  /** Source numbers, separated by spaces. */
  sources: string;
  /** Colour of the verdict: go, stop or wait. */
  tone: string;
  /** Step back behind the other rows. */
  quiet?: boolean;
}

interface HeroResultProps {
  /** `more` folds the quiet rows behind a button of that name, `sourceOpen` does the same with the source. */
  text: {
    title: string; body: string; caption: string; more?: string; sourceOpen?: string;
    /** What any report gives, large beside the paper. The same numbers mark the places in the paper: its rows, its open question, its source. Needs `more` and `sourceOpen`. */
    points?: { split: string; next: string; grounds: string };
    /** With points the paper is only the example: its tag, and how the answer changed the judgement. */
    exampleLabel?: string; exampleBefore?: string; exampleAfter?: string;
  };
  paper: { kind: string; question: string; rows: Record<string, Row>; openTitle: string; open: string };
  /** The opened source, and the row and number in the paper it belongs to. */
  source: { title: string; name: string; text: string; row: string; number: string };
  /** hero for a first screen, large further down a page. */
  size?: "hero" | "large";
}

/** Keeps a quoted verdict and the ending after it on one line. */
function quoted(text: string) {
  return /[“「]/.test(text) ? text.split(/(“[^”]*”\S*|「[^」]*」)/).map((part, i) => i % 2 ? <span key={i} className={styles.quoted}>{part}</span> : part) : text;
}

/** The number a point and its place in the paper share. */
function Spot({ at }: { at: "split" | "next" | "grounds" }) {
  return <i className={styles.spot} data-at={at} aria-hidden>{{ split: 1, next: 2, grounds: 3 }[at]}</i>;
}

export function HeroResult({ text, paper, source, size = "hero" }: HeroResultProps) {
  const rows = Object.entries(paper.rows);
  const quiet = rows.some(([, row]) => row.quiet);
  // With `text.more` the quiet rows wait behind a button; with `text.sourceOpen` so does the source.
  const { more, sourceOpen, points } = text;
  const list = (shown: typeof rows) => (
    <dl>
      {shown.map(([key, row]) => (
        <div key={key} data-verdict={row.tone} data-quiet={quiet ? !!row.quiet : undefined}>
          <dt>{more ? <>{row.name} <small>{key}</small></> : <><b>{key}</b>{row.name}</>}</dt>
          <dd>
            <strong>{row.verdict}</strong>
            <p>{row.reason}<span>{row.sources.split(" ").map(n => <i key={n} data-open={!sourceOpen && key === source.row && n === source.number || undefined}>[{n}]</i>)}</span></p>
            {sourceOpen && !points && key === source.row && <Fold label={sourceOpen} className={styles.open}>{opened}</Fold>}
          </dd>
        </div>
      ))}
    </dl>
  );
  const opened = (
    <aside className={cn("dark", styles.source)} aria-label={source.title}>
      <h3>{source.title}</h3>
      <p>{source.name}</p>
      <blockquote lang="en">{source.text}</blockquote>
    </aside>
  );
  const story = list(more ? rows.filter(([, row]) => !row.quiet) : rows);
  const paperView = (
    <article className={styles.paper} aria-label={paper.kind}>
      {points && <div className={styles.example}><b>{text.exampleLabel}</b>{text.exampleBefore && <p>{quoted(text.exampleBefore)}</p>}{text.exampleAfter && <p>{quoted(text.exampleAfter)}</p>}</div>}
      <p className={styles.paperKind}>{paper.kind}</p>
      <h3>{paper.question}</h3>
      {points ? <div className={styles.place}><Spot at="split" />{story}</div> : story}
      <div className={styles.paperOpen}>{points && <Spot at="next" />}<h4>{paper.openTitle}</h4><p>{paper.open}</p></div>
      {points && sourceOpen && <div className={styles.place}><Spot at="grounds" /><Fold label={sourceOpen} className={styles.open}>{opened}</Fold></div>}
      {more && <Fold label={more} className={styles.open}>{list(rows.filter(([, row]) => row.quiet))}</Fold>}
    </article>
  );
  return (
    <Section flush="bottom" className={cn(styles.result, points && styles.withPoints)}>
      <Heading size={size} align="center" title={text.title} body={quoted(text.body)} />
      {points ? (
        <div className={cn(styles.sides, styles.short)}>
          <ol>{(["split", "next", "grounds"] as const).map(at => <li key={at}><Spot at={at} /><h3>{points[at]}</h3></li>)}</ol>
          <div className={styles.side}>{paperView}<Note>{text.caption}</Note></div>
        </div>
      ) : <>
        <div className={cn(styles.desk, more && styles.short)}>
          {paperView}
          {!sourceOpen && opened}
        </div>
        <Note>{text.caption}</Note>
      </>}
    </Section>
  );
}
