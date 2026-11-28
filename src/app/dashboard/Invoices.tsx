"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { pdfBlob } from "@/components/invoice/pdf";
import type { Inquiry, InvoiceRecord } from "@/lib/db";
import {
  amountInWordsIDR, calcTotals, emptyInvoice, fileToDataUrl, formatIDR, invoiceFilename, newItem, newScheduleRow,
  type InvoiceData, type InvoiceItem, type ScheduleRow,
} from "@/lib/invoice";
import type { Ctx } from "./Dashboard";
import d from "./dash.module.css";
import { nextInvoiceNumber } from "@/lib/invoiceNumber";
import { api, Empty, Field, fmtDay, localISO, useConfirm } from "./ui";

const plusDays = (iso: string, n: number) => { const x = new Date(iso + "T00:00:00"); x.setDate(x.getDate() + n); return localISO(x); };
const numShow = (n: number) => (n === 0 ? "" : String(n));
const numParse = (v: string) => { const n = Number(v.replace(/[^\d.-]/g, "")); return Number.isFinite(n) ? n : 0; };
/** "Fill from an inquiry": client name and project; everything stays editable. */
const prefill = (p: InvoiceData, i: Inquiry): InvoiceData => ({
  ...p, clientName: i.company || i.name, project: i.service ? `${i.service}${i.company ? ` — ${i.company}` : ""}` : p.project,
});

