"use client";

import { type CSSProperties, useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Screen, Shot, type Pair as Pictures } from "../../shared/media";
import { Heading, Note, Section } from "../../shared/section";
import styles from "./feature-carousel.module.css";

interface FeatureCarouselProps {
  /** `also` is one small line under the cards. */
  text: { title: string; note?: string; also?: string; cards: Record<string, { title: string; body: string }> };
  labels: { label: string; previous: string; next: string; cards: Record<string, { alt: string }> };
  /** Keyed like the cards. Colours follow the order. `beside` puts a tall picture next to the words. */
  media: Record<string, { wide: Pictures; phone: Pictures; beside?: boolean }>;
  /** For pictures cropped to one thing: larger on a phone. */
  closeUp?: boolean;
}

export function FeatureCarousel(props: FeatureCarouselProps) {
  // Two cards fit side by side, or under each other on a phone, so there is nothing to turn.
  return Object.keys(props.text.cards).length > 2 ? <Strip {...props} /> : <Pair {...props} />;
}

function Pair({ text, labels, media }: FeatureCarouselProps) {
  const cards = Object.entries(text.cards);
  const ratio = (key: string) => media[key].phone[0].height / media[key].phone[0].width;
  const shortest = Math.min(...cards.map(([key]) => ratio(key)));
  return (
    <Section className={cn(styles.carousel, styles.pair)}>
      <Heading size="large" align="center" title={text.title} />
      <ul>
        {cards.map(([key, card]) => (
          <li key={key} style={{ "--shot-scale": shortest / ratio(key) } as CSSProperties}>
            <div><h3>{card.title}</h3><p>{card.body}</p></div>
            <div className={styles.sheet}><Shot src={media[key].phone[0]} dark={media[key].phone[1]} alt={labels.cards[key].alt} /></div>
          </li>
        ))}
      </ul>
      {text.also && <p className={styles.also}>{text.also}</p>}
      {text.note && <Note>{text.note}</Note>}
    </Section>
  );
}

function Strip({ text, labels, media, closeUp }: FeatureCarouselProps) {
  const list = useRef<HTMLUListElement>(null);
  const cards = Object.entries(text.cards);
  const [at, setAt] = useState(0);
  const controls = useRef<HTMLDivElement>(null);
  const held = useRef<Element | null>(null);
  // An arrow that switches off at an end would drop the focus; hand it to the other arrow.
  useLayoutEffect(() => {
    const [back, forward] = controls.current!.querySelectorAll("button");
    if (at === 0 && held.current === back) forward.focus({ preventScroll: true });
    if (at === cards.length - 1 && held.current === forward) back.focus({ preventScroll: true });
    held.current = null;
  }, [at, cards.length]);
  function go(next: number) {
    const node = list.current!;
    const card = node.children[next] as HTMLElement;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    node.scrollTo({ left: card.offsetLeft - (node.clientWidth - card.offsetWidth) / 2, behavior: calm ? "auto" : "smooth" });
  }
  function measure() {
    const node = list.current!;
    const middle = node.scrollLeft + node.clientWidth / 2;
    const distances = Array.from(node.children, child => Math.abs((child as HTMLElement).offsetLeft + (child as HTMLElement).offsetWidth / 2 - middle));
    held.current = document.activeElement;
    setAt(distances.indexOf(Math.min(...distances)));
  }
  return (
    <Section width="full" className={styles.carousel}>
      <Heading size="large" align="center" title={text.title} />
      <ul ref={list} data-close-up={closeUp} onScroll={measure} tabIndex={0} aria-label={labels.label} className="ui-focus">
        {cards.map(([key, card], i) => (
          <li key={key} data-beside={media[key].beside} data-now={i === at}>
            <div><h3>{card.title}</h3><p>{card.body}</p></div>
            <div className={styles.sheet}><Screen wide={media[key].wide} phone={media[key].phone} alt={labels.cards[key].alt} /></div>
          </li>
        ))}
      </ul>
      <div ref={controls} className={styles.controls}>
        <Button type="button" variant="outline" size="icon-lg" aria-label={labels.previous} disabled={at === 0} onClick={() => go(at - 1)}><ArrowLeft aria-hidden /></Button>
        <p aria-live="polite">{at + 1} / {cards.length}</p>
        <Button type="button" variant="outline" size="icon-lg" aria-label={labels.next} disabled={at === cards.length - 1} onClick={() => go(at + 1)}><ArrowRight aria-hidden /></Button>
      </div>
      {text.also && <p className={styles.also}>{text.also}</p>}
      {text.note && <Note>{text.note}</Note>}
    </Section>
  );
}
