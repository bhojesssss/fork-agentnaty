"use client";
import { useMemo, useState } from "react";
import type { Ctx } from "./Dashboard";
import d from "./dash.module.css";
import { fmtIDR, localISO, Marker, type Kind } from "./ui";

type Ev = { kind: Kind; label: string; onOpen: () => void };
const DOW = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/**
 * The month itself is the overview: work on one calendar grid.
 * Traffic is not connected yet (no analytics provider chosen), so this ships the
 * "traffic not connected" state: events stay, visit bars wait for analytics.
 */
export default function Overview({ data, sample, go, openInquiry }: Ctx & { openInquiry: (id: string) => void }) {
  const today = localISO();
  const [month, setMonth] = useState(() => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), 1); });

  const events = useMemo(() => {
    const map = new Map<string, Ev[]>();
    const add = (day: string, e: Ev) => map.set(day, [...(map.get(day) ?? []), e]);
    for (const i of data.inquiries) add(localISO(new Date(i.created_at)), { kind: "inquiry", label: i.company || i.name, onOpen: () => openInquiry(i.id) });
    for (const v of data.invoices) if (v.status === "UNPAID" && v.due_date) add(v.due_date, { kind: "due", label: v.client || v.number, onOpen: () => go("invoices") });
    return map;
  }, [data, openInquiry, go]);

  // 6 weeks starting on the Monday on or before the 1st
  const start = new Date(month);
  start.setDate(1 - ((month.getDay() + 6) % 7));
  const days = Array.from({ length: 42 }, (_, i) => { const x = new Date(start); x.setDate(start.getDate() + i); return x; });

  const inMonth = (iso: string) => iso.startsWith(localISO(month).slice(0, 7));
  const monthInquiries = data.inquiries.filter((i) => inMonth(localISO(new Date(i.created_at)))).length;
  const unpaid = data.invoices.filter((v) => v.status === "UNPAID");
  const monthName = month.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  const shift = (n: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));

  const listDays = [...events.keys()].filter(inMonth).concat(inMonth(today) ? [today] : []).filter((x, i, a) => a.indexOf(x) === i).sort().reverse();

  return (
    <div className={d.overview}>
      <section className={d.calendarCol} aria-label="Calendar">
        <div className={d.header}>
          <h1 className={d.h1}>{monthName}</h1>
          {sample && <span className={d.sample}>Sample data until Supabase is connected</span>}
          <button type="button" className="btn btn-outline btn-sm" onClick={() => shift(-1)}>Previous</button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => { const t = new Date(); setMonth(new Date(t.getFullYear(), t.getMonth(), 1)); }}>Today</button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => shift(1)}>Next</button>
        </div>
        <div className={d.dowRow} aria-hidden="true">{DOW.map((x) => <span key={x} className={d.dow}>{x}</span>)}</div>
        <div className={d.grid}>
          {days.map((day) => {
            const iso = localISO(day);
            const evs = events.get(iso) ?? [];
            const out = day.getMonth() !== month.getMonth();
            return (
              <div key={iso} className={`${d.cell} ${out ? d.cellOut : ""} ${iso === today ? d.cellToday : ""}`} aria-label={day.toDateString()}>
                <span className={d.date} aria-current={iso === today ? "date" : undefined}>{day.getDate()}</span>
                {evs.slice(0, 3).map((e, i) => (
                  <button key={i} type="button" className={d.event} onClick={e.onOpen}>
                    <Marker kind={e.kind} />
                    <span><span className="visually-hidden">{e.kind === "due" ? "Invoice due: " : "Inquiry: "}</span>{e.label}</span>
                  </button>
                ))}
                {evs.length > 3 && <span className={d.faint}>+{evs.length - 3} more</span>}
              </div>
            );
          })}
        </div>
        <div className={d.legend} aria-hidden="true">
          <span><Marker kind="inquiry" /> Inquiry</span>
          <span><Marker kind="due" /> Invoice due</span>
        </div>
        {/* phones: the grid becomes a list of days with work, newest first */}
        <ul className={d.dayList} aria-label={`${monthName}, days with activity`}>
          {listDays.length === 0 && <li className={d.muted}>Nothing this month yet.</li>}
          {listDays.map((iso) => (
            <li key={iso} className={d.dayItem} data-today={iso === today}>
              <span>{new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric" })}</span>
              <span style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {(events.get(iso) ?? []).map((e, i) => (
                  <button key={i} type="button" className={d.event} onClick={e.onOpen}><Marker kind={e.kind} />{e.kind === "due" ? "Invoice due · " : "Inquiry · "}{e.label}</button>
                ))}
                {iso === today && !(events.get(iso) ?? []).length && <span className={d.faint}>Today</span>}
              </span>
            </li>
          ))}
        </ul>
      </section>
      <aside className={d.side} aria-label="This month">
        <div>
          <p className={d.kpiLabel}>Inquiries this month</p>
          <p className={d.kpi}><span className={d.kpiValue}>{monthInquiries}</span><span className={d.faint}>Visit rate needs analytics</span></p>
        </div>
        <div>
          <p className={d.kpiLabel}>Unpaid</p>
          <p className={d.kpi}>
            <span className={d.kpiValue} style={{ color: "var(--unpaid)" }}>{fmtIDR(unpaid.reduce((a, v) => a + v.total, 0))}</span>
            <button type="button" className={d.textBtn} onClick={() => go("invoices")}>{unpaid.length} invoice{unpaid.length === 1 ? "" : "s"}</button>
          </p>
        </div>
        <div className={d.connect}>
          <p className={d.emptyTitle}>Traffic is not connected</p>
          <p>
            Once an analytics provider is chosen, each day gets a visits bar and this column shows visits, top pages and where
            visitors come from. Inquiries and invoices already come from the dashboard’s own data.
          </p>
        </div>
      </aside>
    </div>
  );
}
