import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Heading, Section } from "../../shared/section";
import styles from "./audience.module.css";

type Reader = { who: string; body: string };

interface AudienceProps {
  /** Exactly two readers: one person and a group. */
  text: { title: string; alone: Reader; team: Reader; link?: string };
  /** Closes a page: the title stands above the halves as a real heading, and `text.link` leads here below them. */
  href?: string;
}

export function Audience({ text, href }: AudienceProps) {
  return (
    <Section tone={href ? "soft" : "plain"} width="full" flush="both" className={styles.audience}>
      {href ? <div className={styles.head}><Heading size="large" title={text.title} /></div> : <h2>{text.title}</h2>}
      <div className={styles.sides} data-closing={!!href}>
        <div data-side="alone">
          <svg viewBox="0 0 400 220" aria-hidden><circle cx="70" cy="150" r="70" /></svg>
          <h3>{text.alone.who}</h3><p>{text.alone.body}</p>
        </div>
        <div data-side="team" className="dark">
          <svg viewBox="0 0 400 220" aria-hidden><circle cx="70" cy="150" r="70" /><circle cx="170" cy="150" r="70" /><circle cx="270" cy="150" r="70" /><circle cx="120" cy="70" r="70" /><circle cx="220" cy="70" r="70" /></svg>
          <h3>{text.team.who}</h3><p>{text.team.body}</p>
        </div>
      </div>
      {href && <p className={styles.more}><Link href={href} className="ui-focus">{text.link}<ArrowRight aria-hidden /></Link></p>}
    </Section>
  );
}
