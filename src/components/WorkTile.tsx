import Image from "next/image";
import { projectMeta, type Project } from "@/lib/content";
import s from "./site.module.css";

export default function WorkTile({ p, wide = false }: { p: Project; wide?: boolean }) {
  const shot = (
    <div className={`${s.shot} ${p.preview_url ? "" : `${s.shotEmpty} to-supply`}`}>
      {p.preview_url ? (
        <Image src={p.preview_url} alt={`${p.name} screenshot`} fill sizes={wide ? "(max-width: 1100px) 100vw, 720px" : "(max-width: 900px) 100vw, 560px"} />
      ) : (
        "Screenshot to supply"
      )}
    </div>
  );
  const Title = p.link ? "a" : "span";
  return (
    <article className={`${s.tile} ${wide ? s.tileWide : ""}`}>
      {shot}
      <div className={s.tileText}>
        <h3 className={s.tileTitle}>
          <Title {...(p.link ? { href: p.link, target: "_blank", rel: "noopener noreferrer", className: "link" } : {})}>{p.name}</Title>
        </h3>
        {p.description ? <p>{p.description}</p> : <p className="dotted">Description to supply</p>}
        <p className="meta">{projectMeta(p)}</p>
      </div>
    </article>
  );
}
