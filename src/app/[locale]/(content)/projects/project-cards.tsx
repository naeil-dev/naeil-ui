/* eslint-disable @next/next/no-img-element -- pre-sized static showcase poster; no image-optimizer usage. */
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/site-link";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Play } from "lucide-react";
import { withPhrases } from "./co-storm-lab";
import { showcaseCatalog, stamp, type ShowcaseCopy } from "./showcases";
import styles from "./[slug]/showcase.module.css";

export function ProjectTags({ copy }: { copy: ShowcaseCopy }) {
  return <div className={styles.chips}>
    <Badge variant="info">{copy.status}</Badge>
    <Badge variant="outline">{copy.access}</Badge>
  </div>;
}

export function ProjectCards({ heading: Heading = "h2" }: { heading?: "h2" | "h3" }) {
  const projects = useTranslations("site.showcase.projects");
  const locale = useLocale();
  return (
    <div className="grid gap-4">
      {showcaseCatalog(projects).map(({ slug, href, media, films, iconSrc, copy }) => (
        <Link key={slug} href={href} className={`${styles.listing} ${styles.collection} ui-focus`}>
          <Card>
            <div className={styles.card}>
              <div className={styles.thumb}>
                <img src={films ? `${media}/${locale}.jpg` : iconSrc ?? "/images/fish.png"} alt="" width={1920} height={1080} />
                {films && <span><Play size={14} fill="currentColor" aria-hidden />{stamp(Math.round(films[0].length))}</span>}
              </div>
              <div className={styles.info}>
                <Heading className={styles.cardName}>{copy.name}</Heading>
                <p className={styles.promise}>{withPhrases(copy.promise)}</p>
                <p>{withPhrases(copy.subline)}</p>
                <ProjectTags copy={copy} />
              </div>
              <ArrowRight aria-hidden />
            </div>
          </Card>
        </Link>
      ))}
    </div>
  );
}
