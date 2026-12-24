import type { CSSProperties } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";
import { Screen, type Pair } from "../../shared/media";
import { Heading, keep, Note, Section } from "../../shared/section";
import styles from "./product-family.module.css";

interface ProductFamilyProps {
  text: { title: string; body: string; link: string; caption: string };
  labels: { alt: string };
  /** Where `text.link` goes. */
  href: string;
  /** Five service names, back to front. The last one shows its screen. */
  apps: string[];
  media: { wide: Pair; phone: Pair };
}

export function ProductFamily({ text, labels, href, apps, media }: ProductFamilyProps) {
  return (
    <Section tone="soft" className={styles.family}>
      <Heading size="large" title={text.title} body={text.body}>
        <Button asChild size="lg" variant="outline"><Link href={href}>{text.link}</Link></Button>
      </Heading>
      <figure>
        <ul>
          {apps.map((app, i) => (
            <li key={app} style={{ "--i": i } as CSSProperties}>
              <p><Logo variant="horizontal" size={30} label=".naeil" /><b>{app}</b></p>
              {i === apps.length - 1 && <Screen {...media} alt={labels.alt} />}
            </li>
          ))}
        </ul>
      </figure>
      <Note>{keep(text.caption)}</Note>
    </Section>
  );
}
