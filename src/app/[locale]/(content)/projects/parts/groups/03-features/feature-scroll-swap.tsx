"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Frame, Shot, type Pair } from "../../shared/media";
import { Heading, Note, Section } from "../../shared/section";
import styles from "./feature-scroll-swap.module.css";

interface ScrollSwapProps {
  /** With `exampleLabel` the picture and the `example` line of a step stand together in one block of that name, beside the steps. */
  text: { title: string; note: string; exampleLabel?: string; steps: Record<string, { title: string; body: string; example?: string }> };
  labels: { steps: Record<string, { alt: string }> };
  /** Phone screens of one size, keyed like the steps. */
  media: Record<string, Pair>;
  /** The words a step is about, one box per line, in pixels of its picture. */
  marks?: Partial<Record<string, readonly (readonly [left: number, top: number, width: number, height: number])[]>>;
  /** phone: whole handset. top: only its upper part, larger, for short pictures; the steps move closer together. */
  view?: "phone" | "top";
}

export function ScrollSwap({ text, labels, media, marks = {}, view = "phone" }: ScrollSwapProps) {
  const steps = Object.entries(text.steps);
  const list = useRef<HTMLOListElement>(null);
  const [now, setNow] = useState(0);
  const shot = (key: string, alt: string) => {
    const [src, dark] = media[key];
    const x = (n: number) => `${n / src.width * 100}%`, y = (n: number) => `${n / src.height * 100}%`;
    return (
      <div className={styles.picture}>
        <Shot src={src} dark={dark} alt={alt} />
        {marks[key]?.map(([left, top, width, height]) => <i key={top} className={styles.mark} style={{ left: x(left), top: y(top), width: x(width), height: y(height) }} />)}
      </div>
    );
  };
  useEffect(() => {
    // A thin line across the middle of the window decides which step is current.
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) setNow(Array.from(list.current!.children).indexOf(entry.target));
    }, { rootMargin: "-50% 0px -50% 0px" });
    for (const item of list.current!.children) observer.observe(item);
    return () => observer.disconnect();
  }, []);
  const tag = text.exampleLabel && <b className={styles.tag}>{text.exampleLabel}</b>;
  return (
    <Section tone="soft" className={cn(styles.swap, view === "top" && styles.top, tag && styles.withExample)}>
      <Heading size={view === "top" ? "hero" : "large"} title={text.title} />
      <div className={styles.pinned} aria-hidden>
        {tag && <div className={styles.told}>{tag}{steps.map(([key, step], i) => <p key={key} data-on={i === now}>{step.example}</p>)}</div>}
        <Frame kind="phone" ratio={view === "phone" ? "390/778" : `${media[steps[0][0]][0].width}/${media[steps[0][0]][0].height}`}>
          {steps.map(([key], i) => <div key={key} data-now={i === now}>{shot(key, "")}</div>)}
        </Frame>
      </div>
      <ol ref={list}>
        {steps.map(([key, step], i) => (
          <li key={key} data-now={i === now}>
            <h3>{step.title}</h3><p>{step.body}</p>
            <div className={styles.inline}>
              {tag && <div className={styles.told}>{tag}<p>{step.example}</p></div>}
              {shot(key, labels.steps[key].alt)}
            </div>
          </li>
        ))}
      </ol>
      <Note>{text.note}</Note>
    </Section>
  );
}
