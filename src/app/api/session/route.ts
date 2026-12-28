import { type NextRequest, NextResponse } from "next/server";
import { requiresPasswordChange } from "@/lib/auth/password-policy";
import { authFetch } from "@/lib/supabase/fetch";
import { updateSession } from "@/lib/supabase/middleware";
import { cookieAccount, displayAccount } from "@/lib/supabase/server";

const headers = { "Cache-Control": "private, no-store" };

export async function GET(request: NextRequest) {
  // Require a same-origin fetch, never a navigation, embed or link prefetch.
  if (request.headers.get("x-site-session") !== "check" ||
      (request.headers.has("sec-fetch-site") && request.headers.get("sec-fetch-site") !== "same-origin")) {
    return new NextResponse(null, { status: 403, headers });
  }
  if (!cookieAccount(request.cookies.getAll())) return NextResponse.json({ user: null }, { headers });

  // The SDK retries failed refresh POSTs. Allow one refresh and the subsequent
  // user lookup. A local 408 stops retries without classifying the session as lost.
  let refreshing = false;
  const { response, user, unavailable } = await updateSession(request, (input, init) => {
    if (init?.method === "POST") {
      if (refreshing) return Promise.resolve(Response.json({}, { status: 408 }));
      refreshing = true;
    }
    return authFetch(input, { ...init, cache: "no-store" });
  });
  if (unavailable) return new NextResponse(null, { status: 503, headers });

  const result = NextResponse.json({
    user: user ? { id: user.id, ...displayAccount(user) } : null,
    mustChange: requiresPasswordChange(user),
  }, { headers });
  for (const cookie of response.cookies.getAll()) result.cookies.set(cookie);
  return result;
}
