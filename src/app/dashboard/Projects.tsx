"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import type { Project } from "@/lib/content";
import type { Ctx } from "./Dashboard";
import d from "./dash.module.css";
import { api, Chips, Empty, Field, useConfirm } from "./ui";

const TYPES = ["Company profile", "Landing page", "Web app", "Dashboard", "Marketplace", "E-commerce", "AR/XR", "Machine learning", "Mobile"];
const STATUSES = ["Client project", "Competition build", "Own project", "Concept"];
const blank = (n: number): Project => ({ id: "", name: "", type: "", status: "", description: "", stack: [], year: String(new Date().getFullYear()), link: null, preview_url: null, members: [], sort_order: n, overview: "", challenge: "", solution: "", role: "" });

export default function Projects({ data, reload, sample }: Ctx) {
  const [edit, setEdit] = useState<Project | null>(null);
  const [orig, setOrig] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [order, setOrder] = useState<string[] | null>(null);
  const dragging = useRef<string | null>(null);
  const { ask, dialog } = useConfirm();

  const list = order ? order.map((id) => data.projects.find((p) => p.id === id)!).filter(Boolean) : data.projects;
  const open = (p: Project) => { setEdit(p); setOrig(JSON.stringify(p)); setError(""); };
  const dirty = edit && JSON.stringify(edit) !== orig;
  const close = async () => {
    if (dirty && !(await ask({ title: "Discard unsaved changes?", body: "You edited this project. Closing the panel now loses those edits.", yes: "Discard", danger: false }))) return;
    setEdit(null);
  };
  const set = <K extends keyof Project>(k: K, v: Project[K]) => setEdit((e) => (e ? { ...e, [k]: v } : e));

  const saveOrder = async (ids: string[]) => {
    setOrder(ids);
    try { await api("/api/projects", "PUT", { ids }); await reload(); setOrder(null); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not save the order."); setOrder(null); }
  };
  const move = (i: number, by: number) => {
    const ids = list.map((p) => p.id);
    const j = i + by;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    saveOrder(ids);
  };

  const save = async () => {
    if (!edit) return;
    setBusy(true); setError("");
    try { const p = await api<Project>("/api/projects", "POST", edit); await reload(); open(p); }
    catch (e) { setError(e instanceof Error ? e.message : "Changes not saved."); }
    finally { setBusy(false); }
  };

  const uploadPreview = async (file?: File) => {
    if (!file) return;
    const fd = new FormData(); fd.set("bucket", "project-previews"); fd.set("file", file);
    try { set("preview_url", (await api<{ url: string }>("/api/upload", "POST", fd)).url); }
    catch (e) { setError(e instanceof Error ? e.message : "Upload failed."); }
  };

  return (
    <div className={d.split} style={edit ? undefined : { gridTemplateColumns: "1fr" }}>
      <section className={d.splitMain} aria-label="Projects">
        <div className={d.header}>
          <h1 className={d.h1}>Projects</h1>
          {sample && <span className={d.sample}>Sample data</span>}
          <button type="button" className="btn btn-primary btn-sm" onClick={() => open(blank(list.length + 1))}>Add project</button>
        </div>
        <p className={d.note} style={{ marginBottom: 16 }}>Shown on natynext.com in this order. Drag a row by its handle, or use the arrows.</p>
        {error && !edit && <p className={d.danger} role="alert">{error}</p>}
        {list.length === 0 ? (
          <Empty title="No projects yet" body="Projects you add here appear on natynext.com in the order you set." action={<button type="button" className="btn btn-primary btn-sm" onClick={() => open(blank(1))}>Add project</button>} />
        ) : (
          <ol className={d.list} style={{ padding: 0, listStyle: "none" }}>
            {list.map((p, i) => (
              <li
                key={p.id}
                onDragOver={(e) => { e.preventDefault(); const from = dragging.current; if (!from || from === p.id) return; const ids = list.map((x) => x.id).filter((x) => x !== from); ids.splice(i, 0, from); setOrder(ids); }}
                onDrop={(e) => { e.preventDefault(); dragging.current = null; if (order) saveOrder(order); }}
                className={d.listRow}
                aria-current={edit?.id === p.id}
                style={{ gridTemplateColumns: "14px 86px 1fr 150px 88px", cursor: "default" }}
              >
                <span className={d.handle} draggable onDragStart={(e) => { dragging.current = p.id; e.dataTransfer.effectAllowed = "move"; }} onDragEnd={() => { dragging.current = null; setOrder(null); }} aria-hidden="true">
                  <svg width="9" height="16" viewBox="0 0 9 16" fill="currentColor"><path d="M0 0h3v3H0zM6 0h3v3H6zM0 6.5h3v3H0zM6 6.5h3v3H6zM0 13h3v3H0zM6 13h3v3H6z" /></svg>
                </span>
                <span className={d.thumb}>{p.preview_url && <Image src={p.preview_url} alt="" fill sizes="86px" />}</span>
                <button type="button" className={d.textBtn} style={{ textDecoration: "none", fontWeight: 600 }} onClick={() => open(p)}>{p.name}</button>
                <span className={p.type ? d.muted : d.faint}>{p.type || "Not set"}</span>
                <span style={{ display: "flex", gap: 4, alignItems: "center" }}>
                  <span className={d.faint} style={{ width: 18 }}>{i + 1}</span>
                  <button type="button" className={d.iconBtn} aria-label={`Move ${p.name} up`} disabled={i === 0} onClick={() => move(i, -1)}>
                    <svg width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M1 5 5 1l4 4" /></svg>
                  </button>
                  <button type="button" className={d.iconBtn} aria-label={`Move ${p.name} down`} disabled={i === list.length - 1} onClick={() => move(i, 1)}>
                    <svg width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m1 1 4 4 4-4" /></svg>
                  </button>
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>

      {edit && (
        <aside className={d.drawer} aria-label={edit.id ? "Edit project" : "New project"} onKeyDown={(e) => { if (e.key === "Escape") close(); }}>
          <div className={d.drawerHead}>
            <h2 className={d.drawerTitle}>{edit.id ? "Edit project" : "New project"}</h2>
            <button type="button" className={d.textBtn} onClick={close}>Close</button>
          </div>
          <div className={d.preview}>
            {edit.preview_url ? <Image src={edit.preview_url} alt="" fill sizes="460px" /> : "No preview image yet"}
            <label className={`btn btn-outline btn-sm ${d.previewBtn}`} style={{ background: "var(--ground)" }}>
              {edit.preview_url ? "Replace image" : "Upload image"}
              <input type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => uploadPreview(e.target.files?.[0])} />
            </label>
          </div>
          <div className={d.row} style={{ gridTemplateColumns: "2fr 1fr" }}>
            <Field label="Name"><input className={d.input} value={edit.name} onChange={(e) => set("name", e.target.value)} /></Field>
            <Field label="Year"><input className={d.input} value={edit.year} inputMode="numeric" onChange={(e) => set("year", e.target.value)} /></Field>
          </div>
          <div className={d.row}>
            <Field label="Type">
              <select className={d.select} value={edit.type} onChange={(e) => set("type", e.target.value)}>
                <option value="">Not set</option>
                {[...new Set([...TYPES, edit.type].filter(Boolean))].map((t) => <option key={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="What it really is">
              <select className={d.select} value={edit.status} onChange={(e) => set("status", e.target.value)}>
                <option value="">To confirm</option>
                {[...new Set([...STATUSES, edit.status].filter(Boolean))].map((t) => <option key={t}>{t}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Description"><textarea className={d.textarea} rows={3} value={edit.description} onChange={(e) => set("description", e.target.value)} /></Field>
          <div className={d.field}><span className={d.label}>Stack</span><Chips label="Add a technology" value={edit.stack} onChange={(v) => set("stack", v)} /></div>
          <div className={d.field}>
            <span className={d.label}>Members who worked on it</span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {data.members.map((m) => {
                const on = edit.members.includes(m.id);
                return (
                  <button key={m.id} type="button" className={d.toggle} aria-pressed={on} onClick={() => set("members", on ? edit.members.filter((x) => x !== m.id) : [...edit.members, m.id])}>
                    {on && <svg className={d.check} viewBox="0 0 11 9" fill="none" stroke="var(--orange)" strokeWidth="1.8"><path d="m1 5 3 3 6-6.5" /></svg>}
                    {m.short_name || m.name.split(" ")[0]}
                  </button>
                );
              })}
            </div>
          </div>
          <Field label="Live link (optional)"><input className={d.input} type="url" placeholder="https://" value={edit.link ?? ""} onChange={(e) => set("link", e.target.value || null)} /></Field>
          <details>
            <summary className={d.label} style={{ cursor: "pointer", padding: "10px 0" }}>Case study: overview, challenge, solution, role</summary>
            <div style={{ display: "flex", flexDirection: "column", gap: 14, paddingTop: 8 }}>
              {(["overview", "challenge", "solution", "role"] as const).map((k) => (
                <Field key={k} label={k[0].toUpperCase() + k.slice(1)}><textarea className={d.textarea} rows={2} value={edit[k] ?? ""} onChange={(e) => set(k, e.target.value)} /></Field>
              ))}
            </div>
          </details>
          {error && <p className={d.danger} role="alert">{error} Your edits are still here.</p>}
          <div className={d.drawerFoot}>
            {edit.id ? (
              <button
                type="button"
                className={`${d.textBtn} ${d.danger}`}
                onClick={async () => {
                  if (!(await ask({ title: `Delete ${edit.name}?`, body: "It disappears from natynext.com and the dashboard. This cannot be undone.", yes: "Delete project", danger: true }))) return;
                  try { await api("/api/projects", "DELETE", { id: edit.id }); setEdit(null); await reload(); } catch (e) { setError(e instanceof Error ? e.message : "Could not delete."); }
                }}
              >
                Delete project
              </button>
            ) : <span />}
            <button type="button" className="btn btn-outline btn-sm" onClick={close}>Cancel</button>
            <button type="button" className="btn btn-primary btn-sm" disabled={busy || !edit.name.trim()} onClick={save}>{busy ? "Saving…" : "Save changes"}</button>
          </div>
        </aside>
      )}
      {dialog}
    </div>
  );
}
