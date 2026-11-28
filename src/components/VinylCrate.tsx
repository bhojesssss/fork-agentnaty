"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { initials, type Member } from "@/lib/content";
import v from "./vinyl.module.css";

// The team as a crate of records: stacked until clicked, then spread into a row;
// picking one pulls it to the centre with its record sliding out, neighbours blurred either side (click them to flip).
export default function VinylCrate({ members }: { members: Member[] }) {
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [spread, setSpread] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const n = members.length;
  const open = active !== null;

  useEffect(() => { if (open) panel.current?.focus(); }, [open]);

  const go = (d: number) => setActive((a) => (a === null ? a : (a + d + n) % n));
  const close = () => {
    const i = active;
    setActive(null);
    // hand focus back to the sleeve that was opened
    requestAnimationFrame(() => root.current?.querySelectorAll<HTMLButtonElement>(`.${v.sleeveBtn}`)[i ?? 0]?.focus());
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault(); // the arrows flip records, not scroll the page
      go(e.key === "ArrowLeft" ? -1 : 1);
    }
  };

  if (!open) {
    return (
      <div ref={root} className={v.crate} data-spread={spread || undefined}>
        <ul className={v.row} style={{ "--n": n } as CSSProperties}>
          {members.map((m, i) => {
            // stacked, only the top record is a control: it opens the crate
            const buried = !spread && i > 0;
            return (
              <li key={m.id} className={v.slot} style={{ "--i": i } as CSSProperties} aria-hidden={buried || undefined}>
                <span className={`${v.vinyl} ${v.peek}`} aria-hidden="true"><Disc m={m} size="120px" /></span>
                <button
                  type="button"
                  className={v.sleeveBtn}
                  tabIndex={buried ? -1 : undefined}
                  onClick={() => (spread ? setActive(i) : setSpread(true))}
                  aria-label={spread ? `${m.name}, ${m.role}. Show details` : `Open the crate: ${n} team members`}
                >
                  <Cover m={m} i={i} />
                </button>
              </li>
            );
          })}
        </ul>
        {!spread && <p className={v.hint}>Click the crate to meet the team</p>}
      </div>
    );
  }

  const cur = members[active];
  const prev = (active - 1 + n) % n;
  const next = (active + 1) % n;
  return (
    <div ref={root} className={v.crate} data-spread="">
      <div ref={panel} tabIndex={-1} className={v.focus} role="region" aria-label={`Team member ${active + 1} of ${n}`} onKeyDown={onKey}>
        <div className={v.carousel}>
          {n > 1 && (
            <button type="button" className={v.side} onClick={() => go(-1)} aria-label={`Previous: ${members[prev].name}`}>
              <Cover m={members[prev]} i={prev} />
            </button>
          )}
          <div className={v.stage} key={cur.id}>
            <span className={`${v.vinyl} ${v.out}`} aria-hidden="true"><Disc m={cur} size="240px" spin /></span>
            <article className={v.sleeve} aria-live="polite">
              <Details m={cur} i={active} n={n} />
            </article>
          </div>
          {n > 1 && (
            <button type="button" className={v.side} onClick={() => go(1)} aria-label={`Next: ${members[next].name}`}>
              <Cover m={members[next]} i={next} />
            </button>
          )}
        </div>
        <div className={v.controls}>
          <button type="button" className="btn btn-outline btn-sm" onClick={close}>All members</button>
        </div>
      </div>
    </div>
  );
}

const vol = (i: number) => `NATY · Vol. ${String(i + 1).padStart(2, "0")}`;

function Cover({ m, i }: { m: Member; i: number }) {
  return (
    <span className={v.cover} data-v={i % 3}>
      <span className={v.vol}>{vol(i)}</span>
      <span className={v.big}>{initials(m.name)}</span>
      <span className={v.cname}>{m.short_name || m.name}</span>
    </span>
  );
}

function Disc({ m, size, spin }: { m: Member; size: string; spin?: boolean }) {
  return (
    <span className={v.disc} data-spin={spin || undefined}>
      <span className={v.label}>
        {m.photo_url ? <Image src={m.photo_url} alt="" fill sizes={size} /> : initials(m.name)}
      </span>
    </span>
  );
}

// Links come from the dashboard, so only plain web links get rendered.
const safe = (u: string | null) => (u && /^https?:\/\//i.test(u) ? u : null);

function Details({ m, i, n }: { m: Member; i: number; n: number }) {
  const links = ([["GitHub", m.github], ["LinkedIn", m.linkedin], ["Portfolio", m.portfolio], ["CV", m.cv]] as const)
    .map(([label, u]) => [label, safe(u)] as const)
    .filter(([, u]) => u);
  return (
    <>
      <p className={v.vol}>{vol(i)}<span>{i + 1} / {n}</span></p>
      <h3 className={v.dname}>{m.name}</h3>
      <p className={v.drole}>{m.role}</p>
      {m.bio && <p className={v.bio}>{m.bio}</p>}
      {m.tags.length > 0 && <ul className={v.tags}>{m.tags.map((t) => <li key={t}>{t}</li>)}</ul>}
      {links.length > 0 && (
        <p className={v.links}>
          {links.map(([label, u]) => <a key={label} href={u!} target="_blank" rel="noopener noreferrer">{label}</a>)}
        </p>
      )}
    </>
  );
}
