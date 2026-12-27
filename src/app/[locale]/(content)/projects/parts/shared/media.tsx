/* eslint-disable @next/next/no-img-element -- pre-sized static media; no image-optimizer usage. */
import type { ReactNode } from "react";
import type { StaticImageData } from "next/image";
import { cn } from "@/lib/utils";
import styles from "./shared.module.css";

interface ShotProps {
  src: StaticImageData;
  /** Shown instead of `src` in the dark theme and inside a night section. */
  dark?: StaticImageData;
  alt: string;
  className?: string;
}

/** One picture, or a light/dark pair. Hidden pictures are never downloaded. */
export function Shot({ src, dark, alt, className }: ShotProps) {
  const image = (picture: StaticImageData, theme?: string) => (
    <img src={picture.src} width={picture.width} height={picture.height} alt={alt} loading="lazy" decoding="async" className={cn(styles.shot, theme, className)} />
  );
  return dark ? <>{image(src, styles.onLight)}{image(dark, styles.onDark)}</> : image(src);
}

/** The light and the dark version of one picture. */
export type Pair = readonly [light: StaticImageData, dark: StaticImageData];

/** The `<name>-<light|dark>` pictures of a project, by name. `load` imports one file. */
export async function pairs<Name extends string>(names: readonly Name[], load: (file: string) => Promise<{ default: StaticImageData }>) {
  return Object.fromEntries(await Promise.all(names.map(async name =>
    [name, await Promise.all(["light", "dark"].map(async theme => (await load(`${name}-${theme}`)).default))]))) as unknown as Record<Name, Pair>;
}

/** One app screen: the desktop capture on wide sections, the phone capture on narrow ones. */
export function Screen({ wide, phone, alt }: { wide: Pair; phone: Pair; alt: string }) {
  return (
    <>
      <div className={styles.onWide}><Shot src={wide[0]} dark={wide[1]} alt={alt} /></div>
      <div className={styles.onPhone}><Shot src={phone[0]} dark={phone[1]} alt={alt} /></div>
    </>
  );
}

interface FrameProps {
  /** plain: rounded edge. window: app window with a title bar. phone: handset. */
  kind?: "plain" | "window" | "phone";
  /** CSS aspect-ratio such as "16/9". Content is cropped to it. */
  ratio?: string;
  title?: string;
  className?: string;
  children: ReactNode;
}

export function Frame({ kind = "plain", ratio, title, className, children }: FrameProps) {
  return (
    <div className={cn(styles.frame, className)} data-kind={kind}>
      {kind === "window" && <div className={styles.bar}><i /><i /><i />{title && <span>{title}</span>}</div>}
      <div className={styles.screen} style={ratio ? { aspectRatio: ratio } : undefined}>{children}</div>
    </div>
  );
}
