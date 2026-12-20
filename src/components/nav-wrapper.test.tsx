import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { showcases, type ShowcaseCopy } from "@/app/[locale]/(content)/projects/showcases";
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

it.each(["ko", "ja", "en"] as const)("lists every showcase before naeil-ui in the %s site header", async locale => {
  const { site } = await import(`../../messages/${locale}.json`);
  const messages = { ...await loadSharedMessages(locale), site };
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
  expect(projects && "items" in projects && projects.items).toMatchObject([
    ...Object.keys(showcases).map(slug => {
      const copy: ShowcaseCopy = site.showcase.projects[slug];
      return { label: copy.name, description: expect.stringMatching(/\S/), href: `${prefix}/projects/${slug}` };
    }),
    { label: "naeil-ui", href: `${prefix}/design` },
  ]);
});
