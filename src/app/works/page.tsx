import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import WorkTile from "@/components/WorkTile";
import s from "@/components/site.module.css";
import { publicProjects } from "@/lib/public";

export const metadata: Metadata = {
  title: "Work",
  description: "Websites and web apps NATY has designed and built, each labelled by what it really is: client project, competition build or concept.",
};

export default async function Works() {
  const projects = await publicProjects();
  return (
    <>
      <Nav />
      <main>
        <section className={s.hero}>
          <div className="wrap">
            <h1 className="display">Work.</h1>
            <p className="lead">
              Everything we have designed and built, labelled by what it really is: client work, competition builds and our own
              projects.
            </p>
          </div>
        </section>
        <section className="wrap" aria-label="Projects" style={{ paddingBottom: "var(--section)" }}>
          <div className={s.tileRow} style={{ marginTop: 0 }}>
            {projects.map((p) => <WorkTile key={p.id} p={p} />)}
          </div>
        </section>
        <section className={s.closing} aria-labelledby="closing-title">
          <div className="wrap">
            <h2 id="closing-title">Yours could<br />be next.</h2>
            <p className="lead">Send the project form with what you need and a rough budget, and we’ll take it from there.</p>
            <div className={s.ctas}>
              <Link href="/contact" className="btn btn-primary">Get a project quote</Link>
              <Link href="/#pricing" className="link">See pricing</Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
