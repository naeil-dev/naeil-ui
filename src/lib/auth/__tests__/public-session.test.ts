import { createServer } from "node:http";
import { NextRequest, NextResponse } from "next/server";
import { afterAll, beforeAll, beforeEach, expect, it, vi } from "vitest";
import proxy from "@/proxy";
import { NavServerWrapper } from "@/components/nav-server-wrapper";
import { GET } from "@/app/api/session/route";
import { cookieAccount } from "@/lib/supabase/server";

let current: NextRequest;
vi.mock("next/headers", () => ({
  cookies: async () => current.cookies,
  headers: async () => current.headers,
}));
vi.mock("next-intl/middleware", () => ({ default: () => () => NextResponse.next() }));
vi.mock("@/components/nav-wrapper", () => ({ NavWrapper: () => null }));
vi.mock("@/lib/blog", () => ({ getAllPosts: () => [] }));

const key = "sb-127-auth-token";
const user = { id: "fixture", email: " old@example.test ", user_metadata: { full_name: "  이름\u0000 " } };
const fresh = { id: "fixture", email: "new@example.test", user_metadata: { name: " Updated " } };
const session = {
  access_token: "synthetic.access.token", refresh_token: "synthetic-refresh",
  expires_at: Math.floor(Date.now() / 1000) + 3600, user,
};
const encoded = (data: unknown) => "base64-" + Buffer.from(JSON.stringify(data)).toString("base64url");
const valid = encoded(session);
const expired = encoded({ ...session, expires_at: 1 });
const calls: string[] = [];
let mode: "stall" | "valid" | "change" | "terminal" | "down";
const server = createServer((req, res) => {
  calls.push(req.method!);
  if (mode === "stall") return;
  const refresh = req.method === "POST";
  const fail = mode === "terminal";
  res.writeHead(mode === "down" ? 503 : fail ? (refresh ? 400 : 401) : 200, { "content-type": "application/json" });
  res.end(JSON.stringify(fail ? { error_code: refresh ? "refresh_token_not_found" : "session_expired" }
    : mode === "down" ? { error_code: "unexpected_failure" }
    : refresh ? { ...session, refresh_token: "rotated", expires_in: 3600, token_type: "bearer" }
    : mode === "change" ? { ...fresh, app_metadata: { console_temp: { must_change: true } } } : fresh));
});
beforeAll(async () => {
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw Error("Missing loopback server");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://127.0.0.1:" + address.port);
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "fixture-anon");
});
beforeEach(() => { calls.length = 0; mode = "stall"; });
afterAll(() => { server.closeAllConnections(); server.close(); vi.unstubAllEnvs(); });

function request(path: string, value: string, headers: Record<string, string> = {}) {
  return new NextRequest("http://localhost" + path, { headers: {
    host: "localhost", cookie: value ? key + "=" + value : "", ...headers,
  } });
}
function check(value: string) {
  return GET(request("/api/session", value, { "x-site-session": "check", "sec-fetch-site": "same-origin" }));
}

it.each(["absent", "valid", "expired", "broken"] as const)("public reads never contact stalled auth (%s)", async state => {
  const value = { absent: "", valid, expired, broken: "base64-!" }[state];
  const variants: Record<string, string>[] = [{}, { rsc: "1" }, { rsc: "1", "next-router-prefetch": "1" }];
  const signedIn = state === "valid" || state === "expired";
  for (const locale of ["", "/ko", "/ja"]) {
    for (const path of ["", "/projects", "/projects/jev", "/design", "/blog", "/blog/2026-03-30", "/blog/missing", "/missing"]) {
      for (const headers of variants) {
        current = request((locale + path) || "/", value, headers);
        const response = await proxy(current);
        expect(response.status).toBe(path === "/missing" ? 404 : 200);
        expect(response.headers.has("set-cookie")).toBe(false);
        if (response.status === 404) continue;
        current.headers.set("x-naeil-locale-path", response.headers.get("x-middleware-request-x-naeil-locale-path")!);
        const { props } = await NavServerWrapper({ children: null });
        expect(props.user).toEqual(signedIn ? { name: "이름", email: "old@example.test" } : null);
        expect(props.checkSession).toBe(signedIn);
      }
    }
  }
  expect(calls).toEqual([]);
});

it("reads only complete, bounded chunks from this provider and trims display fields", () => {
  const value = encoded({ ...session, user: { ...user, email: "x".repeat(300), user_metadata: { name: "y".repeat(190) } } });
  const first = { name: key + ".0", value: value.slice(0, 200) };
  const last = { name: key + ".1", value: value.slice(200) };
  expect(cookieAccount([last, first])).toEqual({ name: "y".repeat(160), email: "x".repeat(254) });
  for (const invalid of [[first], [last], [first, { ...last, name: key + ".2" }],
    [{ name: key, value }, first], [{ name: key, value: valid + "!" }], [{ name: key, value: encoded({ user }) }],
    [{ name: key, value: encoded({ ...session, padding: "x".repeat(5000) }) }], [{ name: "sb-other-auth-token", value }]]) {
    expect(cookieAccount(invalid)).toBeNull();
  }
});

it("ignores missing and broken sessions and rejects unsolicited checks", async () => {
  for (const value of ["", "garbage"]) expect(await (await check(value)).json()).toEqual({ user: null });
  expect((await GET(request("/api/session", valid))).status).toBe(403);
  expect((await GET(request("/api/session", valid, { "x-site-session": "check", "sec-fetch-site": "cross-site" }))).status).toBe(403);
  expect(calls).toEqual([]);
});

it("uses fresh details and never redirects on a stale change marker", async () => {
  mode = "valid";
  const stale = encoded({ ...session, user: { ...user, app_metadata: { console_temp: { must_change: true } } } });
  const result = await check(stale);
  expect(result.headers.get("cache-control")).toBe("private, no-store");
  expect(await result.json()).toEqual({ user: { id: fresh.id, name: "Updated", email: fresh.email }, mustChange: false });
  expect(calls).toEqual(["GET"]);
  mode = "change";
  expect((await (await check(valid)).json()).mustChange).toBe(true);
});

it("forwards the refreshed session after successful validation", async () => {
  mode = "valid";
  const result = await check(expired);
  expect((await result.json()).user.email).toBe(fresh.email);
  expect(result.cookies.get(key)).toMatchObject({ path: "/", sameSite: "lax", value: expect.stringMatching(/^base64-/) });
  expect(result.cookies.get(key)?.value).not.toBe(expired);
  expect(calls).toEqual(["POST", "GET"]);
});

it.each(["valid", "expired"])("clears only terminal sessions and never retries outages (%s)", async state => {
  const value = state === "expired" ? expired : valid;
  mode = "down";
  const down = await check(value);
  expect(down.status).toBe(503);
  expect(down.headers.has("set-cookie")).toBe(false);
  expect(calls).toEqual([state === "expired" ? "POST" : "GET"]);
  mode = "terminal";
  const ended = await check(value);
  expect((await ended.json()).user).toBeNull();
  expect(ended.cookies.get(key)).toMatchObject({ value: "", maxAge: 0 });
});

it("still verifies the protected document and fails closed", async () => {
  mode = "down";
  const path = "/ja/login/change-password";
  expect((await proxy(request(path, valid))).status).toBe(503);
  mode = "terminal";
  expect((await proxy(request(path, valid))).headers.get("location")).toContain("/ja/login?next=");
  mode = "change";
  expect((await proxy(request(path, valid))).status).toBe(200);
  expect(calls).toEqual(["GET", "GET", "GET"]);
});
