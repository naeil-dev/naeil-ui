import type { ReactNode } from "react";
import { Heading, keep, Note, Section } from "../../shared/section";
import styles from "./hero-video.module.css";

interface HeroVideoProps {
  /** `guide` stands after the body; leave it out when the player shows it. */
  text: { title: string; body: string; guide?: string; caption?: string };
  /** A ready film player, usually `ShowcaseVideo`. */
  film: ReactNode;
}

export function HeroVideo({ text, film }: HeroVideoProps) {
  return (
    <Section tone="night" className={styles.film}>
      <Heading size="hero" title={text.title} />
      <p className={styles.filmBody}>{keep(text.body)}{text.guide && <span className={styles.guide}>{text.guide}</span>}</p>
      <div className={styles.player}>{film}</div>
      {text.caption && <Note>{text.caption}</Note>}
    </Section>
  );
}
