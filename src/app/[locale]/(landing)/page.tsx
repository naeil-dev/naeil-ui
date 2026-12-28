import { setRequestLocale } from "next-intl/server";
import { ProjectCards } from "../(content)/projects/project-cards";
import { useTranslations } from "next-intl";
import { HeroSection } from "@/components/hero-section";
import { SectionTitle } from "@/components/typography";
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

        <ProjectCards heading="h3" />
      </section>
    </>
  );
}
