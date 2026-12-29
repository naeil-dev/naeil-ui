"use client";

import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { NaeilServiceShell } from "@/naeil-locale/chrome";
import { localePath, resolveLocaleUrl, type NaeilLocale } from "@/naeil-locale";
import { useLocaleController } from "@/naeil-locale/client";
import { showcaseLinks } from "@/app/[locale]/(content)/projects/showcases";
import { NaeilMessagesProvider, SiteShowcases, useNaeilMessages } from "./naeil-messages-context";
import { useHeaderAccount } from "./auth-slot";

interface NavWrapperProps {
  children: React.ReactNode;
  checkSession?: boolean;
  user: { id?: string; name?: string; email?: string } | null;
  sessionPresent?: boolean;
  translatedBlogLocales?: Record<string, NaeilLocale[]>;
}

export function NavWrapper({ user, checkSession, sessionPresent = false, translatedBlogLocales = {}, children }: NavWrapperProps) {
  const pathname = usePathname();
  const locale = useLocale() as NaeilLocale;
  const controller = useLocaleController();
  const t = useTranslations("naeil.locale");
  const account = useHeaderAccount(user, sessionPresent, checkSession);
  const projectCopy = useTranslations("site.showcase.projects");
  const projectLinks = showcaseLinks(projectCopy);
  const common = useNaeilMessages(locale);
  const { header } = common;
  const design = projectLinks.find(link => link.href === "/design")!;
  const projects = { ...header.projects, naeilUi: { name: design.name, description: design.description } };
  return <NaeilMessagesProvider locale={locale} messages={{ ...common, header: { ...header, projects } }}>
    <SiteShowcases.Provider value={projectLinks.filter(link => link !== design)}>
      <NaeilServiceShell
        service="main" locale={locale} Link={NextLink} account={account}
        footer={{ resolveHref: path => localePath("main", path, locale) }}
        header={{
          currentHref: pathname,
          resolveHref: path => localePath("main", path, locale),
          onLocaleChange: nextLocale => {
            const route = resolveLocaleUrl("main", pathname);
            const slug = route.kind === "ui" && route.logicalPath.match(/^\/blog\/([^/]+)$/)?.[1];
            const fallback = slug && !translatedBlogLocales[slug]?.includes(nextLocale)
              ? localePath("main", `/blog?original=${encodeURIComponent(slug)}&originalLocale=${locale}`, nextLocale)
              : undefined;
            controller.changeLocale(nextLocale, fallback ? { href: fallback } : undefined);
          },
        }}
      >
        {children}
      </NaeilServiceShell>
      {controller.pending && <span className="sr-only" role="status">{t("pending")}</span>}
      {controller.error && <div className="fixed left-4 right-4 top-20 z-50 rounded-md border bg-background p-4" role="alert">
        <p>{t("failed")}</p>
        <button type="button" className="ui-focus min-h-11 underline" onClick={() => controller.retry()}>{t("retry")}</button>
      </div>}
    </SiteShowcases.Provider>
  </NaeilMessagesProvider>;
}
