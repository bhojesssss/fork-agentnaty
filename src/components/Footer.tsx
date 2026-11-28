import { CONTACT_EMAIL, INSTAGRAM, LINKEDIN } from "@/lib/content";
import { Logo } from "./Nav";
import s from "./site.module.css";

export default function Footer() {
  return (
    <footer className={s.footer}>
      <div className={`wrap ${s.footerRow}`}>
        <div className={s.footerLeft}>
          <Logo small />
          <span>© {2026} NATY, Jakarta</span>
        </div>
        <nav aria-label="Contact" className={s.footerLinks}>
          <a href={`mailto:${CONTACT_EMAIL}`}>Email</a>
          <a href={INSTAGRAM} rel="noopener noreferrer" target="_blank">Instagram</a>
          <a href={LINKEDIN} rel="noopener noreferrer" target="_blank">LinkedIn</a>
        </nav>
      </div>
    </footer>
  );
}
