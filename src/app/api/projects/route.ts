import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
import { fail, guard } from "@/lib/auth";
import { deleteProject, listProjects, reorderProjects, saveProject } from "@/lib/db";

export async function GET(req: NextRequest) {
  const no = guard(req); if (no) return no;
  try { return Response.json(await listProjects()); } catch (e) { return fail(e); }
}

// POST: create (no id) or update (with id)
export async function POST(req: NextRequest) {
  const no = guard(req); if (no) return no;
  const body = await req.json().catch(() => ({}));
  if (typeof body.name !== "string" || !body.name.trim()) return Response.json({ error: "Give the project a name." }, { status: 400 });
  // the link becomes an href on the public site: only plain web addresses, never javascript: or data:
  if (body.link && (typeof body.link !== "string" || !/^https?:\/\/[^\s]+$/i.test(body.link))) return Response.json({ error: "The live link must start with https://" }, { status: 400 });
  try { const p = await saveProject(body); revalidateTag("projects", "max"); return Response.json(p); } catch (e) { return fail(e); }
}

// PUT {ids}: new public order
export async function PUT(req: NextRequest) {
  const no = guard(req); if (no) return no;
  const { ids } = await req.json().catch(() => ({}));
  if (!Array.isArray(ids) || !ids.every((x) => typeof x === "string")) return Response.json({ error: "Missing ids" }, { status: 400 });
  try { await reorderProjects(ids); revalidateTag("projects", "max"); return Response.json({ ok: true }); } catch (e) { return fail(e); }
}

export async function DELETE(req: NextRequest) {
  const no = guard(req); if (no) return no;
  const { id } = await req.json().catch(() => ({}));
  if (typeof id !== "string") return Response.json({ error: "Missing id" }, { status: 400 });
  try { await deleteProject(id); revalidateTag("projects", "max"); return Response.json({ ok: true }); } catch (e) { return fail(e); }
}
