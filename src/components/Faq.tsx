import { FAQ } from "@/lib/content";
import s from "./site.module.css";

// Native <details>: keyboard and screen readers work without any script.
export default function Faq() {
  return (
    <div className={s.faq}>
      {FAQ.map((f, i) => (
        <details key={f.q} className={s.faqRow} open={i === 0}>
          <summary className={s.faqQ}>
            {f.q}
            <span className={s.faqIcon} aria-hidden="true" />
          </summary>
          <p className={s.faqA}>{f.a}</p>
          {f.toSupply && <p className={`${s.faqA} meta dotted`}>{f.toSupply}</p>}
        </details>
      ))}
    </div>
  );
}
