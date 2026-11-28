import Link from "next/link";
import Faq from "@/components/Faq";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import WorkTile from "@/components/WorkTile";
import Showcase from "@/components/showcase/Showcase";
import s from "@/components/site.module.css";
import { CONTACT_EMAIL, PLANS } from "@/lib/content";
import { publicMembers, publicProjects } from "@/lib/public";
import { LiquidChrome } from "@/components/LiquidChrome";
import VinylCrate from "@/components/VinylCrate";

// 16px taller than its box on both ends, so the 9px float never drags the canvas edge (and the cut blob) into view
const FLOAT_BLEED = { top: "-16px", height: "calc(100% + 32px)" };

export default async function Home() {
  const [projects, members] = await Promise.all([publicProjects(), publicMembers()]);
  const [first, ...rest] = projects;

  return (
    <>
      <Nav />
      <main>
        <div className={s.metalStage}>
        <div className={s.metal}><div className={s.metalPin}><LiquidChrome className={s.floatL} style={FLOAT_BLEED} /><LiquidChrome className={s.floatR} style={FLOAT_BLEED} /></div></div>
        <section className={s.hero}>
          <div className="wrap">
            <h1 className="display">Websites, built<br />in the open.</h1>
            <p className="lead">
              A six-person studio in Jakarta. You see the price first, approve every page in Figma, and talk directly to the
              people building your site.
            </p>
            <div className={s.ctas}>
              <Link href="/contact" className="btn btn-primary">Get a project quote</Link>
              <a href="#pricing" className="link">See pricing</a>
            </div>
            <p className={`meta ${s.priceNote}`}>Sites from Rp 1 Jt. Quotes in IDR or USD.</p>
          </div>
        </section>

        <Showcase />
        </div>

        <section id="pricing" className="section" aria-labelledby="pricing-title">
          <div className="wrap">
            <div className={s.center}>
              <h2 id="pricing-title" className="headline">Know the price<br />before we talk.</h2>
            </div>
            <div className={s.plans}>
              {PLANS.map((p) => (
                <div key={p.id} className={s.plan}>
                  <h3 className={s.planName}>{p.name}</h3>
                  <p className={s.planFor}>{p.for}</p>
                  <p className={s.planPrice}>{p.price}</p>
                  <ul className={s.planIncludes}>{p.includes.map((i) => <li key={i}>{i}</li>)}</ul>
                  <Link href={`/contact?plan=${p.id}`} className={`link ${s.planLink}`}>
                    Quote this plan<span className="visually-hidden">: {p.name}</span>
                  </Link>
                </div>
              ))}
            </div>
            <p className={s.footnote}>
              Prices in Indonesian Rupiah. Outside Indonesia? We quote in USD. Ranges are starting points; your final quote is
              agreed before work starts.
            </p>
          </div>
        </section>

        <section id="work" className="section" aria-labelledby="work-title">
          <div className="wrap">
            <div className={s.headerRow}>
              <h2 id="work-title" className="headline">Recent work.</h2>
              <Link href="/works" className="link">All projects</Link>
            </div>
            {first && <WorkTile p={first} wide />}
            <div className={s.tileRow}>{rest.slice(0, 2).map((p) => <WorkTile key={p.id} p={p} />)}</div>
          </div>
        </section>

        <section id="team" className="section" aria-labelledby="team-title">
          <div className="wrap">
            <div className={s.split}>
              <h2 id="team-title" className="headline">The people<br />you’ll talk to.</h2>
              <p className="lead-sm">
                Six Computer Science students at Binus University in Jakarta. Whoever designs or codes your site is the person
                on your calls. No account manager in between.
              </p>
            </div>
            <VinylCrate members={members} />
          </div>
        </section>

        <section className="section" aria-label="Client testimonial (to supply)">
          <div className="wrap">
            <figure className={`${s.quoteBox} to-supply`}>
              <blockquote className={s.quoteText}>“A real client quote goes here,<br />in their own words.”</blockquote>
              <figcaption className="meta">Client name and company to supply</figcaption>
            </figure>
          </div>
        </section>

        <section id="faq" className="section" aria-labelledby="faq-title">
          <div className={`wrap ${s.faqGrid}`}>
            <h2 id="faq-title" className="headline">Questions.</h2>
            <Faq />
          </div>
        </section>

        <section className={s.closing} aria-labelledby="closing-title">
          <div className="wrap">
            <h2 id="closing-title">Tell us what<br />you’re building.</h2>
            <p className="lead">Send the project form with what you need and a rough budget, and we’ll take it from there.</p>
            <div className={s.ctas}>
              <Link href="/contact" className="btn btn-primary">Get a project quote</Link>
              <a href={`mailto:${CONTACT_EMAIL}`} className="link">{CONTACT_EMAIL}</a>
            </div>
            <p className={`meta dotted ${s.priceNote}`}>WhatsApp number to supply</p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
