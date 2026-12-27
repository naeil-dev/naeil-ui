import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Heading, keep, phrases, Section } from "../../shared/section";
import styles from "./single-quote.module.css";

interface Voice {
  quote: string;
  name: string;
  about: string;
  /** The original words. */
  href?: string;
}

interface SingleQuoteProps {
  /** One sentence fills the section. With `more` voices it leads them, under the title of the section. */
  text: Voice & { title?: string; more?: Voice[] };
}

function Words({ voice, className, loud }: { voice: Voice; className?: string; loud?: boolean }) {
  return (
    <figure className={className}>
      <blockquote>{loud ? phrases(voice.quote) : keep(voice.quote)}</blockquote>
      <figcaption>
        {voice.href ? <a href={voice.href} aria-label={`${voice.name}, ${voice.about}`} className="ui-focus">{keep(voice.name)}<ArrowUpRight aria-hidden /></a> : <b>{keep(voice.name)}</b>}
        {voice.about}
      </figcaption>
    </figure>
  );
}

export function SingleQuote({ text }: SingleQuoteProps) {
  return (
    <Section width="full" flush="both" className={cn(styles.quote, text.more && styles.voices)}>
      {text.title && <Heading size="large" title={text.title} />}
      <Words loud voice={text} className={styles.lead} />
      {text.more && <ul>{text.more.map(voice => <li key={voice.quote}><Words voice={voice} /></li>)}</ul>}
    </Section>
  );
}
