"use client";
import { useEffect, useState } from "react";
import type { Inquiry, Stage } from "@/lib/db";
import type { Ctx } from "./Dashboard";
import d from "./dash.module.css";
import { api, Empty, useConfirm } from "./ui";

const STAGES: [Stage, string][] = [["brief", "Brief"], ["scope", "Scope and quote"], ["design", "Design approval"], ["build", "Build"], ["launch", "Launch"]];
type Tab = "all" | "unread" | "invoiced";

const when = (iso: string) => {
  const t = new Date(iso), now = new Date();
  const days = Math.floor((new Date(now.toDateString()).getTime() - new Date(t.toDateString()).getTime()) / 864e5);
  if (days === 0) return t.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  if (days === 1) return "Yesterday";
  return t.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};

export default function Inquiries({ data, reload, sample, focus, createInvoice }: Ctx & { focus: string | null; createInvoice: (i: Inquiry) => void }) {
  const [tab, setTab] = useState<Tab>("all");
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<string | null>(focus ?? data.inquiries[0]?.id ?? null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { ask, dialog } = useConfirm();

  const invoiced = (i: Inquiry) => data.invoices.some((v) => v.inquiry_id === i.id || (!!i.company && v.client === i.company));
  const counts = { all: data.inquiries.length, unread: data.inquiries.filter((i) => !i.is_read).length, invoiced: data.inquiries.filter(invoiced).length };
  const shown = data.inquiries
    .filter((i) => tab === "all" || (tab === "unread" ? !i.is_read : invoiced(i)))
    .filter((i) => !q || `${i.name} ${i.company} ${i.email}`.toLowerCase().includes(q.toLowerCase()));
  const cur = data.inquiries.find((i) => i.id === selected) ?? null;

  const patch = async (body: Partial<Inquiry>) => {
    if (!cur) return;
    setBusy(true); setError("");
    try { await api("/api/inquiries", "PATCH", { id: cur.id, ...body }); await reload(); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not save."); }
    finally { setBusy(false); }
  };

  // opening an unread inquiry marks it read
  useEffect(() => {
    if (cur && !cur.is_read) api("/api/inquiries", "PATCH", { id: cur.id, is_read: true }).then(reload).catch(() => {});
  }, [cur?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={d.inq}>
      <section className={d.inqList} aria-label="Inquiries">
        <div className={d.header} style={{ marginBottom: 0 }}>
          <h1 className={d.h1}>Inquiries</h1>
          {sample && <span className={d.sample}>Sample data</span>}
        </div>
        <input className={d.input} type="search" placeholder="Search name, company or email" aria-label="Search inquiries" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className={d.tabs} role="tablist">
          {(["all", "unread", "invoiced"] as Tab[]).map((t) => (
            <button key={t} type="button" role="tab" className={d.tab} aria-selected={tab === t} onClick={() => setTab(t)}>
              {t[0].toUpperCase() + t.slice(1)} {counts[t]}
            </button>
          ))}
        </div>
        {data.inquiries.length === 0 ? (
          <Empty title="No inquiries yet" body="Messages from the contact form on natynext.com land here as soon as they are sent." />
        ) : shown.length === 0 ? (
          <p className={d.muted}>Nothing matches.</p>
        ) : (
          <div className={d.list}>
            {shown.map((i) => (
              <button key={i.id} type="button" className={d.listRow} aria-current={i.id === selected} onClick={() => setSelected(i.id)} style={{ gridTemplateColumns: "1fr auto" }}>
                <span style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                  {!i.is_read && <span className={d.dot} aria-label="Unread" />}
                  <span style={{ fontWeight: i.is_read ? 500 : 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {[i.name, i.company].filter(Boolean).join(" · ")}
                  </span>
                </span>
                <span className={d.faint}>{when(i.created_at)}</span>
                <span className={d.faint} style={{ gridColumn: "1 / -1" }}>{[i.service, i.budget, invoiced(i) ? "Invoiced" : ""].filter(Boolean).join(" · ")}</span>
              </button>
            ))}
          </div>
        )}
      </section>

      <section className={d.inqDetail} aria-label="Inquiry">
        {!cur ? (
          <Empty title="Pick an inquiry" body="Its message, stage and actions show here." />
        ) : (
          <>
            <h2 className={d.h1}>{cur.company || cur.name}</h2>
            <p className={d.muted}>
              {cur.name} · <a className="link" href={`mailto:${cur.email}`}>{cur.email}</a> · received{" "}
              {new Date(cur.created_at).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
            </p>
            <div>
              <p className={d.label} id="stage-label" style={{ marginBottom: 10 }}>Stage</p>
              <div className={d.stageGroup} role="radiogroup" aria-labelledby="stage-label">
                {STAGES.map(([id, label]) => (
                  <button key={id} type="button" role="radio" aria-checked={cur.stage === id} className={d.stage} disabled={busy} onClick={() => patch({ stage: id })}>{label}</button>
                ))}
              </div>
            </div>
            <div className={d.facts}>
              <div><span className={d.faint}>Service</span><strong>{cur.service || "Not given"}</strong></div>
              <div><span className={d.faint}>Budget</span><strong>{cur.budget || "Not given"}</strong></div>
              <div><span className={d.faint}>Company</span><strong>{cur.company || "Not given"}</strong></div>
            </div>
            <p className={d.message}>{cur.message}</p>
            {error && <p className={d.danger} role="alert">{error}</p>}
            <div className={d.actions}>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => createInvoice(cur)}>Create invoice</button>
              <a className="btn btn-outline btn-sm" href={`mailto:${cur.email}?subject=${encodeURIComponent("Your project inquiry to NATY")}`}>Reply by email</a>
              <button type="button" className={d.textBtn} onClick={() => patch({ is_read: false })}>Mark as unread</button>
              <button
                type="button"
                className={`${d.textBtn} ${d.danger}`}
                onClick={async () => {
                  if (!(await ask({ title: `Delete ${cur.company || cur.name}?`, body: "The message is removed from the dashboard for everyone. This cannot be undone.", yes: "Delete inquiry", danger: true }))) return;
                  await api("/api/inquiries", "DELETE", { id: cur.id }).then(reload).catch((e) => setError(e.message));
                  setSelected(null);
                }}
              >
                Delete
              </button>
            </div>
          </>
        )}
      </section>
      {dialog}
    </div>
  );
}
