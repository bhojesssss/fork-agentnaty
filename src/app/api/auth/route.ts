import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, checkPassword, cookieOptions, devOpen, sessionToken, signedIn } from "@/lib/auth";
import { connected } from "@/lib/db";

// GET: who am I. POST {password}: sign in. DELETE: sign out.
export async function GET(req: NextRequest) {
  return Response.json({ signedIn: signedIn(req), connected, devOpen, passwordSet: Boolean(process.env.DASHBOARD_PASSWORD) });
}

// shortcut: no attempt limit on sign-in; add rate limiting (e.g. a firewall rule) before the password is shared widely
export async function POST(req: NextRequest) {
  const { password } = (await req.json().catch(() => ({}))) as { password?: unknown };
  if (typeof password !== "string" || !checkPassword(password)) {
    return Response.json({ error: "That password is not right." }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, sessionToken(), cookieOptions);
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, "", { ...cookieOptions, maxAge: 0 });
  return res;
}
