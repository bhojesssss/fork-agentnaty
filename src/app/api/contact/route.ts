import type { NextRequest } from "next/server";
import { addInquiry, connected } from "@/lib/db";
import { validateInquiry } from "@/lib/validate";

// Public: the project form on /contact.
// shortcut: spam protection is only a honeypot; add a rate limit or captcha if bots get through
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (body && typeof body === "object" && "website" in body && (body as { website: unknown }).website) {
    return Response.json({ ok: true }); // honeypot filled: a bot, pretend it worked
  }
  const r = validateInquiry(body);
  if (!r.ok) return Response.json({ errors: r.errors }, { status: 400 });
  if (!connected && process.env.NODE_ENV === "production") {
    return Response.json({ error: "The form is not connected yet." }, { status: 503 });
  }
  try {
    await addInquiry(r.value);
    return Response.json({ ok: true });
  } catch (e) {
    console.error("contact form", e);
    return Response.json({ error: "We could not save your message." }, { status: 500 });
  }
}
