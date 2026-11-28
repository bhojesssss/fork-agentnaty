import type { NextRequest } from "next/server";
import { fail, guard } from "@/lib/auth";
import { upload } from "@/lib/db";

const BUCKETS = ["project-previews", "member-photos"] as const;
const TYPES = ["image/png", "image/jpeg", "image/webp"];

// POST multipart {bucket, file}: stores an image in Supabase Storage, returns its public URL
export async function POST(req: NextRequest) {
  const no = guard(req); if (no) return no;
  const form = await req.formData().catch(() => null);
  const bucket = form?.get("bucket");
  const file = form?.get("file");
  if (!BUCKETS.includes(bucket as (typeof BUCKETS)[number]) || !(file instanceof File)) return Response.json({ error: "Missing bucket or file" }, { status: 400 });
  if (!TYPES.includes(file.type)) return Response.json({ error: "Use a PNG, JPG or WebP image." }, { status: 400 });
  if (file.size > 5 * 1024 * 1024) return Response.json({ error: "Keep images under 5 MB." }, { status: 400 });
  try { return Response.json({ url: await upload(bucket as (typeof BUCKETS)[number], file) }); } catch (e) { return fail(e); }
}
