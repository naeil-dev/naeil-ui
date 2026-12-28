import { cn } from "@/lib/utils";
import { Heading, Note, Section } from "../../shared/section";
import styles from "./problem.module.css";

interface ProblemProps {
  /** Up to six worries, keyed a to f by their place around the title; three of them (a, b, e) make one pile above it. A list of four stands in the four corners, the first one top right. `case` opens the story of the page; its last sentence is the question. */
  text: { title: string; body?: string; worries: Record<string, string> | string[]; note?: string; case?: string };
  /** Says what kind of case it is, beside the case. */
  labels?: { case: string };
  /** Makes "a" the loud one. */
  lead?: boolean;
  /** Marks the worries as made up; a word replaces the Korean one. */
  example?: boolean | string;
}

export function Problem({ text, labels, lead = false, example = true }: ProblemProps) {
  const story = text.case?.split(/(?<=[.?!]) /) ?? [];
  const corners = Array.isArray(text.worries);
  const pile = !corners && (!!text.case || Object.keys(text.worries).length <= 3);
  return (
    <Section tone="soft" width="full" className={cn(styles.problem, pile && styles.pile, corners && styles.corners)}>
      <Heading size="large" align="center" title={text.title} body={text.body} />
      <ul data-lead={lead}>{Object.entries(text.worries).map(([key, worry]) => <li key={key} data-at={corners ? "abdf"[+key] : key}>{worry}</li>)}</ul>
      {text.note && <Note example={example}>{text.note}</Note>}
      {text.case && (
        <div className={styles.case}>
          <p className={styles.caseLabel}>{labels?.case}</p>
          <p>{story.slice(0, -1).map(line => <span key={line}>{line}&nbsp;</span>)}</p>
          <p className={styles.question}>{story.at(-1)}</p>
        </div>
      )}
    </Section>
  );
}
