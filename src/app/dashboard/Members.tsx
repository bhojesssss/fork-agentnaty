"use client";
import Image from "next/image";
import { useState } from "react";
import { initials, type Member } from "@/lib/content";
import type { Ctx } from "./Dashboard";
import d from "./dash.module.css";
import { api, Chips, Empty, Field, useConfirm } from "./ui";

const blank = (): Member => ({ id: -1, name: "", short_name: "", role: "", bio: "", tags: [], github: "", linkedin: "", cv: null, portfolio: null, photo_url: null });
const links = (m: Member) => [m.github && "GitHub", m.linkedin && "LinkedIn", m.cv && "CV", m.portfolio && "Portfolio"].filter(Boolean).join(" · ");

export default function Members({ data, reload, sample }: Ctx) {
  const [edit, setEdit] = useState<Member | null>(null);
  const [orig, setOrig] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { ask, dialog } = useConfirm();

  const open = (m: Member) => { setEdit(m); setOrig(JSON.stringify(m)); setError(""); };
  const isNew = edit?.id === -1;
  const close = async () => {
    if (edit && JSON.stringify(edit) !== orig && !(await ask({ title: "Discard unsaved changes?", body: "You edited this profile. Closing the panel now loses those edits.", yes: "Discard", danger: false }))) return;
    setEdit(null);
  };
  const set = <K extends keyof Member>(k: K, v: Member[K]) => setEdit((e) => (e ? { ...e, [k]: v } : e));

  const save = async () => {
    if (!edit) return;
    setBusy(true); setError("");
    const { id, ...rest } = edit;
    try { const m = await api<Member>("/api/members", "POST", isNew ? rest : { id, ...rest }); await reload(); open(m); }
    catch (e) { setError(e instanceof Error ? e.message : "Changes not saved."); }
    finally { setBusy(false); }
  };

  const uploadPhoto = async (file?: File) => {
    if (!file) return;
    const fd = new FormData(); fd.set("bucket", "member-photos"); fd.set("file", file);
    try { set("photo_url", (await api<{ url: string }>("/api/upload", "POST", fd)).url); }
    catch (e) { setError(e instanceof Error ? e.message : "Upload failed."); }
  };

  return (
    <div className={d.split} style={edit ? undefined : { gridTemplateColumns: "1fr" }}>
      <section className={d.splitMain} aria-label="Members">
        <div className={d.header}>
          <h1 className={d.h1}>Members</h1>
          {sample && <span className={d.sample}>Sample data</span>}
          <span className={d.note}>Shown on the Team section of natynext.com</span>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => open(blank())}>Add member</button>
        </div>
        {data.members.length === 0 ? (
          <Empty title="No members yet" body="Add the team so the Team section on natynext.com has people to show." action={<button type="button" className="btn btn-primary btn-sm" onClick={() => open(blank())}>Add member</button>} />
        ) : (
          <div className={d.list}>
            {data.members.map((m) => (
              <button key={m.id} type="button" className={d.listRow} aria-current={edit?.id === m.id} onClick={() => open(m)} style={{ gridTemplateColumns: "40px 1fr auto" }}>
                <span className={d.avatar}>{m.photo_url ? <Image src={m.photo_url} alt="" fill sizes="40px" /> : initials(m.name)}</span>
                <span style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
                  <span style={{ fontWeight: 600 }}>{m.name}</span>
                  <span className={d.muted}>{m.role || "Role to add"}</span>
                </span>
                <span className={d.faint}>{links(m) || "No links yet"}</span>
              </button>
            ))}
          </div>
        )}
      </section>

      {edit && (
        <aside className={d.drawer} aria-label={isNew ? "New member" : "Edit member"} onKeyDown={(e) => { if (e.key === "Escape") close(); }}>
          <div className={d.drawerHead}>
            <h2 className={d.drawerTitle}>{isNew ? "New member" : "Edit member"}</h2>
            <button type="button" className={d.textBtn} onClick={close}>Close</button>
          </div>
          <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
            <span className={d.avatar} style={{ width: 72, height: 72, fontSize: 24 }}>{edit.photo_url ? <Image src={edit.photo_url} alt="" fill sizes="72px" /> : initials(edit.name || "?")}</span>
            <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <label className={d.textBtn}>
                {edit.photo_url ? "Replace photo" : "Upload photo"}
                <input type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => uploadPhoto(e.target.files?.[0])} />
              </label>
              <span className={d.faint}>Square JPG or PNG. Until then the site shows initials.</span>
            </span>
          </div>
          <div className={d.row} style={{ gridTemplateColumns: "2fr 1fr" }}>
            <Field label="Full name"><input className={d.input} value={edit.name} onChange={(e) => set("name", e.target.value)} /></Field>
            <Field label="Short name"><input className={d.input} value={edit.short_name} onChange={(e) => set("short_name", e.target.value)} /></Field>
          </div>
          <Field label="Role"><input className={d.input} value={edit.role} placeholder="e.g. Backend, databases" onChange={(e) => set("role", e.target.value)} /></Field>
          <Field label="Bio"><textarea className={d.textarea} rows={4} value={edit.bio} onChange={(e) => set("bio", e.target.value)} /></Field>
          <div className={d.field}><span className={d.label}>Skills</span><Chips label="Add a skill" value={edit.tags} onChange={(v) => set("tags", v)} /></div>
          <div className={d.row}>
            <Field label="GitHub"><input className={d.input} placeholder="github.com/" value={edit.github} onChange={(e) => set("github", e.target.value)} /></Field>
            <Field label="LinkedIn"><input className={d.input} placeholder="linkedin.com/in/" value={edit.linkedin} onChange={(e) => set("linkedin", e.target.value)} /></Field>
          </div>
          <div className={d.row}>
            <Field label="CV link"><input className={d.input} placeholder="https://" value={edit.cv ?? ""} onChange={(e) => set("cv", e.target.value || null)} /></Field>
            <Field label="Portfolio"><input className={d.input} placeholder="https://" value={edit.portfolio ?? ""} onChange={(e) => set("portfolio", e.target.value || null)} /></Field>
          </div>
          {error && <p className={d.danger} role="alert">{error} Your edits are still here.</p>}
          <div className={d.drawerFoot}>
            {!isNew ? (
              <button
                type="button"
                className={`${d.textBtn} ${d.danger}`}
                onClick={async () => {
                  if (!(await ask({ title: `Remove ${edit.name}?`, body: "Their profile leaves the Team section of natynext.com. Projects keep the work they were part of. This cannot be undone.", yes: "Remove member", danger: true }))) return;
                  try { await api("/api/members", "DELETE", { id: edit.id }); setEdit(null); await reload(); } catch (e) { setError(e instanceof Error ? e.message : "Could not remove."); }
                }}
              >
                Remove member
              </button>
            ) : <span />}
            <button type="button" className="btn btn-outline btn-sm" onClick={close}>Cancel</button>
            <button type="button" className="btn btn-primary btn-sm" disabled={busy || !edit.name.trim()} onClick={save}>{busy ? "Saving…" : isNew ? "Add member" : "Save changes"}</button>
          </div>
        </aside>
      )}
      {dialog}
    </div>
  );
}
