"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shot, type Pair } from "../../shared/media";
import { Heading, keep, Note, Section } from "../../shared/section";
import styles from "./use-cases.module.css";

interface UseCasesProps {
  /** Three cards or fewer stand in full, without arrows. `invite` and `links` close a page. */
  text: {
    title: string; caption?: string; cards: Record<string, { title: string; body: string }>;
    invite?: string; links?: { maker: { text: string; href: string }; projects: string };
  };
  labels: { previous?: string; next?: string; list: string; cards: Record<string, { alt: string; ask?: string }> };
  /** Phone screens, keyed like the cards. */
  media: Record<string, Pair>;
  /** What was judged on each screen, for three cards or fewer: it stands above the screen, and the words of the card above both. `labels.cards[key].ask` describes it. */
  asks?: Record<string, Pair>;
  /** Where `links.projects` leads. */
  href?: string;
}

export function UseCases({ text, labels, media, asks, href = "" }: UseCasesProps) {
  const strip = Object.keys(text.cards).length > 3;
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
        {strip && <div>
          <Button variant="outline" size="icon" aria-label={labels.previous} aria-disabled={edge.start} onClick={() => move(-1)}><ArrowLeft aria-hidden /></Button>
          <Button variant="outline" size="icon" aria-label={labels.next} aria-disabled={edge.end} onClick={() => move(1)}><ArrowRight aria-hidden /></Button>
        </div>}
      </div>
      <ul ref={list} onScroll={measure} tabIndex={strip ? 0 : undefined} aria-label={labels.list} data-strip={strip} data-asks={asks && !strip} className="ui-focus">
        {Object.entries(text.cards).map(([key, card]) => {
          const [light, dark] = media[key];
          const screen = <div><Shot src={light} dark={dark} alt={labels.cards[key].alt} /></div>;
          const words = <><h3>{card.title}</h3><p>{keep(card.body)}</p></>;
          const ask = strip ? undefined : asks?.[key];
          return <li key={key} data-card={key}>
            {ask ? <>{words}<div><Shot src={ask[0]} dark={ask[1]} alt={labels.cards[key].ask ?? ""} /></div>{screen}</> : <>{screen}{words}</>}
          </li>;
        })}
      </ul>
      {text.caption && <Note>{text.caption}</Note>}
      {text.links && <div className={styles.close}>
        <p>{text.invite}</p>
        <a href={text.links.maker.href} className="ui-focus">{text.links.maker.text}<ArrowUpRight aria-hidden /></a>
        <Link href={href} className="ui-focus">{text.links.projects}<ArrowRight aria-hidden /></Link>
      </div>}
    </Section>
  );
}
