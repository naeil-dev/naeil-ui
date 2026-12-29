import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { projectKeys, type ShowcaseCopy } from "@/app/[locale]/(content)/projects/showcases";
import { NaeilLocaleController, NaeilLocaleProvider } from "@/naeil-locale/client";
import { loadSharedMessages } from "@/naeil-locale/messages";
import { NavWrapper } from "./nav-wrapper";
import type { NavigationProps } from "./ui/navigation";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({}) }));
vi.mock("./auth-slot", () => ({ useHeaderAccount: () => undefined }));
const capture = vi.hoisted(() => vi.fn<(props: NavigationProps) => void>());
vi.mock("./ui/navigation", () => ({
  Navigation: (props: NavigationProps) => { capture(props); return null; },
}));

it.each(["ko", "ja", "en"] as const)("lists the full catalog once in the %s site header", async locale => {
  const { site } = await import(`../../messages/${locale}.json`);
  const messages = { ...await loadSharedMessages(locale), site };
  const originalEntry = { ...messages.naeil.header.projects.naeilUi };
  const prefix = locale === "en" ? "" : `/${locale}`;
  capture.mockClear();
  renderToStaticMarkup(
    <NaeilLocaleController service="main">
      <NaeilLocaleProvider locale={locale} messages={messages}>
        <NavWrapper user={null}>{null}</NavWrapper>
      </NaeilLocaleProvider>
    </NaeilLocaleController>,
  );
  const projects = capture.mock.lastCall?.[0].items.find(item => item.id === "projects");
  expect(projects && "items" in projects && projects.items).toMatchObject(
    projectKeys.map(key => {
      const copy: ShowcaseCopy = site.showcase.projects[key];
      const description = copy.menu ?? copy.promise;
      expect(description).toMatch(/\S/);
      const path = key === "naeil-ui" ? "/design" : `/projects/${key}`;
      return { label: copy.name, description, href: prefix + path };
    }),
  );
  expect(messages.naeil.header.projects.naeilUi).toEqual(originalEntry);
});
