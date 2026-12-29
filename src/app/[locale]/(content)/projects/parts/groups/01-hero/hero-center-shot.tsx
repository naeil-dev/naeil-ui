import type { CSSProperties } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Frame, Shot, type Pair } from "../../shared/media";
import { Heading, keep, Section } from "../../shared/section";
import styles from "./hero-center-shot.module.css";

type Wide = { wide: Pair; phone: Pair };

interface CenterShotProps {
  /** `button` needs `href`. */
  text: { title: string; body: string; button?: string; caption: string };
  /** `alt` describes the paper beside the screen, `parts` the pictures of `run`. */
  labels: { reportAlt?: string; alt?: string; parts?: { ask: string; picks: string; cost: string } };
  /** A screen with a second paper over it, or `run`: parts of one run of an app, `ask` above `picks` in one frame, `cost` in the other, with the caption below. All are phone crops at every width. */
  media: Wide & { beside: Wide } | { run: Record<"ask" | "picks" | "cost", Pair> };
  href?: string;
  as?: "h1" | "h2";
  /** Further down a page: the dark pictures on a night band, under a smaller title. */
  night?: boolean;
}

export function CenterShot({ text, labels, media, href, as, night }: CenterShotProps) {
  const alone = "run" in media;
  const tall = (key: "ask" | "picks" | "cost") => alone ? media.run[key][0].height / media.run[key][0].width : 0;
  const caption = <figcaption>{keep(text.caption)}</figcaption>;
  return (
    <Section tone={night ? "night" : undefined} flush={alone ? undefined : "bottom"} className={cn(styles.center, alone && styles.alone)}>
      <Heading size={night ? "large" : "hero"} align="center" as={as} title={text.title} body={text.body}>
        {text.button && href && <Button asChild size="lg"><Link href={href}>{text.button}</Link></Button>}
      </Heading>
      {!alone ? <figure>
        {caption}
        <div className={styles.wideShot}>
          <Frame kind="window"><Shot src={media.wide[0]} dark={media.wide[1]} alt={labels.reportAlt ?? ""} /><i className={styles.pressed} aria-hidden /></Frame>
          <Frame className={styles.panel}><Shot src={media.beside.wide[0]} dark={media.beside.wide[1]} alt={labels.alt ?? ""} /></Frame>
        </div>
        <Frame kind="phone" className={styles.phoneShot}>
          <Shot src={media.phone[0]} dark={media.phone[1]} alt={labels.reportAlt ?? ""} />
          <div className={styles.sheet}><Shot src={media.beside.phone[0]} dark={media.beside.phone[1]} alt={labels.alt ?? ""} /></div>
        </Frame>
      </figure> : <figure>
        {/* The width of the first card, beside a second of 1, at which both end at one height. .0164 of the picks is covered, see the styles. */}
        <div className={styles.run} style={{ "--first": `${(tall("cost") / (tall("ask") + tall("picks") - .0164)).toFixed(3)}fr` } as CSSProperties}>
          {([["ask", "picks"], ["cost"]] as const).map(card => <Frame key={card[0]}>
            {card.map(key => <div key={key} className={styles[key]}><Shot src={media.run[key][0]} dark={media.run[key][1]} alt={labels.parts?.[key] ?? ""} /></div>)}
          </Frame>)}
        </div>
        {caption}
      </figure>}
    </Section>
  );
}
