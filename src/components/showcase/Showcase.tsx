"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { PLANS } from "@/lib/content";
import s from "./showcase.module.css";

// Scroll (or, when not pinned, time) drives one progress value p in 0..1. Everything below is a slice of p.
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const out = (t: number) => 1 - (1 - t) ** 3;
const panel = (p: number, a: number, b: number, c: number, d: number) => (out(seg(p, a, b)) * (1 - seg(p, c, d))).toFixed(3);

function varsAt(p: number, yaw: number) {
  // the lid opens at the camera's pace: an upright lid seen from high above would rise under the nav
  const open = ease(seg(p, 0, 0.5));
  const lid = -89.5 + open * 101.5;
  const cam = -(52 - open * 40);
  // the screen faces the viewer only once lid + camera tilt passes -90°; the lid angle alone flipped too early
  const front = lid + cam > -90;
  return {
    "--lid": `${lid}deg`,
    "--front": front ? "1" : "0",
    "--back": front ? "0" : "1",
    "--cam": `${cam}deg`,
    "--yaw": `${yaw}deg`,
    "--lift": (ease(seg(p, 0, 0.5)) * 0.2).toFixed(3),
    "--on": out(seg(p, 0.3, 0.36)).toFixed(3),
    // the order flow: stepper, then three panels that cross-fade (in over a..b, out over c..d)
    "--s1": out(seg(p, 0.35, 0.38)).toFixed(3),
    "--s2": out(seg(p, 0.51, 0.54)).toFixed(3),
    "--s3": out(seg(p, 0.65, 0.68)).toFixed(3),
    "--s4": out(seg(p, 0.75, 0.77)).toFixed(3),
    "--pa": panel(p, 0.34, 0.38, 0.49, 0.52),
    "--cur": ease(seg(p, 0.38, 0.45)).toFixed(3),
    "--sel": out(seg(p, 0.45, 0.47)).toFixed(3),
    "--pb": panel(p, 0.51, 0.54, 0.63, 0.66),
    "--a0": out(seg(p, 0.55, 0.57)).toFixed(3),
    "--a1": out(seg(p, 0.57, 0.59)).toFixed(3),
    "--a2": out(seg(p, 0.59, 0.61)).toFixed(3),
    "--pc": panel(p, 0.65, 0.68, 0.76, 0.78),
    "--m0": out(seg(p, 0.68, 0.7)).toFixed(3),
    "--m1": out(seg(p, 0.71, 0.73)).toFixed(3),
    "--wipe": ease(seg(p, 0.76, 0.8)).toFixed(3),
    // then the site builds, fast
    "--nav": out(seg(p, 0.78, 0.8)).toFixed(3),
    "--hero": ease(seg(p, 0.8, 0.83)).toFixed(3),
    "--t1": seg(p, 0.82, 0.84).toFixed(3),
    "--t2": seg(p, 0.84, 0.855).toFixed(3),
    "--lead": out(seg(p, 0.85, 0.865)).toFixed(3),
    "--sun": out(seg(p, 0.855, 0.88)).toFixed(3),
    "--c0": out(seg(p, 0.87, 0.89)).toFixed(3),
    "--c1": out(seg(p, 0.88, 0.9)).toFixed(3),
    "--c2": out(seg(p, 0.89, 0.91)).toFixed(3),
    "--live": out(seg(p, 0.91, 0.94)).toFixed(3),
    "--phone": out(seg(p, 0.92, 0.97)).toFixed(3),
    "--note": out(seg(p, 0.96, 0.99)).toFixed(3),
  } as Record<string, string>;
}

const DISHES = [
  { name: "Kopi Susu Senja", price: "Rp 28k", tone: "#C98A3D" },
  { name: "Es Kopi Aren", price: "Rp 26k", tone: "#7A4E2B" },
  { name: "Pandan Latte", price: "Rp 32k", tone: "#8FAE8B" },
];
const KEY_ROWS = [14, 14, 13, 12, 9];

function Cup() {
  return (
    <svg viewBox="0 0 40 30" aria-hidden="true">
      <ellipse cx="20" cy="25" rx="15" ry="3.2" fill="#F6F4EF" opacity=".85" />
      <path d="M8 6h22l-2.4 15.5a3 3 0 0 1-3 2.5H13.4a3 3 0 0 1-3-2.5Z" fill="#F6F4EF" />
      <path d="M29.6 9.5c5 0 5 7.5-.8 7.5" fill="none" stroke="#F6F4EF" strokeWidth="2" />
    </svg>
  );
}

