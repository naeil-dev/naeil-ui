import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import styles from "./shared.module.css";

/** Keeps names such as jev test or C-UB on one line. Heading does this for its strings. */
export function keep(text: string) {
  return text.split(/(jev test|[A-Za-z]+(?:-[A-Za-z]+)+)/).map((part, i) => i % 2 ? <span key={i} className={styles.keep}>{part}</span> : part);
}

/** For large text: breaks after a comma before it breaks inside a phrase. "\n" forces a break. */
export function phrases(text: string) {
  return text.split(/(?<=, )/).map((part, i) => <span key={i} className={styles.phrase}>{keep(part.trimEnd())}{part.endsWith(" ") && " "}</span>);
}

interface SectionProps {
  /** plain: page background. soft: quiet grey band. night: always dark, for film-like scenes. */
  tone?: "plain" | "soft" | "night";
  /** wide 1280px, text 880px, full: no inner frame (you place everything). */
  width?: "wide" | "text" | "full";
  /** Drop the vertical padding when the visual should touch the edge. */
  flush?: "top" | "bottom" | "both";
  className?: string;
  children: ReactNode;
}

/** Full-width page section and size container. Style its children with cqi and @container, never vw or @media width. */
export function Section({ tone = "plain", width = "wide", flush, className, children }: SectionProps) {
  return (
    <section className={cn(styles.section, tone === "night" && "dark")} data-tone={tone} data-flush={flush}>
      <div className={cn(styles.inner, className)} data-width={width}>{children}</div>
    </section>
  );
}

interface HeadingProps {
  title: ReactNode;
  body?: ReactNode;
  /** hero for a first screen, large for a turning point, normal elsewhere. */
  size?: "hero" | "large" | "normal";
  align?: "start" | "center";
  /** Project pages supply their own h1 above the film. */
  as?: "h1" | "h2" | "h3";
  className?: string;
  children?: ReactNode;
}

export function Heading({ title, body, size = "normal", align = "start", as: Tag = "h2", className, children }: HeadingProps) {
  return (
    <div className={cn(styles.heading, className)} data-size={size} data-align={align}>
      <Tag>{typeof title === "string" ? phrases(title) : title}</Tag>
      {body && <p>{typeof body === "string" ? keep(body) : body}</p>}
      {children && <div className={styles.actions}>{children}</div>}
    </div>
  );
}

/** Small honest label for made-up people, sample data or a missing capture. `example` in another language is its word. */
export function Note({ example = false, children }: { example?: boolean | string; children?: ReactNode }) {
  return <p className={styles.note}>{example && <b>{example === true ? "예시" : example}</b>}{children}</p>;
}

export function Closing({ children, href, label }: { children?: ReactNode; href: string; label: string }) {
  return (
    <div className={styles.close}>
      {children}
      <Link href={href} className="ui-focus">{label}<ArrowRight aria-hidden /></Link>
    </div>
  );
}
