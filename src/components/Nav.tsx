"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import s from "./site.module.css";

const LINKS = [
  ["/#pricing", "Pricing"],
  ["/works", "Work"],
  ["/#team", "Team"],
  ["/#faq", "FAQ"],
] as const;

export function Logo({ small = false }: { small?: boolean }) {
  return <Image src="/brand/naty-wordmark.png" alt="NATY" width={small ? 54 : 66} height={small ? 20 : 24} priority={!small} />;
}

export default function Nav() {
  const menu = useRef<HTMLDialogElement>(null);
  const close = () => menu.current?.close();
  return (
    <header className={s.nav}>
      <div className={`wrap ${s.navRow}`}>
        <Link href="/" aria-label="NATY home" className={s.navLogo}><Logo /></Link>
        <nav aria-label="Main" className={s.navLinks}>
          {LINKS.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
        </nav>
        <div className={s.navRight}>
          <Link href="/contact" className={`btn btn-primary btn-sm ${s.navCta}`}>Get a quote</Link>
          <button type="button" className={`btn btn-outline btn-sm ${s.menuBtn}`} onClick={() => menu.current?.showModal()}>Menu</button>
        </div>
      </div>
      {/* native modal dialog: traps focus, Escape closes */}
      <dialog ref={menu} className={s.menu} aria-label="Menu">
        <div className={s.menuTop}>
          <Logo />
          <button type="button" className="btn btn-outline btn-sm" onClick={close}>Close</button>
        </div>
        <nav aria-label="Main" className={s.menuLinks}>
          {LINKS.map(([href, label]) => <Link key={href} href={href} onClick={close}>{label}</Link>)}
        </nav>
        <Link href="/contact" className="btn btn-primary" onClick={close}>Get a project quote</Link>
      </dialog>
    </header>
  );
}