function Sunset({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 200 110" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="sx-sun" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F6B85C" />
          <stop offset="1" stopColor="#E0832B" />
        </linearGradient>
      </defs>
      <g className={s.sun}>
        <circle cx="130" cy="86" r="40" fill="url(#sx-sun)" />
        {[66, 74, 81, 87].map((y, i) => <rect key={y} x="86" y={y} width="90" height={1.6 + i * 0.9} fill="#12463F" />)}
      </g>
      <path d="M0 110V92c30-8 60 4 95-2s70-10 105-4v24Z" fill="#0C3530" />
    </svg>
  );
}

function Site() {
  return (
    <div className={s.site}>
      <div className={s.bar}>
        <i /><i /><i />
        <span className={s.url}><b className={s.lock} />kopisenja.id</span>
      </div>
      <div className={s.nav}>
        <span className={s.logo}><b />Kopi Senja</span>
        <span className={s.links}><span>Menu</span><span>Visit</span><span>Story</span></span>
        <span className={s.navBtn}>Book a table</span>
      </div>
      <div className={s.hero}>
        <div className={s.heroText}>
          <p className={s.h1}><span className={s.t1}>Coffee till</span><span className={s.t2}>sunset.</span></p>
          <p className={s.lead}>Single-origin coffee in Kemang, open until the sun goes down.</p>
          <span className={s.cta}>Book a table</span>
        </div>
        <Sunset className={s.art} />
      </div>
      <div className={s.menu}>
        <p className={s.h2}>On the menu <span>See all →</span></p>
        <div className={s.cards}>
          {DISHES.map((d, i) => (
            <div key={d.name} className={s.card} style={{ ["--c" as string]: `var(--c${i})` }}>
              <div className={s.pic} style={{ background: d.tone }}><Cup /></div>
              <p className={s.dish}>{d.name}</p>
              <p className={s.price}>{d.price}</p>
            </div>
          ))}
        </div>
      </div>
      <div className={s.toast}><b />Live on kopisenja.id</div>
    </div>
  );
}

// style={alias("--v", "--pa")} lets a shared class read its own timeline variable as --v
const alias = (name: string, from: string) => ({ [name]: `var(${from})` }) as CSSProperties;

