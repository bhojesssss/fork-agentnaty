import type { NextRequest } from "next/server";
import { fail, guard } from "@/lib/auth";
import { deleteInquiry, listInquiries, updateInquiry } from "@/lib/db";

export async function GET(req: NextRequest) {
  const no = guard(req); if (no) return no;
  try { return Response.json(await listInquiries()); } catch (e) { return fail(e); }
}

// PATCH {id, is_read?, stage?}
export async function PATCH(req: NextRequest) {
  const no = guard(req); if (no) return no;
  const body = await req.json().catch(() => ({}));
  if (typeof body.id !== "string") return Response.json({ error: "Missing id" }, { status: 400 });
  try { return Response.json(await updateInquiry(body.id, body)); } catch (e) { return fail(e); }
}

export async function DELETE(req: NextRequest) {
  const no = guard(req); if (no) return no;
  const { id } = await req.json().catch(() => ({}));
  if (typeof id !== "string") return Response.json({ error: "Missing id" }, { status: 400 });
  try { await deleteInquiry(id); return Response.json({ ok: true }); } catch (e) { return fail(e); }
}
