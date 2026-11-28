import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { FALLBACK_MEMBERS, FALLBACK_PROJECTS, type Member, type Project } from "./content";
import { DEMO_INQUIRIES, DEMO_INVOICES } from "./demo";

export type Stage = "brief" | "scope" | "design" | "build" | "launch";
export const STAGES: Stage[] = ["brief", "scope", "design", "build", "launch"];

export type Inquiry = {
  id: string;
  name: string;
  email: string;
  company: string;
  service: string;
  budget: string;
  message: string;
  is_read: boolean;
  stage: Stage;
  created_at: string;
};

export type InvoiceRecord = {
  id: string;
  number: string;
  client: string;
  inquiry_id: string | null;
  total: number;
  status: "UNPAID" | "PAID";
  issued_date: string; // yyyy-mm-dd
  due_date: string | null;
  paid_at: string | null;
  data: unknown; // the generator form, so "Open" can reload it
  created_at: string;
};

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
/** Without Supabase env vars the app runs on labelled sample data held in memory. */
export const connected = Boolean(url && key);
const sb: SupabaseClient | null = connected ? createClient(url!, key!, { auth: { persistSession: false } }) : null;

// shortcut: demo data lives in module memory, so it resets on restart and differs per server instance; fine for local preview only
const demo = {
  projects: structuredClone(FALLBACK_PROJECTS),
  members: structuredClone(FALLBACK_MEMBERS),
  inquiries: structuredClone(DEMO_INQUIRIES),
  invoices: structuredClone(DEMO_INVOICES),
};

function check<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

// Only these columns may be written from the dashboard.
const PROJECT_FIELDS = ["name", "type", "status", "description", "stack", "year", "link", "preview_url", "members", "sort_order", "overview", "challenge", "solution", "role"] as const;
const MEMBER_FIELDS = ["name", "short_name", "role", "bio", "tags", "github", "linkedin", "cv", "portfolio", "photo_url"] as const;
const INQUIRY_FIELDS = ["is_read", "stage"] as const;

export function pick<K extends string>(body: Record<string, unknown>, fields: readonly K[]) {
  const out: Partial<Record<K, unknown>> = {};
  for (const f of fields) if (f in body) out[f] = body[f];
  return out;
}

const toProject = (r: Record<string, unknown>): Project => ({
  id: String(r.id), name: String(r.name ?? ""), type: String(r.type ?? ""), status: String(r.status ?? ""),
  description: String(r.description ?? ""), stack: (r.stack as string[]) ?? [], year: String(r.year ?? ""),
  link: (r.link as string) || null, preview_url: (r.preview_url as string) || null, members: (r.members as number[]) ?? [],
  sort_order: Number(r.sort_order ?? 0), overview: String(r.overview ?? ""), challenge: String(r.challenge ?? ""),
  solution: String(r.solution ?? ""), role: String(r.role ?? ""),
});

// ── Projects ────────────────────────────────────────────────
export async function listProjects(): Promise<Project[]> {
  if (!sb) return [...demo.projects].sort((a, b) => a.sort_order - b.sort_order);
  return check(await sb.from("projects").select("*").order("sort_order")).map(toProject);
}

export async function saveProject(body: Record<string, unknown>): Promise<Project> {
  const fields = pick(body, PROJECT_FIELDS);
  const id = typeof body.id === "string" && body.id ? body.id : null;
  if (!sb) {
    const existing = demo.projects.find((p) => p.id === id);
    if (existing) return Object.assign(existing, fields);
    const p = { ...FALLBACK_PROJECTS[0], preview_url: null, stack: [], members: [], ...fields, id: slug(String(fields.name ?? "project")) } as Project;
    demo.projects.push(p);
    return p;
  }
  const now = new Date().toISOString();
  const row = id
    ? check(await sb.from("projects").update({ ...fields, updated_at: now }).eq("id", id).select().single())
    : check(await sb.from("projects").insert({ ...fields, id: slug(String(fields.name ?? "project")), updated_at: now }).select().single());
  return toProject(row as unknown as Record<string, unknown>);
}

export async function deleteProject(id: string) {
  if (!sb) { demo.projects = demo.projects.filter((p) => p.id !== id); return; }
  check(await sb.from("projects").delete().eq("id", id));
}

/** Writes sort_order 1..n in the given order. */
export async function reorderProjects(ids: string[]) {
  if (!sb) { ids.forEach((id, i) => { const p = demo.projects.find((x) => x.id === id); if (p) p.sort_order = i + 1; }); return; }
  for (const [i, id] of ids.entries()) check(await sb.from("projects").update({ sort_order: i + 1 }).eq("id", id));
}

