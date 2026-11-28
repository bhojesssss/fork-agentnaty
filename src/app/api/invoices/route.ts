import type { NextRequest } from "next/server";
import { fail, guard } from "@/lib/auth";
import { listInvoices, saveInvoice, setInvoiceStatus } from "@/lib/db";

export async function GET(req: NextRequest) {
  const no = guard(req); if (no) return no;
  try { return Response.json(await listInvoices()); } catch (e) { return fail(e); }
}

const isDate = (v: unknown) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);

// POST: the light record saved when Download PDF runs (same number = update)
export async function POST(req: NextRequest) {
  const no = guard(req); if (no) return no;
  const b = await req.json().catch(() => ({}));
  if (typeof b.number !== "string" || !b.number.trim()) return Response.json({ error: "Missing invoice number" }, { status: 400 });
  if (!isDate(b.issued_date) || (b.due_date && !isDate(b.due_date))) return Response.json({ error: "Dates must be yyyy-mm-dd" }, { status: 400 });
  try {
    return Response.json(await saveInvoice({
      number: b.number.trim(),
      client: String(b.client ?? "").slice(0, 200),
      inquiry_id: typeof b.inquiry_id === "string" ? b.inquiry_id : null,
      total: Number.isFinite(b.total) ? b.total : 0,
      status: b.status === "PAID" ? "PAID" : "UNPAID",
      issued_date: b.issued_date,
      due_date: b.due_date || null,
      data: b.data ?? null,
    }));
  } catch (e) { return fail(e); }
}

// PATCH {id, status}
export async function PATCH(req: NextRequest) {
  const no = guard(req); if (no) return no;
  const { id, status } = await req.json().catch(() => ({}));
  if (typeof id !== "string" || (status !== "PAID" && status !== "UNPAID")) return Response.json({ error: "Missing id or status" }, { status: 400 });
  try { return Response.json(await setInvoiceStatus(id, status)); } catch (e) { return fail(e); }
}
