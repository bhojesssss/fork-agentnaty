"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { BUDGETS, CONTACT_EMAIL, PLANS, SERVICES } from "@/lib/content";
import f from "./contact.module.css";

type Errors = Partial<Record<"name" | "email" | "company" | "service" | "budget" | "message", string>>;

export default function ContactForm() {
  const params = useSearchParams();
  const plan = PLANS.find((p) => p.id === params.get("plan"));
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [errors, setErrors] = useState<Errors>({});

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    setErrors({});
    const body = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    if (res?.ok) return setState("sent");
    const data = await res?.json().catch(() => null);
    if (data?.errors) { setErrors(data.errors); setState("idle"); return; }
    setState("failed");
  }

  if (state === "sent") {
    return (
      <div className={f.card} role="status">
        <h2 className={f.doneTitle}>Thanks, it’s with us.</h2>
        <p className={f.doneBody}>
          One of the six of us will reply by email to talk through scope and a fixed quote.
        </p>
      </div>
    );
  }

  const field = (name: keyof Errors, label: string, input: React.ReactNode, hint?: string) => (
    <div className={f.field}>
      <label htmlFor={name}>{label}{hint && <span className={f.optional}> {hint}</span>}</label>
      {input}
      {errors[name] && <p id={`${name}-error`} className={f.error}>{errors[name]}</p>}
    </div>
  );
  const aria = (name: keyof Errors) => ({ id: name, name, "aria-invalid": Boolean(errors[name]) || undefined, "aria-describedby": errors[name] ? `${name}-error` : undefined });

  return (
    <form className={f.card} onSubmit={submit} noValidate>
      {plan && <p className={f.planNote}>Asking about <strong>{plan.name}</strong> ({plan.price}).</p>}
      <div className={f.row}>
        {field("name", "Your name", <input {...aria("name")} autoComplete="name" required />)}
        {field("email", "Email", <input {...aria("email")} type="email" autoComplete="email" required />)}
      </div>
      {field("company", "Company or organisation", <input {...aria("company")} autoComplete="organization" />, "(optional)")}
      <div className={f.row}>
        {field("service", "What do you need?", (
          <select {...aria("service")} defaultValue={plan ? "Web Development" : ""}>
            <option value="" disabled>Choose one</option>
            {SERVICES.map((s) => <option key={s}>{s}</option>)}
          </select>
        ))}
        {field("budget", "Budget", (
          <select {...aria("budget")} defaultValue={plan ? BUDGETS[PLANS.indexOf(plan)] : ""}>
            <option value="">Prefer not to say</option>
            {BUDGETS.filter((b) => b !== "Prefer not to say").map((b) => <option key={b}>{b}</option>)}
          </select>
        ), "(optional)")}
      </div>
      {field("message", "About the project", (
        <textarea {...aria("message")} rows={6} required placeholder="What it is for, the pages or features you have in mind, and any deadline." />
      ))}
      {/* honeypot: hidden from people, bots fill it */}
      <input name="website" tabIndex={-1} autoComplete="off" className={f.trap} aria-hidden="true" />
      <div className={f.actions}>
        <button className="btn btn-primary" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send project form"}</button>
        {state === "failed" && (
          <p className={f.error} role="alert">
            Could not send. Your text is still here; try again, or email <a className="link" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
          </p>
        )}
      </div>
    </form>
  );
}
