/* eslint-disable @next/next/no-img-element -- pre-sized static showcase poster; no image-optimizer usage. */
import { setRequestLocale } from "next-intl/server";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/site-link";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/typography";
import { ArrowRight, Play } from "lucide-react";
import { withPhrases } from "./co-storm-lab";
import { showcaseCatalog, stamp, type ShowcaseCopy } from "./showcases";
import styles from "./[slug]/showcase.module.css";

export default async function ProjectsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <ProjectsContent />;
}

function ProjectsContent() {
  const t = useTranslations("site");
  const projectCopy = useTranslations("site.showcase.projects");
  const locale = useLocale();

  const PROJECTS = [
    {
      name: t("projects.naeilUi.name"),
      description: t("projects.naeilUi.description"),
      href: "/design" as const,
      tags: ["React", "Tailwind", "Design Tokens"],
      status: t("projects.status.active"),
      coming: false,
    },
  ];

  return (
    <section data-ui-layout="workflow">
      <PageHeader title={t("projects.title")} description={t("projects.subtitle")} />

      <div className="grid gap-4">
        {showcaseCatalog(projectCopy).map(({ slug, media, films, copy }) => (
          <ShowcaseCard key={slug} slug={slug} poster={`${media}/${locale}.jpg`} length={films && Math.round(films[0].length)} copy={copy} />
        ))}
        {PROJECTS.map((project) => (
          <Link key={project.name} href={project.href}>
            <Card className="transition-colors hover:border-foreground/20">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{project.name}</CardTitle>
                  <Badge variant={project.coming ? "outline" : "secondary"}>
                    {project.status}
                  </Badge>
                </div>
                <CardDescription>{project.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1.5">
                  {project.tags.map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  );
}

function ShowcaseCard({ slug, poster, length, copy }: { slug: string; poster: string; length?: number; copy: ShowcaseCopy }) {
  return (
    <Link href={`/projects/${slug}`} className={`${styles.listing} ${styles.collection} ui-focus`}>
      <Card>
        <div className={styles.card}>
          {length !== undefined && (
            <div className={styles.thumb}>
              <img src={poster} alt="" width={1920} height={1080} />
              <span><Play size={14} fill="currentColor" aria-hidden />{stamp(length)}</span>
            </div>
          )}
          <div className={styles.info}>
            <h2 className={styles.cardName}>{copy.name}</h2>
            <p className={styles.promise}>{withPhrases(copy.promise)}</p>
            <p>{withPhrases(copy.subline)}</p>
            <div className={styles.chips}><Badge variant="info">{copy.status}</Badge><Badge variant="outline">{copy.access}</Badge></div>
          </div>
          <ArrowRight aria-hidden />
        </div>
      </Card>
    </Link>
  );
}
