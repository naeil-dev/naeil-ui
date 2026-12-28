import { useTranslations } from "next-intl";
import { PageHeader } from "@/components/typography";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/config";
import { siteMetadata } from "@/lib/site-metadata";
import { ProjectCards } from "./project-cards";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "site.common" });
  return siteMetadata({
    locale: locale as Locale,
    path: "/projects",
    title: t("projects"),
    description: t("description"),
  });
}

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

  return (
    <section data-ui-layout="workflow">
      <PageHeader title={t("projects.title")} description={t("projects.subtitle")} />
      <ProjectCards />
    </section>
  );
}
