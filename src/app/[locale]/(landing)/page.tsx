import { setRequestLocale } from "next-intl/server";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/site-link";
import { Badge } from "@/components/ui/badge";
import { HeroSection } from "@/components/hero-section";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { SectionTitle } from "@/components/typography";
import { showcaseLinks } from "../(content)/projects/showcases";
import styles from "@/app/home-blog.module.css";

export default async function HubPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <HubContent />;
}

function HubContent() {
  const t = useTranslations("site");
  const projectCopy = useTranslations("site.showcase.projects");
  const projects = [
    ...showcaseLinks(projectCopy).map(project => ({
      ...project,
      tags: [projectCopy(`${project.key}.status`), projectCopy(`${project.key}.access`)],
    })),
    {
      key: "naeilUi",
      name: t("projects.naeilUi.name"),
      description: t("projects.naeilUi.description"),
      href: "/design",
      iconSrc: "/images/whale.png",
      accent: "var(--project-naeilUi)",
      tags: ["React", "Tailwind", "OKLCH"],
    },
  ];

  return (
    <>
      <h1 className="sr-only">naeil</h1>
      {/* Hero */}
      <div className={styles.landingHero}><HeroSection /></div>

      <section id="projects" className={styles.projects} aria-labelledby="projects-title">
        <SectionTitle id="projects-title" className="mb-2">
          {t("projects.title")}
        </SectionTitle>
        <p className={styles.sectionDescription}>
          {t("projects.subtitle")}
        </p>

        <div className={styles.projectGrid}>
          {projects.map((project) => (
            <Link
              key={project.key}
              href={project.href}
              className={`${styles.projectLink} ${styles.featuredProject}`}
            >
              {/* Icon */}
              <div
                className={styles.projectIcon}
                style={{
                  background: `color-mix(in oklch, ${project.accent} 8%, transparent)`,
                  border: `1px solid color-mix(in oklch, ${project.accent} 20%, transparent)`,
                }}
              >
                <Image
                  src={project.iconSrc}
                  alt=""
                  width={52}
                  height={52}
                  className="object-contain"
                />
              </div>

              {/* Text */}
              <div className={styles.projectCopy}>
                <div className={styles.projectHeading}>
                  <h3>{project.name}</h3>
                </div>
                <p className={styles.projectDescription}>{project.description}</p>
                <div className={styles.badges}>
                  {project.tags.map((tag) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Arrow */}
              <ArrowUpRight className={styles.projectArrow} size={16} aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>

    </>
  );
}
