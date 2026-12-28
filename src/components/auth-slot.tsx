"use client";

import { useCallback, useEffect } from "react";
import { useSiteState, useSiteSession, useSiteStore } from "./site-session-state";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import Link from "next/link";
import { assertLocale, localePath, resolveLocaleUrl } from "@/naeil-locale";
import { AUTH_FETCH_TIMEOUT_MS } from "@/lib/supabase/fetch";
import { useReturnLocation } from "./use-return-location";
import { NaeilHeaderAccountControl, type NaeilHeaderAccount, type NaeilHeaderLocale } from "@/naeil-locale/chrome";
import { clearLocalSession, logout } from "@/app/[locale]/login/actions";

interface AuthUser {
  id?: string;
  name?: string;
  email?: string;
}

function withSessionLock(run: () => Promise<void>, options: LockOptions = {}) {
  return navigator.locks ? navigator.locks.request("naeil-session-check", options, run) : run();
}

/** Call above the header: Navigation renders its auth slot in two locations. */
export function useHeaderAccount(initialUser: AuthUser | null, sessionPresent = false, checkSession = false): NaeilHeaderAccount {
  const locale = useLocale() as NaeilHeaderLocale;
  const returnLocation = useReturnLocation();
  const t = useTranslations("site.auth");
  const store = useSiteStore();
  // Root state survives locale remounts and soft navigation for this document.
  const [checked, , check] = useSiteState<"pending" | AuthUser | null | undefined>("public-account", undefined);
  useEffect(() => {
    if (!checkSession || check.get() !== undefined) return;
    check.set("pending");
    // Start the deadline inside the lock. The route can refresh and then
    // look up the user, each with its own transport timeout.
    const controller = new AbortController();
    const pending = withSessionLock(async () => {
      if (!check.active) return;
      const timer = setTimeout(() => controller.abort(), 2 * AUTH_FETCH_TIMEOUT_MS + 5000);
      try {
        const response = await fetch("/api/session", {
          mode: "same-origin", cache: "no-store", headers: { "x-site-session": "check" },
          signal: controller.signal,
        });
        if (!response.ok) return;
        const result = await response.json();
        if (!check.active || controller.signal.aborted) return;
        check.set(result.user);
        const route = resolveLocaleUrl("main", window.location.pathname);
        if (result.mustChange && route.kind === "ui" && !route.route.protected) {
          window.location.replace(localePath("main", "/login/change-password", route.locale));
        }
      } finally {
        clearTimeout(timer);
      }
    });
    // Stealing the lock rejects its promise but leaves fetch running unless aborted.
    void pending.catch(() => controller.abort());
  }, [checkSession, check]);
  const user = checkSession && checked !== undefined && checked !== "pending" ? checked : initialUser;
  useSiteSession(user?.id ?? (user || sessionPresent ? undefined : null));
  const [state, setState, request] = useSiteState<{ busy: boolean; error: "remote" | "local" | null }>("account-request", { busy: false, error: null });
  const signOut = useCallback(async (local: boolean) => {
    if (!request.active || request.get().busy) return;
    setState({ busy: true, error: null });
    try {
      await withSessionLock(() => local ? clearLocalSession() : logout(), { steal: true });
      if (!request.active) return;
      const target = localePath("main", "/", assertLocale(document.documentElement.lang));
      store.resetSession();
      // Explicit logout discards credentials and pending work before navigation.
      window.location.assign(target);
    } catch {
      if (request.active) setState({ busy: false, error: local ? "local" : "remote" });
    }
  }, [request, setState, store]);
  const leaveLocally = useCallback(() => { void signOut(true); }, [signOut]);
  useEffect(() => {
    if (!state.error) return;
    const id = "site-account-error";
    if (state.error === "local") toast.error(t("localLogoutFailed"), { id });
    else toast.error(t("logoutFailed"), {
      id,
      description: t("localLogoutDescription"),
      action: { label: t("localLogout"), onClick: leaveLocally },
      style: { display: "grid", gridTemplateColumns: "auto minmax(0, 1fr)" },
      actionButtonStyle: { gridColumn: 2, marginLeft: 0, minHeight: 44, height: "auto", width: "100%", justifyContent: "center", whiteSpace: "normal" },
      duration: 15000,
    });
    return () => { toast.dismiss(id); };
  }, [state.error, t, leaveLocally]);
  return user || sessionPresent ? {
    status: "signed-in", displayName: user?.name || user?.email?.split("@")[0], email: user?.email,
    busy: state.busy, onLogout: () => { void signOut(false); },
  } : { status: "signed-out", loginHref: localePath("main", `/login?next=${encodeURIComponent(returnLocation)}`, locale) };
}

/** Compatibility wrapper for a standalone header outside the site shell. */
export function useAuthSlot(user: AuthUser | null, sessionPresent = false) {
  const locale = useLocale() as NaeilHeaderLocale;
  const account = useHeaderAccount(user, sessionPresent);
  return <NaeilHeaderAccountControl locale={locale} Link={Link} account={account} />;
}

/** Compatibility for a standalone account control outside the shared header. */
export function AuthSlot({ user }: { user: AuthUser | null }) {
  return useAuthSlot(user);
}
