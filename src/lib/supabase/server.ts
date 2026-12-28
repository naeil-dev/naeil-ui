import { authFetch } from "./fetch";
import { createServerClient } from "@supabase/ssr";
import { cookies, headers } from "next/headers";
import { hasSiteSession, siteCookieOptions } from "../auth/site-session";

export function displayAccount(user: { user_metadata?: Record<string, unknown>; email?: unknown }) {
  const display = (value: unknown, limit: number) => typeof value === "string"
    ? value.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, limit) || undefined
    : undefined;
  return {
    name: display(user.user_metadata?.full_name, 160) || display(user.user_metadata?.name, 160),
    email: display(user.email, 254),
  };
}

/** Unverified header text only. Never return an identity, credentials or policy flags. */
export function cookieAccount(cookies: { name: string; value: string }[]) {
  try {
    const ref = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).hostname.split(".")[0];
    const key = `sb-${ref}-auth-token`;
    const parts = cookies.filter(c => c.name === key || c.name.startsWith(key + "."));
    if (!parts.length || parts.length > 4 || parts.some(c => !c.value || c.value.length > 4096)) return null;
    const chunks = new Map(parts.map(c => [c.name, c.value]));
    let value = chunks.get(key);
    if (value && parts.length !== 1) return null;
    if (!value) {
      value = "";
      for (let i = 0; i < parts.length; i++) {
        const chunk = chunks.get(`${key}.${i}`);
        if (!chunk) return null;
        value += chunk;
      }
    }
    if (value.length > 12 * 1024) return null;
    if (value.startsWith("base64-")) {
      const bytes = Buffer.from(value.slice(7), "base64url");
      if (bytes.toString("base64url") !== value.slice(7)) return null;
      value = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    }
    const session = JSON.parse(value);
    if (![session.access_token, session.refresh_token, session.user?.id].every(v => typeof v === "string" && v.trim()) ||
        !Number.isFinite(session.expires_at)) return null;
    return displayAccount(session.user);
  } catch {
    return null;
  }
}

export async function hasLocalSession() {
  return hasSiteSession((await cookies()).getAll());
}

export async function createClient({ writeCookies = true }: { writeCookies?: boolean } = {}) {
  const cookieStore = await cookies();
  const headerStore = await headers();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      global: { fetch: authFetch },
      cookieOptions: siteCookieOptions(headerStore.get("host")),
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          // Logout decides whether to clear only after the SDK's final result.
          // Failed refresh can otherwise delete recoverable cookies too early.
          if (!writeCookies) return;
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing sessions.
          }
        },
      },
    },
  );
}
