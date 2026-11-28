import type { Metadata } from "next";
import { Suspense } from "react";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import { CONTACT_EMAIL, INSTAGRAM, LINKEDIN } from "@/lib/content";
import ContactForm from "./ContactForm";
import f from "./contact.module.css";

export const metadata: Metadata = {
  title: "Start a project",
  description: "Tell NATY what you need and a rough budget. You get a fixed quote before any work starts.",
};

export default function Contact() {
  return (
    <>
      <Nav />
      <main className="wrap">
        <div className={f.page}>
          <div className={f.intro}>
            <h1 className="headline">Tell us what<br />you’re building.</h1>
            <p className="lead-sm">A rough idea is enough. We reply by email and turn it into a scope and a fixed quote.</p>
            <ol className={f.next}>
              <li><span>01</span>We read it and reply by email.</li>
              <li><span>02</span>A short call to agree pages, features and a fixed quote.</li>
              <li><span>03</span>You approve the design in Figma before we write any code.</li>
            </ol>
            <div className={f.direct}>
              <p className="meta">Prefer to write directly?</p>
              <a className="link" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
              <p className="meta">
                <a className="link" href={INSTAGRAM} target="_blank" rel="noopener noreferrer">Instagram</a>
                {" · "}
                <a className="link" href={LINKEDIN} target="_blank" rel="noopener noreferrer">LinkedIn</a>
                {" · "}
                <span className="dotted">WhatsApp to supply</span>
              </p>
            </div>
          </div>
          <Suspense fallback={<div style={{ minHeight: 560 }} />}>
            <ContactForm />
          </Suspense>
        </div>
      </main>
      <Footer />
    </>
  );
}
