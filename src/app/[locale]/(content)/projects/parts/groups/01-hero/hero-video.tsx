import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Heading, keep, Note, Section } from "../../shared/section";
import styles from "./hero-video.module.css";

interface HeroVideoProps {
  /** `guide` stands after the body; leave it out when the player shows it. */
  text: { title: string; body: string; guide?: string; caption?: string };
  /** A ready film player, usually `ShowcaseVideo`. */
  film: ReactNode;
  as?: "h1" | "h2";
  /** screen: keep title, body and whole film inside the first window; the player shows the guide. */
  fit?: "width" | "screen";
}

export function HeroVideo({ text, film, as, fit = "width" }: HeroVideoProps) {
  return (
    <Section tone="night" className={cn(styles.film, fit === "screen" && styles.fit)}>
      <Heading size={fit === "screen" ? "large" : "hero"} as={as} title={text.title} />
      <p className={styles.filmBody}>{keep(text.body)}{fit === "width" && text.guide && <span className={styles.guide}>{text.guide}</span>}</p>
      <div className={styles.player}>{film}</div>
      {text.caption && <Note>{text.caption}</Note>}
    </Section>
  );
}
