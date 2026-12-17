"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { NaeilHeader, type NaeilServiceHeaderProps } from "./naeil-header-core";
import { NaeilHeaderAccountControl, type NaeilHeaderAccount } from "./naeil-header-account-core";
import { NaeilFooter, type NaeilServiceFooterProps } from "./naeil-footer-core";
import { NaeilThemeProvider } from "./naeil-theme-provider";
import { useNaeilMessages } from "./naeil-messages-context";
import { isNaeilService, type NaeilService } from "./naeil-services";
export { NaeilThemeProvider } from "./naeil-theme-provider";
export { measureNaeilPage, type NaeilPageMeasurements } from "./naeil-page-measure";
export { PageHeader, WorkspaceBar } from "./typography";
export type { NaeilHeaderAccount } from "./naeil-header-account-core";

/** The only header inputs a service supplies: its menu, routing state, locale/mobile callbacks. */
const headerKeys = ["resolveHref", "brandHref", "appNavigation", "onLocaleChange", "labels", "currentHref", "mobileOpen", "onMobileOpenChange"] as const;
export type NaeilShellHeaderProps = Pick<NaeilServiceHeaderProps, typeof headerKeys[number]>;
export type NaeilShellFooterProps = Pick<NaeilServiceFooterProps, "meta" | "resolveHref"> & { [Key in Exclude<keyof NaeilServiceFooterProps, "meta" | "resolveHref">]?: never };
export type NaeilShellLayout = "page" | "workspace";
export type NaeilShellInputs = Pick<NaeilServiceHeaderProps, "locale" | "Link" | "onNavigate"> & {
  /** `main` is naeil.dev's catalog: Projects/Blog, without a service suffix. */
  service: NaeilService | "main";
  children?: ReactNode;
  header?: NaeilShellHeaderProps;
  mainLabel?: string;
  /** Consumer-owned session state; the shell supplies canonical login/account presentation. */
  account?: NaeilHeaderAccount;
} & ({
  /** Default page rhythm: PageHeader, 48px top, 96px bottom, footer. */
  layout?: "page";
  footer?: NaeilShellFooterProps | false;
} | {
  /** Tool screen: main fills the viewport below the header, WorkspaceBar h1, no footer. */
  layout: "workspace";
  footer?: false;
});
type Forbidden = keyof HTMLAttributes<HTMLElement> | "containerClassName" | "defaultTheme" | "forcedTheme" | "storageKey" | "enableSystem" | "attribute" | "disableTransitionOnChange";
/** Mapped never catches known presentation overrides even when spread from variables. */
export type NaeilServiceShellProps = NaeilShellInputs & {
  [Key in Exclude<Forbidden, keyof NaeilShellInputs>]?: never;
} & { [Key in `data-${string}`]?: never };
type Exact<Value, Shape> = Value & { [Key in Exclude<keyof NonNullable<Value>, keyof Shape>]: never };
/** Also closes unknown keys in root/header/footer spreads, without a string index signature. */
export type NaeilServiceShellInput<Props extends NaeilShellInputs, Header extends object = NaeilShellHeaderProps> = Exact<Props, NaeilServiceShellProps> & NaeilServiceShellProps & {
  // JSX permits hyphenated attributes unless their supplied key is explicitly closed.
  [Key in Extract<keyof Props, `data-${string}`>]: Props[Key] extends undefined ? undefined : never;
} & {
  header?: Exact<Header, NaeilShellHeaderProps>;
  // Close unknown keys of a footer object only; a literal `footer={false}` has no keys to close.
  footer?: Exclude<Props["footer"], object> | (Extract<Props["footer"], object> & { [Key in Exclude<keyof Extract<Props["footer"], object>, keyof NaeilShellFooterProps>]: never });
};

const allowed = new Set(["service", "locale", "Link", "onNavigate", "children", "header", "footer", "mainLabel", "account", "layout"]);
const footerAllowed = new Set(["meta", "resolveHref"]);
const headerAllowed = new Set<string>(headerKeys);
const warned = new Set<string>();
function warn(name: string, message = `NaeilServiceShell: ignores ${name}; use the shared service composition.`) {
  let development = false;
  try { development = process.env.NODE_ENV === "development"; } catch { /* React-only hosts need no process global. */ }
  if (!development || warned.has(name)) return;
  warned.add(name);
  console.warn(message);
}
function filter(value: object, accepts: (name: string) => boolean, prefix = "") {
  const result: Record<string, unknown> = {};
  for (const [name, item] of Object.entries(value)) {
    if (accepts(name)) result[name] = item;
    else warn(`${prefix}${name}`);
  }
  return result;
}

export function NaeilServiceShell<const Props extends NaeilShellInputs, const Header extends object = NaeilShellHeaderProps>(input: NaeilServiceShellInput<Props, Header>) {
  if (input.service !== "main" && !isNaeilService(input.service)) throw new Error(`Unknown naeil service: ${String(input.service)}`);
  const props = filter(input, name => allowed.has(name)) as NaeilShellInputs;
  const { service, locale, Link, onNavigate, children, mainLabel, account } = props;
  const copy = useNaeilMessages(locale);
  // Only the shell supplies the internal Header slot; it is not a shell input.
  const header = filter(props.header ?? {}, name => headerAllowed.has(name), "header.") as NaeilShellHeaderProps & Pick<NaeilServiceHeaderProps, "authSlot">;
  if (account !== undefined) {
    let loginPage = false;
    // Only a same-app relative login route can be "this page"; an absolute central login URL never hides the control.
    const relativeLogin = account.status === "signed-out" && !/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(account.loginHref);
    if (account.status === "signed-out" && relativeLogin && header.currentHref !== undefined) {
      try { loginPage = new URL(account.loginHref, "https://naeil.invalid").pathname === new URL(header.currentHref, "https://naeil.invalid").pathname; }
      catch { /* An invalid or unresolved route must not hide the login control. */ }
    }
    header.authSlot = loginPage ? undefined : <NaeilHeaderAccountControl locale={locale} account={account} Link={Link} />;
  }
  let workspace = false;
  if (props.layout === "workspace") workspace = true;
  else if (props.layout !== undefined && props.layout !== "page") warn("layout", `NaeilServiceShell: ignores layout=${JSON.stringify(props.layout)}; use "page" or "workspace".`);
  // Workspace screens never render a footer; a supplied footer object is dropped.
  if (workspace && props.footer !== undefined && props.footer !== false) warn("footer", 'NaeilServiceShell: layout="workspace" renders no footer; footer is ignored.');
  const footer = workspace || props.footer === false ? false : filter(props.footer ?? {}, name => footerAllowed.has(name), "footer.") as NaeilShellFooterProps;
  return <NaeilThemeProvider>
    <div className="ui-service-shell" data-naeil-shell="" data-naeil-shell-layout={workspace ? "workspace" : undefined}>
    <a className="ui-skip-link" href="#main">{copy.shell.skipToContent}</a>
    {service === "main"
      ? <NaeilHeader {...header} locale={locale} Link={Link} onNavigate={onNavigate} />
      : <NaeilHeader {...header} service={service} locale={locale} Link={Link} onNavigate={onNavigate} />}
    <main id="main" tabIndex={-1} className="ui-app-frame ui-app-main" aria-label={mainLabel}>{children}</main>
    {footer !== false && (service === "main"
      ? <NaeilFooter {...footer} locale={locale} Link={Link} onNavigate={onNavigate} />
      : <NaeilFooter {...footer} service={service} locale={locale} Link={Link} onNavigate={onNavigate} />)}
    </div>
  </NaeilThemeProvider>;
}
