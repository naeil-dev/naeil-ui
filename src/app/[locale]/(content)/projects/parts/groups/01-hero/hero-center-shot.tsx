import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Frame, Shot, type Pair } from "../../shared/media";
import { Heading, keep, Section } from "../../shared/section";
import shared from "../../shared/shared.module.css";
import styles from "./hero-center-shot.module.css";

type Run = Record<"ask" | "picks" | "cost", Pair>;
type Wide = { wide: Pair; phone: Pair };

interface CenterShotProps {
  /** `button` needs `href`. */
  text: { title: string; body: string; button?: string; caption: string };
  /** `alt` describes the paper beside the screen, `parts` the pictures of `run`. */
  labels: { reportAlt?: string; alt?: string; parts?: { ask: string; picks: string; cost: string } };
  /** A screen with a second paper over it, or `run`: parts of one run of an app, `ask` then `picks` then `cost`, with the caption below. All are phone crops at every width. */
  media: Wide & { beside: Wide } | { run: Run };
  href?: string;
  as?: "h1" | "h2";
  /** Further down a page: the dark pictures on a night band, under a smaller title. */
  night?: boolean;
}

export function CenterShot({ text, labels, media, href, as, night }: CenterShotProps) {
  const alone = "run" in media;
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
        <RunPictures run={media.run} labels={labels.parts} />
        {caption}
      </figure>}
    </Section>
  );
}

function RunPictures({ run, labels }: { run: Run; labels: CenterShotProps["labels"]["parts"] }) {
  // The answers vary in height by language. Size both columns to 640px, then shrink them together.
  const height = 640;
  const gap = 20;
  const ratio = ([image]: Pair) => image.height / image.width;
  const picture = (key: keyof Run) => (
    <Frame><Shot src={run[key][0]} dark={run[key][1]} alt={labels?.[key] ?? ""} /></Frame>
  );
  return (
    <div className={cn(shared.mediaPanel, styles.run)}>
      <div style={{ flexBasis: (height - gap) / (ratio(run.ask) + ratio(run.picks)) }}>
        {picture("ask")}
        {picture("picks")}
      </div>
      <div style={{ flexBasis: height / ratio(run.cost) }}>{picture("cost")}</div>
    </div>
  );
}
