import { useCallback, useEffect, useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { NaeilServiceShell, PageHeader, WorkspaceBar, naeilDocumentTitle, naeilIcons, type NaeilService } from "./naeil-shell";
import type { NaeilHeaderLocale } from "./naeil-header";
import { Button } from "./ui/button";
import type { NavigationLinkComponent } from "./ui/navigation";

const meta = {
  title: "Brand/NaeilServiceShell",
  component: NaeilServiceShell,
  args: { service: "estimate", locale: "en" },
  parameters: { layout: "fullscreen", docs: { description: { component: "The complete owned-service frame with its own dark-default provider. No Storybook theme provider surrounds these stories." } } },
} satisfies Meta<typeof NaeilServiceShell>;
export default meta;
type Story = StoryObj<typeof meta>;
const copy = {
  ko: { title: "견적 목록", description: "저장한 견적을 확인하고 새 견적을 작성하세요.", action: "새 견적", content: "아직 저장한 견적이 없습니다." },
  ja: { title: "見積一覧", description: "保存した見積を確認して、新しい見積を作成できます。", action: "新しい見積", content: "保存した見積はまだありません。" },
  en: { title: "Estimates", description: "Review your saved estimates and create a new estimate.", action: "New estimate", content: "You have no saved estimates yet." },
};
function Example({ service }: { service: NaeilService }) {
  const params = new URLSearchParams(window.location.search);
  const initial = params.get("shellLocale");
  const [locale, setLocale] = useState<NaeilHeaderLocale>(initial === "ko" || initial === "ja" ? initial : "en");
  const [notice, setNotice] = useState("");
  const [signedIn, setSignedIn] = useState(params.get("shellAuth") !== "out");
  const GuardedLink = useCallback<NavigationLinkComponent>(({onClick, ...props}) => <a {...props} onClick={event => {
    onClick?.(event);
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || props.target === "_blank") return;
    event.preventDefault(); setNotice(props.href);
  }} />, [setNotice]);
  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = naeilDocumentTitle(service, copy[locale].title);
    // Story-specific document identity, just as a consuming application's metadata owns it.
    const links = naeilIcons.links.map(attrs => {
      const link = document.createElement("link");
      Object.entries(attrs).forEach(([key, value]) => link.setAttribute(key, value));
      document.head.append(link); return link;
    });
    return () => links.forEach(link => link.remove());
  }, [locale, service]);
  const text = copy[locale];
  return <NaeilServiceShell service={service} locale={locale} mainLabel={text.title} Link={GuardedLink}
    account={signedIn
      ? { status: "signed-in", onLogout: () => { setSignedIn(false); setNotice("Signed out"); } }
      : { status: "signed-out", loginHref: "/login" }}
    footer={params.has("noFooter") ? false : {}}
    onNavigate={(event, item) => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || item.target === "_blank") return;
      event.preventDefault(); setNotice(item.href);
    }}
    header={{ onLocaleChange: setLocale, currentHref: params.has("loginPage") ? "/login?from=console#form" : "/estimates" }}>
    <PageHeader title={text.title} description={text.description} actions={<Button onClick={() => setNotice(text.action)}>{text.action}</Button>} />
    <section data-ui-layout="list" data-shell-content>{Array.from({ length: params.has("shellLong") ? 60 : 1 }, (_, i) => <p key={i}>{text.content}</p>)}<p role="status">{notice}</p></section>
  </NaeilServiceShell>;
}
export const Abstorm: Story = { render: () => <Example service="abstorm" /> };
export const Storm: Story = { render: () => <Example service="storm" /> };
export const Home: Story = { render: () => <Example service="home" /> };
export const Estimate: Story = { render: () => <Example service="estimate" /> };
export const Jev: Story = { render: () => <Example service="jev" /> };
export const Deck: Story = { render: () => <Example service="deck" /> };
// Deliberate failing runtime fixture; never used by consuming applications.
export const RuntimeViolation: Story = { render: () => <><Example service="estimate" /><style>{'body { font-size: 14px !important; }'}</style></> };

const deckCopy = {
  ko: { title: "분기 보고 덱", outline: "개요", slide: "슬라이드", chat: "대화", action: "내보내기", item: "장", message: "이 장의 요점을 세 줄로 줄여 주세요." },
  ja: { title: "四半期報告デッキ", outline: "構成", slide: "スライド", chat: "チャット", action: "書き出し", item: "枚目", message: "この枚の要点を三行にまとめてください。" },
  en: { title: "Quarterly report deck", outline: "Outline", slide: "Slide", chat: "Chat", action: "Export", item: "Slide", message: "Shorten this slide's key points to three lines." },
};
/** `island`: the server-rendered recipe adopts nodes into a display:contents element between main and the bar. */
function Contents({ island, children }: { island: boolean; children: ReactNode }) {
  return island ? <div style={{ display: "contents" }} data-island-target="">{children}</div> : <>{children}</>;
}
/** Deck session screen: left outline, center slide, right chat; each panel scrolls on its own. */
function DeckWorkspace() {
  const params = new URLSearchParams(window.location.search);
  const initial = params.get("shellLocale");
  const [locale, setLocale] = useState<NaeilHeaderLocale>(initial === "ja" || initial === "en" ? initial : "ko");
  const text = deckCopy[locale];
  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = naeilDocumentTitle("deck", text.title);
    const links = naeilIcons.links.map(attrs => {
      const link = document.createElement("link");
      Object.entries(attrs).forEach(([key, value]) => link.setAttribute(key, value));
      document.head.append(link); return link;
    });
    return () => links.forEach(link => link.remove());
  }, [locale, text.title]);
  // Deliberate failing runtime fixture: panels that do not scroll make the page scroll.
  const panel = params.has("workspaceOverflow") ? "rounded-xl border p-4" : "min-h-0 rounded-xl border p-4 md:overflow-auto";
  return <NaeilServiceShell service="deck" locale={locale} layout="workspace" mainLabel={text.title}
    account={{ status: "signed-in", displayName: "Jay", onLogout: () => {} }}
    header={{ onLocaleChange: setLocale, currentHref: "/decks/q3", appNavigation: [{ id: "decks", href: "/decks", label: locale === "ko" ? "덱" : locale === "ja" ? "デッキ" : "Decks" }] }}>
    <Contents island={params.has("island")}>
    <WorkspaceBar title={text.title} actions={<Button variant="secondary" size="sm">{text.action}</Button>} />
    <div className="ui-workspace-body grid gap-4 py-4 md:grid-cols-[240px_minmax(0,1fr)_320px] md:grid-rows-[minmax(0,1fr)]" data-deck-panels="">
      <section aria-label={text.outline} className={panel} data-deck-panel="outline" tabIndex={0}>
        <ol className="space-y-2">{Array.from({ length: 40 }, (_, i) => <li key={i}>{locale === "en" ? `${text.item} ${i + 1}` : `${i + 1}${text.item}`}</li>)}</ol>
      </section>
      <section aria-label={text.slide} className={panel} data-deck-panel="slide" tabIndex={0}>
        <div className="bg-muted aspect-video w-full rounded-lg" />
        {Array.from({ length: 30 }, (_, i) => <p key={i} className="mt-3">{text.message}</p>)}
      </section>
      <section aria-label={text.chat} className={panel} data-deck-panel="chat" tabIndex={0}>
        {Array.from({ length: 50 }, (_, i) => <p key={i} className="mb-3">{text.message}</p>)}
      </section>
    </div>
    </Contents>
  </NaeilServiceShell>;
}
export const DeckWorkspaceLayout: Story = { name: "Deck workspace", render: () => <DeckWorkspace /> };
