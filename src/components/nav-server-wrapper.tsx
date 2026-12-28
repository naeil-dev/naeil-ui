import { cookies, headers } from "next/headers";
import { pathRequestHeader } from "@/naeil-locale/server";
import { cookieAccount, createClient, displayAccount, hasLocalSession } from "@/lib/supabase/server";
import { isTerminalSessionError } from "@/lib/auth/site-session";
import { getAllPosts } from "@/lib/blog";
import { locales, type Locale } from "@/i18n/config";
import { NavWrapper } from "./nav-wrapper";

async function headerSession() {
  const path = (await headers()).get(pathRequestHeader);
  if (path !== "/login" && path !== "/login/change-password") {
    const user = cookieAccount((await cookies()).getAll());
    return { user, checkSession: !!user };
  }

  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  return {
    user: user && !error ? { id: user.id, ...displayAccount(user) } : null,
    sessionPresent: !!error && !isTerminalSessionError(error) && await hasLocalSession(),
  };
}

export async function NavServerWrapper({ children }: { children: React.ReactNode }) {
  const session = await headerSession();
  const translatedBlogLocales: Record<string, Locale[]> = {};
  for (const locale of locales) for (const post of getAllPosts(locale))
    (translatedBlogLocales[post.slug] ??= []).push(locale);
  return <NavWrapper {...session} translatedBlogLocales={translatedBlogLocales}>{children}</NavWrapper>;
}
