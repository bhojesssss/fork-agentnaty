"use client";
import { useRef, useState } from "react";
import d from "./dash.module.css";

export class Unauthorized extends Error {}

/** JSON fetch for dashboard routes; throws the server's message, or Unauthorized on 401. */
export async function api<T = unknown>(path: string, method = "GET", body?: unknown): Promise<T> {
  const res = await fetch(path, {
    method,
    headers: body instanceof FormData || body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body instanceof FormData ? body : body === undefined ? undefined : JSON.stringify(body),
  });
  if (res.status === 401) throw new Unauthorized("Sign in again.");
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong.");
  return data as T;
}

export function Field({ label, aside, children }: { label: string; aside?: React.ReactNode; children: React.ReactNode }) {
  return (
    <label className={d.field}>
      <span className={d.label}>{label}{aside}</span>
      {children}
    </label>
  );
}

/** Promise-based confirm built on a native modal <dialog> (focus trap and Escape for free). */
export function useConfirm() {
  const ref = useRef<HTMLDialogElement>(null);
  const [opts, setOpts] = useState({ title: "", body: "", yes: "", danger: false });
  const resolver = useRef<(v: boolean) => void>(() => {});
  const ask = (o: typeof opts) => {
    setOpts(o);
    ref.current?.showModal();
    return new Promise<boolean>((r) => { resolver.current = r; });
  };
  const done = (v: boolean) => { ref.current?.close(); resolver.current(v); };
  const dialog = (
    <dialog ref={ref} className={d.dialog} onCancel={() => resolver.current(false)}>
      <h2>{opts.title}</h2>
      <p>{opts.body}</p>
      <div className={d.dialogActions}>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => done(false)} autoFocus>
          {opts.danger ? "Cancel" : "Keep editing"}
        </button>
        <button type="button" className={`btn btn-sm ${opts.danger ? "btn-danger" : "btn-outline"}`} onClick={() => done(true)}>{opts.yes}</button>
      </div>
    </dialog>
  );
  return { ask, dialog };
}

export function Chips({ value, onChange, label }: { value: string[]; onChange: (v: string[]) => void; label: string }) {
  const [text, setText] = useState("");
  const add = () => { const t = text.trim(); if (t && !value.includes(t)) onChange([...value, t]); setText(""); };
  return (
    <div className={d.chips}>
      {value.map((v) => (
        <span key={v} className={d.chip}>
          {v}
          <button type="button" aria-label={`Remove ${v}`} onClick={() => onChange(value.filter((x) => x !== v))}>×</button>
        </span>
      ))}
      <input
        className={d.chipInput}
        aria-label={label}
        placeholder="Add and press Enter"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }}
        onBlur={add}
      />
    </div>
  );
}

export type Kind = "inquiry" | "review" | "launch" | "due";
/** Drawn event-type markers: filled dot, ring, diamond, yellow square (see the calendar legend). */
export function Marker({ kind }: { kind: Kind }) {
  return (
    <svg className={d.mark} viewBox="0 0 8 8" aria-hidden="true">
      {kind === "inquiry" && <circle cx="4" cy="4" r="3.5" fill="#f5f5f7" />}
      {kind === "review" && <circle cx="4" cy="4" r="3" fill="none" stroke="#f5f5f7" strokeWidth="1.4" />}
      {kind === "launch" && <path d="M4 0 8 4 4 8 0 4Z" fill="#f5f5f7" />}
      {kind === "due" && <rect width="8" height="8" rx="1.5" fill="#e9ec3f" />}
    </svg>
  );
}

export function Empty({ title, body, action }: { title: string; body: string; action?: React.ReactNode }) {
  return (
    <div className={d.empty}>
      <p className={d.emptyTitle}>{title}</p>
      <p>{body}</p>
      {action}
    </div>
  );
}

export function ErrorBox({ title, error, retry }: { title: string; error: string; retry: () => void }) {
  return (
    <div className={d.errorBox} role="alert">
      <p className={d.emptyTitle}>{title}</p>
      <p className={d.muted}>{error} Nothing you typed was lost.</p>
      <button type="button" className="btn btn-outline btn-sm" onClick={retry}>Try again</button>
    </div>
  );
}

export const fmtIDR = (n: number) => "Rp" + Math.round(n).toLocaleString("id-ID");
export const fmtDay = (iso: string) => new Date(iso.length === 10 ? iso + "T00:00:00" : iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
export const localISO = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