export default function Invoices({ data: all, reload, sample, from, clearFrom }: Ctx & { from: Inquiry | null; clearFrom: () => void }) {
  // arriving from "Create invoice" on an inquiry: start prefilled
  // a fresh form takes the next free number, so a new invoice never overwrites another client's record
  const fresh = () => ({ ...emptyInvoice(), number: nextInvoiceNumber(all.invoices.map((v) => v.number)) });
  const [data, setData] = useState<InvoiceData>(() => (from ? prefill(fresh(), from) : fresh()));
  const [due, setDue] = useState(() => plusDays(localISO(), 7));
  const [inquiryId, setInquiryId] = useState<string | null>(from?.id ?? null);
  const [preview, setPreview] = useState<string | null>(null);
  const [rendered, setRendered] = useState<InvoiceData | null>(null);
  const building = rendered !== data;
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const urlRef = useRef<string | null>(null);
  const { ask, dialog } = useConfirm();
  const t = useMemo(() => calcTotals(data), [data]);

  const set = <K extends keyof InvoiceData>(k: K, v: InvoiceData[K]) => setData((p) => ({ ...p, [k]: v }));
  const setItem = (id: string, patch: Partial<InvoiceItem>) => setData((p) => ({ ...p, items: p.items.map((it) => (it.id === id ? { ...it, ...patch } : it)) }));
  const setRow = (id: string, patch: Partial<ScheduleRow>) => setData((p) => ({ ...p, schedule: p.schedule.map((r) => (r.id === id ? { ...r, ...patch } : r)) }));

  const fill = (i: Inquiry) => { setInquiryId(i.id); setData((p) => prefill(p, i)); };
  useEffect(() => { if (from) clearFrom(); }, [from, clearFrom]);

  // live preview, debounced; the download always re-renders from the current form
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const url = URL.createObjectURL(await pdfBlob(data));
        if (cancelled) return URL.revokeObjectURL(url);
        if (urlRef.current) URL.revokeObjectURL(urlRef.current);
        urlRef.current = url;
        setPreview(url);
        setError("");
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Preview failed to render.");
      } finally {
        if (!cancelled) setRendered(data);
      }
    }, 500);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [data]);
  useEffect(() => () => { if (urlRef.current) URL.revokeObjectURL(urlRef.current); }, []);

  const download = async () => {
    setDownloading(true); setError(""); setNotice("");
    try {
      const url = URL.createObjectURL(await pdfBlob(data));
      const a = Object.assign(document.createElement("a"), { href: url, download: invoiceFilename(data) });
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch (e) {
      setError(e instanceof Error ? `Could not build the PDF: ${e.message}` : "Could not build the PDF.");
      setDownloading(false);
      return;
    }
    try {
      // images are left out of the stored copy to keep records small
      await api("/api/invoices", "POST", {
        number: data.number, client: data.clientName, inquiry_id: inquiryId, total: t.total, status: data.status,
        issued_date: data.invoiceDate, due_date: due || null, data: { ...data, clientLogo: null, signature: null, due },
      });
      await reload();
      setNotice("Downloaded and saved to Sent invoices.");
    } catch (e) {
      setNotice(`PDF downloaded, but not saved to Sent invoices: ${e instanceof Error ? e.message : "unknown error"}`);
    } finally {
      setDownloading(false);
    }
  };

  const openRecord = (r: InvoiceRecord) => {
    if (!r.data) return setNotice("This invoice has no saved form to open.");
    const saved = r.data as InvoiceData & { due?: string };
    // the record's status wins: it may have been marked paid after this form was saved
    setData({ ...emptyInvoice(), ...saved, status: r.status });
    setDue(saved.due ?? r.due_date ?? "");
    setInquiryId(r.inquiry_id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const today = localISO();
  return (
    <div>
      <div className={d.header}>
        <h1 className={d.h1}>Invoices</h1>
        {sample && <span className={d.sample}>Sample data</span>}
        <span className={d.note}>Download PDF also saves the invoice to Sent invoices.</span>
        <button type="button" className="btn btn-outline btn-sm" onClick={async () => { if (await ask({ title: "Clear this invoice?", body: "The form goes back to empty. Sent invoices are not affected.", yes: "Clear form", danger: false })) { setData(fresh()); setInquiryId(null); setDue(plusDays(localISO(), 7)); } }}>Reset</button>
        <button type="button" className="btn btn-primary btn-sm" onClick={download} disabled={downloading} aria-busy={downloading}>{downloading ? "Building PDF…" : "Download PDF"}</button>
      </div>
      {notice && <p className={d.note} role="status" style={{ marginBottom: 16 }}>{notice}</p>}

      <section className={`${d.panel} ${d.sent}`} aria-label="Sent invoices">
        <div className={d.sectionTitle}>
          <span>Sent invoices</span>
          <span className={d.faint}>Unpaid {formatIDR(all.invoices.filter((v) => v.status === "UNPAID").reduce((a, v) => a + v.total, 0))} · {all.invoices.filter((v) => v.status === "UNPAID").length} invoices</span>
        </div>
        {all.invoices.length === 0 ? (
          <Empty title="No invoices yet" body="Each invoice you download is listed here, so you can mark it paid later." />
        ) : all.invoices.map((r) => {
          const late = r.status === "UNPAID" && r.due_date && r.due_date < today;
          const lateDays = late ? Math.round((new Date(today).getTime() - new Date(r.due_date!).getTime()) / 864e5) : 0;
          return (
            <div key={r.id} className={d.sentRow}>
              <span className={`${d.faint} ${d.num}`}>{r.number}</span>
              <span style={{ fontWeight: 500 }}>{r.client || "No client name"}</span>
              <span className={`${d.right} ${d.num}`}>{formatIDR(r.total)}</span>
              <span className={late ? d.late : d.muted}>
                {r.status === "PAID" ? `Paid ${r.paid_at ? fmtDay(r.paid_at) : ""}` : r.due_date ? `Due ${fmtDay(r.due_date)}${late ? ` · ${lateDays} day${lateDays === 1 ? "" : "s"} late` : ""}` : "No due date"}
              </span>
              <span className={`${d.pill} ${r.status === "PAID" ? d.paid : d.unpaid}`}>{r.status === "PAID" ? "Paid" : "Unpaid"}</span>
              <span className={d.right} style={{ display: "flex", gap: 12 }}>
                {r.status === "UNPAID" && <button type="button" className={d.textBtn} onClick={() => api("/api/invoices", "PATCH", { id: r.id, status: "PAID" }).then(reload).catch((e) => setNotice(e.message))}>Mark paid</button>}
                <button type="button" className={d.textBtn} onClick={() => openRecord(r)}>Open</button>
              </span>
            </div>
          );
        })}
      </section>

      <div className={d.invBody}>
        <form className={d.form} onSubmit={(e) => e.preventDefault()}>
          <div className={d.panel} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <Field label="Fill from an inquiry">
              <select className={d.select} value={inquiryId ?? ""} onChange={(e) => { const i = all.inquiries.find((x) => x.id === e.target.value); if (i) fill(i); else setInquiryId(null); }}>
                <option value="">None</option>
                {all.inquiries.map((i) => <option key={i.id} value={i.id}>{i.company || i.name} · inquiry from {fmtDay(i.created_at)}</option>)}
              </select>
            </Field>
            <p className={d.faint}>Fills client name and project. You can still edit every field.</p>
          </div>

          <div className={d.section}>
            <h2 className={d.sectionTitle}>Invoice</h2>
            <div className={d.row}>
              <Field label="Invoice number"><input className={d.input} value={data.number} onChange={(e) => set("number", e.target.value)} /></Field>
              <Field label="Invoice date"><input className={d.input} type="date" value={data.invoiceDate} onChange={(e) => set("invoiceDate", e.target.value)} /></Field>
              <Field label="Due date"><input className={d.input} type="date" value={due} onChange={(e) => setDue(e.target.value)} /></Field>
            </div>
            <p className={d.faint}>Invoice number only names the PDF file; it is not printed. Due date stays in the dashboard for reminders; the PDF is unchanged.</p>
            <div className={d.row}>
              <Field label="Brand name"><input className={d.input} value={data.brandName} onChange={(e) => set("brandName", e.target.value)} /></Field>
              <Field label="Brand tagline"><input className={d.input} value={data.brandTagline} onChange={(e) => set("brandTagline", e.target.value)} /></Field>
            </div>
          </div>

          <div className={d.section}>
            <h2 className={d.sectionTitle}>Client and project</h2>
            <div className={d.row}>
              <Field label="Client name"><input className={d.input} value={data.clientName} onChange={(e) => set("clientName", e.target.value)} /></Field>
              <Field label="Website"><input className={d.input} value={data.clientWebsite} onChange={(e) => set("clientWebsite", e.target.value)} /></Field>
            </div>
            <Field label="Project"><input className={d.input} value={data.project} onChange={(e) => set("project", e.target.value)} /></Field>
            <ImagePick label="Client logo" value={data.clientLogo} onChange={(v) => set("clientLogo", v)} />
          </div>

          <div className={d.section}>
            <h2 className={d.sectionTitle}>Items</h2>
            {data.items.map((it, n) => (
              <div key={it.id} className={d.item}>
                <Field label={`Item ${n + 1} title`}><input className={d.input} value={it.title} onChange={(e) => setItem(it.id, { title: e.target.value })} /></Field>
                <Field label="Description"><textarea className={d.textarea} rows={2} value={it.description} onChange={(e) => setItem(it.id, { description: e.target.value })} /></Field>
                <div className={d.row} style={{ gridTemplateColumns: "90px 1fr auto", alignItems: "end" }}>
                  <Field label="Qty"><input className={d.input} inputMode="numeric" value={numShow(it.qty)} onChange={(e) => setItem(it.id, { qty: numParse(e.target.value) })} /></Field>
                  <Field label="Unit price (Rp)"><input className={d.input} inputMode="numeric" value={numShow(it.unitPrice)} onChange={(e) => setItem(it.id, { unitPrice: numParse(e.target.value) })} /></Field>
                  <button type="button" className={d.textBtn} style={{ paddingBottom: 12 }} onClick={() => setData((p) => ({ ...p, items: p.items.length > 1 ? p.items.filter((x) => x.id !== it.id) : [newItem()] }))}>Remove</button>
                </div>
              </div>
            ))}
            <button type="button" className="btn btn-outline btn-sm" style={{ alignSelf: "flex-start" }} onClick={() => set("items", [...data.items, newItem()])}>Add item</button>
            <div className={d.row}>
              <Field label="Discount (Rp)"><input className={d.input} inputMode="numeric" value={numShow(data.discount)} onChange={(e) => set("discount", numParse(e.target.value))} /></Field>
              <Field label="Tax / PPN (%)"><input className={d.input} inputMode="decimal" value={numShow(data.taxPercent)} onChange={(e) => set("taxPercent", numParse(e.target.value))} /></Field>
            </div>
            <p style={{ textAlign: "right" }}><span className={d.muted}>Subtotal {formatIDR(t.subtotal)}</span> &nbsp; <strong style={{ fontSize: 18 }}>Total due {formatIDR(t.total)}</strong></p>
          </div>

          <div className={d.section}>
            <div className={d.sectionTitle}>
              <h2 style={{ font: "inherit" }}>Payment schedule</h2>
              <label className={d.checkbox}><input type="checkbox" checked={data.showSchedule} onChange={(e) => set("showSchedule", e.target.checked)} /> Show on invoice</label>
            </div>
            {data.schedule.map((r) => (
              <div key={r.id} className={d.row} style={{ gridTemplateColumns: "1fr 140px 150px auto", alignItems: "center" }}>
                <input className={d.input} aria-label="Stage label" placeholder="Down payment — 40%" value={r.label} onChange={(e) => setRow(r.id, { label: e.target.value })} />
                <input className={d.input} aria-label="Amount (Rp)" inputMode="numeric" placeholder="Rp" value={numShow(r.amount)} onChange={(e) => setRow(r.id, { amount: numParse(e.target.value) })} />
                <select
                  className={d.select}
                  aria-label="Stage status"
                  value={r.current ? "current" : r.paid ? "paid" : "upcoming"}
                  onChange={(e) => {
                    const v = e.target.value;
                    // only one stage can be "this invoice"; paid and this invoice exclude each other
                    setData((p) => ({ ...p, schedule: p.schedule.map((x) => (x.id === r.id ? { ...x, current: v === "current", paid: v === "paid" } : v === "current" ? { ...x, current: false } : x)) }));
                  }}
                >
                  <option value="upcoming">Upcoming</option>
                  <option value="current">This invoice</option>
                  <option value="paid">Paid</option>
                </select>
                <button type="button" className={d.textBtn} onClick={() => set("schedule", data.schedule.filter((x) => x.id !== r.id))}>Remove</button>
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => set("schedule", [...data.schedule, newScheduleRow()])}>Add stage</button>
              {data.schedule.length > 0 && <span className={d.muted}>Contract total {formatIDR(t.contractTotal)}</span>}
            </div>
          </div>

          <div className={d.section}>
            <h2 className={d.sectionTitle}>Transfer, notes and signature</h2>
            <div className={d.row}>
              <Field label="Bank"><input className={d.input} value={data.bankName} onChange={(e) => set("bankName", e.target.value)} /></Field>
              <Field label="Account name"><input className={d.input} value={data.accountName} onChange={(e) => set("accountName", e.target.value)} /></Field>
              <Field label="Account number"><input className={d.input} inputMode="numeric" value={data.accountNumber} onChange={(e) => set("accountNumber", e.target.value)} /></Field>
            </div>
            <Field label="Notes"><textarea className={d.textarea} rows={2} value={data.notes} onChange={(e) => set("notes", e.target.value)} /></Field>
            <div className={d.row}>
              <Field label="Issued by (name)"><input className={d.input} value={data.issuerName} onChange={(e) => set("issuerName", e.target.value)} /></Field>
              <ImagePick label="Signature" value={data.signature} onChange={(v) => set("signature", v)} />
            </div>
            <Field label="Amount in words">
              <input className={d.input} value={data.autoWords ? amountInWordsIDR(t.total) : data.amountInWords} onChange={(e) => setData((p) => ({ ...p, amountInWords: e.target.value, autoWords: false }))} />
            </Field>
            <label className={d.checkbox}><input type="checkbox" checked={data.autoWords} onChange={(e) => set("autoWords", e.target.checked)} /> Write automatically from the total</label>
            <Field label="Footer note"><input className={d.input} value={data.footerNote} onChange={(e) => set("footerNote", e.target.value)} /></Field>
          </div>
        </form>

        <aside className={d.pdfPane} aria-label="PDF preview">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <div className={d.seg} role="group" aria-label="Status">
              <button type="button" className={d.segUnpaid} aria-pressed={data.status === "UNPAID"} onClick={() => set("status", "UNPAID")}>Unpaid</button>
              <button type="button" className={d.segPaid} aria-pressed={data.status === "PAID"} onClick={() => set("status", "PAID")}>Paid</button>
            </div>
            <span className={d.faint}>{invoiceFilename(data)}{building ? " · rendering…" : ""}</span>
          </div>
          {error && <div className={d.errorBox} role="alert"><p className={d.emptyTitle}>Could not build the PDF</p><p className={d.muted}>{error} The form is untouched; try a smaller logo or signature image.</p></div>}
          {preview ? <iframe className={d.pdfFrame} src={`${preview}#toolbar=0&view=FitH`} title="Invoice preview" /> : <div className={d.pdfFrame} style={{ display: "grid", placeItems: "center" }}><span className={d.faint}>Building preview…</span></div>}
          <p className={d.faint}>The downloaded PDF is the client template from the old repo, unchanged. Status switches the sheet’s accent: yellow while unpaid, green once paid.</p>
        </aside>
      </div>
      {dialog}
    </div>
  );
}

/** PNG/JPEG only: react-pdf cannot draw SVG. Held in memory as a data URL. */
function ImagePick({ label, value, onChange }: { label: string; value: string | null; onChange: (v: string | null) => void }) {
  const [err, setErr] = useState("");
  return (
    <div className={d.field}>
      <span className={d.label}>{label}</span>
      <div className={d.chips} style={{ justifyContent: "space-between", minHeight: 44, borderStyle: value ? "solid" : "dashed" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {value ? <img src={value} alt="" style={{ maxHeight: 28, maxWidth: 120 }} /> : <span className={d.faint}>None</span>}
        <span style={{ display: "flex", gap: 12 }}>
          <label className={d.textBtn}>
            {value ? "Replace" : "Choose PNG or JPG"}
            <input type="file" accept="image/png,image/jpeg" hidden onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              if (!/^image\/(png|jpeg)$/.test(f.type)) return setErr("PNG or JPG only");
              try { onChange(await fileToDataUrl(f)); setErr(""); } catch { setErr("Could not read that image"); }
            }} />
          </label>
          {value && <button type="button" className={d.textBtn} onClick={() => onChange(null)}>Remove</button>}
        </span>
      </div>
      {err && <span className={d.danger} style={{ fontSize: 13 }}>{err}</span>}
    </div>
  );
}