// The NATY order flow that plays before the site builds: plan, design approval, chat. Laid out at 1000px like the site.
function Order() {
  return (
    <div className={s.order}>
      <div className={s.obar}><i /><i /><i /><span className={s.ourl}>natynext.com</span></div>
      <div className={s.ohead}>
        <span className={s.ologo}>NATY</span>
        <ol className={s.steps}>
          {["Plan", "Design", "Build", "Live"].map((t, i) => <li key={t} style={alias("--s", `--s${i + 1}`)}>{t}</li>)}
        </ol>
        <span className={s.ouser}>Client portal</span>
      </div>
      <div className={s.panels}>
        <div className={s.panel} style={alias("--v", "--pa")}>
          <p className={s.otitle}>Pick a plan.<span>Price first, before we even talk.</span></p>
          <div className={s.plans}>
            {PLANS.map((pl, i) => (
              <div key={pl.id} className={s.plan} data-sel={i === 0 || undefined}>
                {i === 0 && <span className={s.selTag}>Selected</span>}
                <b>{pl.name}</b>
                <small>{pl.for}</small>
                <strong>{pl.price}</strong>
              </div>
            ))}
          </div>
          <svg className={s.cursor} viewBox="0 0 24 24"><path d="M4 2l16 9.5-7 1.5 4 7.5-3 1.5-4-7.5L4 19Z" fill="#fff" stroke="#111" strokeWidth="1.4" strokeLinejoin="round" /></svg>
        </div>
        <div className={s.panel} style={alias("--v", "--pb")}>
          <p className={s.otitle}>Approve every page.<span>Nothing gets coded until you say yes in Figma.</span></p>
          <div className={s.pages}>
            {["Home", "Menu", "Contact"].map((t, i) => (
              <div key={t} className={s.page}>
                <div className={s.frame}><i style={{ width: "55%" }} /><i style={{ width: "85%" }} /><b /><i style={{ width: "40%" }} /></div>
                <div className={s.pageFoot}>{t}<span className={s.ok} style={alias("--a", `--a${i}`)}>✓ Approved</span></div>
              </div>
            ))}
          </div>
        </div>
        <div className={s.panel} style={alias("--v", "--pc")}>
          <p className={s.otitle}>Talk to the people building it.<span>No account managers in between.</span></p>
          <div className={s.chat}>
            <div className={s.msg} style={alias("--m", "--m0")}>
              <span className={s.av}>N</span>
              <p className={s.bubble}><small>NATY team</small>Homepage is up on staging. Have a look.<span className={s.olink}>staging.kopisenja.id</span></p>
            </div>
            <div className={`${s.msg} ${s.me}`} style={alias("--m", "--m1")}>
              <span className={s.av}>K</span>
              <p className={s.bubble}><small>Kopi Senja</small>Love it. Ship it!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Y2K die-cut stickers on the back of the lid (white border = the die-cut). Position, size and tilt are % of the lid.
function Stickers() {
  const cut = { stroke: "#fff", strokeWidth: 6, paintOrder: "stroke" } as const;
  return (
    <div className={s.stickers}>
      <svg viewBox="0 0 100 100" style={{ left: "7%", top: "9%", width: "12%", rotate: "-12deg" }}>
        <defs>
          <linearGradient id="stk-chrome" x1="0" y1="0" x2="0.3" y2="1">
            <stop offset="0" stopColor="#fff" /><stop offset=".45" stopColor="#dcdee2" /><stop offset=".55" stopColor="#9a9da3" />
            <stop offset=".72" stopColor="#eceef0" /><stop offset="1" stopColor="#b9bcc2" />
          </linearGradient>
        </defs>
        <path d="M50 4C54 38 62 46 96 50 62 54 54 62 50 96 46 62 38 54 4 50 38 46 46 38 50 4Z" fill="url(#stk-chrome)" {...cut} />
      </svg>
      <svg viewBox="0 0 100 100" style={{ left: "76%", top: "7%", width: "11%", rotate: "10deg" }}>
        <circle cx="50" cy="50" r="44" fill="#111" {...cut} />
        <ellipse cx="36" cy="40" rx="5" ry="9" fill="#fff" /><ellipse cx="64" cy="40" rx="5" ry="9" fill="#fff" />
        <path d="M27 58c10 18 36 18 46 0" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      </svg>
      <svg viewBox="0 0 100 100" style={{ left: "10%", top: "60%", width: "14%", rotate: "8deg" }}>
        <g fill="#111" {...cut}>
          <ellipse cx="32" cy="36" rx="24" ry="18" transform="rotate(-25 32 36)" />
          <ellipse cx="68" cy="36" rx="24" ry="18" transform="rotate(25 68 36)" />
          <ellipse cx="36" cy="66" rx="16" ry="13" transform="rotate(20 36 66)" />
          <ellipse cx="64" cy="66" rx="16" ry="13" transform="rotate(-20 64 66)" />
        </g>
        <circle cx="31" cy="36" r="7" fill="url(#stk-chrome)" /><circle cx="69" cy="36" r="7" fill="url(#stk-chrome)" />
        <rect x="47" y="26" width="6" height="52" rx="3" fill="#fff" />
      </svg>
      <svg viewBox="0 0 100 100" style={{ left: "35%", top: "74%", width: "8%", rotate: "-14deg" }}>
        <path d="M50 88C20 66 6 50 6 32 6 18 17 8 30 8c9 0 16 5 20 12 4-7 11-12 20-12 13 0 24 10 24 24 0 18-14 34-44 56Z" fill="url(#stk-chrome)" {...cut} />
      </svg>
      <svg viewBox="0 0 200 50" style={{ left: "58%", top: "74%", width: "26%", rotate: "-5deg" }}>
        <rect x="3" y="3" width="194" height="44" rx="22" fill="#111" {...cut} />
        <text x="100" y="31" textAnchor="middle" fontSize="17" fontWeight="800" letterSpacing="1.5" fill="#fff">BUILT IN THE OPEN</text>
      </svg>
      <svg viewBox="0 0 100 100" style={{ left: "84%", top: "42%", width: "9%", rotate: "14deg" }}>
        <rect x="6" y="6" width="88" height="88" rx="18" fill="#f5f5f7" stroke="#111" strokeWidth="5" />
        <text x="50" y="62" textAnchor="middle" fontSize="34" fontWeight="800" fill="#111">&lt;/&gt;</text>
      </svg>
    </div>
  );
}

// The phone's lock screen, where the launch message lands. Laid out at 300px.
function Notice() {
  return (
    <div className={s.notice}>
      <p className={s.ntime}>9:41</p>
      <p className={s.ndate}>Launch day</p>
      <div className={s.ncard}>
        <p className={s.nhead}><b>N</b>NATY<span>now</span></p>
        <p><strong>Your site is live</strong>kopisenja.id is up and running. Have a look.</p>
      </div>
    </div>
  );
}

export default function Showcase() {
  const outer = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const replay = useRef<() => void>(() => {});

  useEffect(() => {
    const root = outer.current, stage = scene.current;
    if (!root || !stage) return;
    const pinned = matchMedia("(min-width: 901px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)");
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let p = 1, target = 1, yaw = 0, yawTarget = 0, frame = 0, clock = -1, last = 0;

    const write = () => {
      for (const [k, v] of Object.entries(varsAt(p, yaw))) stage.style.setProperty(k, v);
    };
    const tick = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
      last = now;
      if (clock >= 0) { clock += dt; target = clamp(clock / 10); if (target >= 1) clock = -1; }
      p += (target - p) * (1 - Math.exp(-dt / (clock >= 0 ? 0.0001 : 0.12)));
      yaw += (yawTarget - yaw) * (1 - Math.exp(-dt / 0.35));
      if (Math.abs(target - p) < 1e-4) p = target;
      write();
      frame = Math.abs(target - p) > 1e-4 || Math.abs(yawTarget - yaw) > 0.01 || clock >= 0 ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => { if (!frame) { last = 0; frame = requestAnimationFrame(tick); } };

    const fromScroll = () => {
      if (!pinned.matches) return;
      const r = root.getBoundingClientRect();
      const travel = root.offsetHeight - innerHeight;
      target = clamp(-r.top / (travel * 0.92));
      kick();
    };
    const play = () => { if (still.matches) return; p = 0; target = 0; clock = 0; kick(); };
    replay.current = () => { if (!pinned.matches) play(); };

    const io = new IntersectionObserver((entries) => {
      const e = entries[entries.length - 1];
      if (e.isIntersecting && !pinned.matches && !still.matches && p === 1 && clock < 0 && !root.dataset.played) {
        root.dataset.played = "";
        play();
      }
    }, { threshold: 0.35 });
    io.observe(stage);

    const onMove = (e: PointerEvent) => {
      if (still.matches || e.pointerType !== "mouse") return;
      yawTarget = ((e.clientX / innerWidth) - 0.5) * -10;
      kick();
    };
    // the sites are laid out at a fixed width and scaled to the glass, so small screens keep the same proportions
    const glass: [HTMLElement | null, number][] = [[stage.querySelector(`.${s.screen}`), 1000], [stage.querySelector(`.${s.phoneScreen}`), 300]];
    const ro = new ResizeObserver(() => glass.forEach(([el, w]) => el?.style.setProperty("--k", String(el.clientWidth / w))));
    glass.forEach(([el]) => el && ro.observe(el));
    const setup = () => { if (pinned.matches) { target = 0; p = 0; fromScroll(); } else { target = 1; p = 1; } write(); };
    setup();
    addEventListener("scroll", fromScroll, { passive: true });
    addEventListener("pointermove", onMove, { passive: true });
    pinned.addEventListener("change", setup);
    return () => {
      removeEventListener("scroll", fromScroll);
      removeEventListener("pointermove", onMove);
      pinned.removeEventListener("change", setup);
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className={s.outer} ref={outer}>
      <div className={s.sticky}>
        <div className={s.scene} ref={scene} onClick={() => replay.current()} aria-hidden="true">
          <div className={s.glow} />
          <div className={s.rig}>
            <div className={s.base}>
              <div className={s.shadow} />
              <div className={s.deck}>
                <div className={s.keys}>
                  {KEY_ROWS.map((n, r) => (
                    <div key={r} className={s.row} data-row={r}>{Array.from({ length: n }, (_, i) => <i key={i} />)}</div>
                  ))}
                </div>
                <div className={s.pad} />
                <div className={s.spill} />
              </div>
              <div className={s.edge}><i /></div>
            </div>
            <div className={s.lid}>
              <div className={s.lidFront}>
                <div className={s.screen}><Site /><Order /><div className={s.screenOff} /></div>
                <span className={s.cam} />
              </div>
              <div className={s.lidBack}><span className={s.mark}>NATY</span><Stickers /></div>
            </div>
          </div>
          <div className={s.phone}>
            <div className={s.phoneScreen}><Notice /><span className={s.island} /></div>
          </div>
        </div>
        <p className="visually-hidden">
          How ordering from NATY works, shown on a laptop: you pick a plan with the price up front, approve each page design,
          chat with the team building it, and then the example site, Kopi Senja, builds and goes live. A phone shows the
          launch message.
        </p>
      </div>
    </div>
  );
}
