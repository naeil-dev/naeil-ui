"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shot, type Pair } from "../../shared/media";
import { Heading, keep, Note, Section } from "../../shared/section";
import styles from "./use-cases.module.css";

interface UseCasesProps {
  text: { title: string; caption: string; cards: Record<string, { title: string; body: string }> };
  labels: { previous: string; next: string; list: string; cards: Record<string, { alt: string }> };
  /** Phone screens, keyed like the cards. */
  media: Record<string, Pair>;
}

export function UseCases({ text, labels, media }: UseCasesProps) {
  const list = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  function move(direction: 1 | -1) {
    const node = list.current!;
    const card = node.firstElementChild!.getBoundingClientRect().width;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    node.scrollBy({ left: direction * card, behavior: calm ? "auto" : "smooth" });
  }
  function measure() {
    const { scrollLeft, scrollWidth, clientWidth } = list.current!;
    setEdge({ start: scrollLeft < 8, end: scrollLeft + clientWidth > scrollWidth - 8 });
  }
  return (
    <Section width="full" className={styles.cases}>
      <div className={styles.casesHead}>
        <Heading size="large" title={text.title} />
        <div>
          <Button variant="outline" size="icon" aria-label={labels.previous} aria-disabled={edge.start} onClick={() => move(-1)}><ArrowLeft aria-hidden /></Button>
          <Button variant="outline" size="icon" aria-label={labels.next} aria-disabled={edge.end} onClick={() => move(1)}><ArrowRight aria-hidden /></Button>
        </div>
      </div>
      <ul ref={list} onScroll={measure} tabIndex={0} aria-label={labels.list} className="ui-focus">
        {Object.entries(text.cards).map(([key, card]) => {
          const [light, dark] = media[key];
          return <li key={key} data-card={key}>
            <div><Shot src={light} dark={dark} alt={labels.cards[key].alt} /></div>
            <h3>{card.title}</h3>
            <p>{keep(card.body)}</p>
          </li>;
        })}
      </ul>
      <Note>{text.caption}</Note>
    </Section>
  );
}