const slug = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + Math.random().toString(36).slice(2, 6);

// ── Members ─────────────────────────────────────────────────
export async function listMembers(): Promise<Member[]> {
  if (!sb) return demo.members;
  return check(await sb.from("members").select("*").order("id")) as Member[];
}

export async function saveMember(body: Record<string, unknown>): Promise<Member> {
  const fields = pick(body, MEMBER_FIELDS);
  const id = typeof body.id === "number" ? body.id : null;
  if (!sb) {
    const existing = demo.members.find((m) => m.id === id);
    if (existing) return Object.assign(existing, fields);
    const mem = { ...FALLBACK_MEMBERS[0], tags: [], ...fields, id: Math.max(0, ...demo.members.map((m) => m.id)) + 1 } as Member;
    demo.members.push(mem);
    return mem;
  }
  const now = new Date().toISOString();
  return (id !== null
    ? check(await sb.from("members").update({ ...fields, updated_at: now }).eq("id", id).select().single())
    : check(await sb.from("members").insert({ ...fields, updated_at: now }).select().single())) as Member;
}

export async function deleteMember(id: number) {
  if (!sb) { demo.members = demo.members.filter((m) => m.id !== id); return; }
  check(await sb.from("members").delete().eq("id", id));
}

// ── Inquiries (contact_submissions) ─────────────────────────
export async function addInquiry(i: Pick<Inquiry, "name" | "email" | "company" | "service" | "budget" | "message">) {
  if (!sb) {
    demo.inquiries.unshift({ ...i, id: crypto.randomUUID(), is_read: false, stage: "brief", created_at: new Date().toISOString() });
    return;
  }
  check(await sb.from("contact_submissions").insert(i));
}

export async function listInquiries(): Promise<Inquiry[]> {
  if (!sb) return demo.inquiries;
  const rows = check(await sb.from("contact_submissions").select("*").order("created_at", { ascending: false })) as Inquiry[];
  return rows.map((r) => ({ ...r, stage: r.stage ?? "brief" }));
}

export async function updateInquiry(id: string, body: Record<string, unknown>) {
  const fields = pick(body, INQUIRY_FIELDS);
  if ("stage" in fields && !STAGES.includes(fields.stage as Stage)) throw new Error("Unknown stage");
  if (!sb) { const i = demo.inquiries.find((x) => x.id === id); if (i) Object.assign(i, fields); return i; }
  return check(await sb.from("contact_submissions").update(fields).eq("id", id).select().single());
}

export async function deleteInquiry(id: string) {
  if (!sb) { demo.inquiries = demo.inquiries.filter((x) => x.id !== id); return; }
  check(await sb.from("contact_submissions").delete().eq("id", id));
}

// ── Invoices (light record saved on download) ───────────────
export async function listInvoices(): Promise<InvoiceRecord[]> {
  if (!sb) return demo.invoices;
  return check(await sb.from("invoices").select("*").order("created_at", { ascending: false })) as InvoiceRecord[];
}

export async function saveInvoice(r: Omit<InvoiceRecord, "id" | "created_at" | "paid_at">): Promise<InvoiceRecord> {
  if (!sb) {
    // re-downloading the same number updates the record instead of adding a duplicate
    const existing = demo.invoices.find((x) => x.number === r.number);
    if (existing) return Object.assign(existing, r);
    const rec = { ...r, id: crypto.randomUUID(), paid_at: null, created_at: new Date().toISOString() };
    demo.invoices.unshift(rec);
    return rec;
  }
  return check(await sb.from("invoices").upsert(r, { onConflict: "number" }).select().single()) as InvoiceRecord;
}

export async function setInvoiceStatus(id: string, status: "UNPAID" | "PAID") {
  const paid_at = status === "PAID" ? new Date().toISOString() : null;
  if (!sb) { const r = demo.invoices.find((x) => x.id === id); if (r) Object.assign(r, { status, paid_at }); return r; }
  return check(await sb.from("invoices").update({ status, paid_at }).eq("id", id).select().single());
}

// ── Storage (project previews, member photos) ───────────────
export async function upload(bucket: "project-previews" | "member-photos", file: File): Promise<string> {
  if (!sb) throw new Error("Uploads need Supabase. Connect it to store images.");
  const ext = (file.name.split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  check(await sb.storage.from(bucket).upload(path, file, { contentType: file.type, upsert: false }));
  return sb.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}
