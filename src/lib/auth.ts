import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";

export const COOKIE = "naty_dash";
const password = process.env.DASHBOARD_PASSWORD ?? "";
/** Local preview only: with no DASHBOARD_PASSWORD set, `next dev` accepts any password. Production never does. */
export const devOpen = !password && process.env.NODE_ENV !== "production";

// The cookie holds an HMAC of a fixed label keyed by the password, so changing the password signs everyone out.
export const sessionToken = () => createHmac("sha256", password || "naty-dev-preview").update("naty-dashboard-v1").digest("hex");

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
const digest = (s: string) => createHmac("sha256", "compare").update(s).digest("hex"); // equal length for timingSafeEqual

export function checkPassword(input: string): boolean {
  if (devOpen) return input.length > 0;
  return Boolean(password) && same(digest(input), digest(password));
}

export function signedIn(req: NextRequest): boolean {
  if (!password && !devOpen) return false;
  const v = req.cookies.get(COOKIE)?.value ?? "";
  return same(v, sessionToken());
}

/** Use at the top of every dashboard route: returns a 401 response when not signed in. */
export function guard(req: NextRequest): Response | null {
  return signedIn(req) ? null : Response.json({ error: "Sign in again." }, { status: 401 });
}

export const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * 7,
};

/** Turns a thrown error into a JSON 500 without leaking stack traces. */
export function fail(e: unknown): Response {
  console.error(e);
  return Response.json({ error: e instanceof Error ? e.message : "Something went wrong." }, { status: 500 });
}
