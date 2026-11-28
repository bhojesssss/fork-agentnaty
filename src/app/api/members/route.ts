import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
import { fail, guard } from "@/lib/auth";
import { deleteMember, listMembers, saveMember } from "@/lib/db";

export async function GET(req: NextRequest) {
  const no = guard(req); if (no) return no;
  try { return Response.json(await listMembers()); } catch (e) { return fail(e); }
}

// POST: create (no id) or update (numeric id)
export async function POST(req: NextRequest) {
  const no = guard(req); if (no) return no;
  const body = await req.json().catch(() => ({}));
  if (typeof body.name !== "string" || !body.name.trim()) return Response.json({ error: "Add the member's full name." }, { status: 400 });
  try { const m = await saveMember(body); revalidateTag("members", "max"); return Response.json(m); } catch (e) { return fail(e); }
}

export async function DELETE(req: NextRequest) {
  const no = guard(req); if (no) return no;
  const { id } = await req.json().catch(() => ({}));
  if (typeof id !== "number") return Response.json({ error: "Missing id" }, { status: 400 });
  try { await deleteMember(id); revalidateTag("members", "max"); return Response.json({ ok: true }); } catch (e) { return fail(e); }
}
