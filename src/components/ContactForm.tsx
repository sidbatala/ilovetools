"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "./Icon";
import { useToast } from "./Toast";

type Errors = Partial<Record<"name" | "email" | "subject" | "message", string>>;

export function ContactForm() {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [sent, setSent] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (busy) return;
    const fields = new FormData(form);
    const value = (key: string) => String(fields.get(key) ?? "").trim();
    if (value("website")) return;
    const name = value("name"), email = value("email"), subject = value("subject"), message = value("message");
    const invalid: Errors = {};
    if (name.length < 2 || name.length > 120) invalid.name = "Enter a name between 2 and 120 characters.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) invalid.email = "Enter a valid email address.";
    if (subject.length > 160) invalid.subject = "Use 160 characters or fewer.";
    if (message.length < 10 || message.length > 5000) invalid.message = "Enter a message between 10 and 5,000 characters.";
    if (Object.keys(invalid).length) {
      setErrors(invalid);
      setFormError("Please check the highlighted fields.");
      return;
    }
    setBusy(true);
    setErrors({});
    setFormError("");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: "9c745d40-96e9-4e35-a613-dbe3e87e5bc9",
          name, email, subject: subject || "I Love Tools contact message", message,
        }),
        signal: AbortSignal.timeout(20000),
      });
      const json = await res.json();
      if (res.ok && json?.success === true) {
        setSent(true);
        form.reset();
        toast("Message sent. Thank you!");
      } else {
        setFormError("Your submission was declined. Please check the details and try again.");
        toast("Message not sent", "error");
      }
    } catch {
      setFormError("Delivery could not be confirmed. Please check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="result-box" role="status">
        <h2 style={{ fontSize: 20 }}>Thanks – your message was received.</h2>
        <p style={{ marginTop: 6 }}>We read every message and will reply by email when a response is needed.</p>
        <button type="button" className="btn btn-ghost" style={{ marginTop: 14 }} onClick={() => setSent(false)}>Send another message</button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="stack" aria-label="Contact form">
      <div className="trap-field" aria-hidden="true">
        <label>Leave blank<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      {formError && <div className="error-box" role="alert"><Icon name="alert" size={18} /> {formError}</div>}
      <div className="row">
        <div>
          <label className="label" htmlFor="c-name">Name</label>
          <input id="c-name" name="name" className="input" autoComplete="name" required aria-invalid={!!errors.name} aria-describedby={errors.name ? "c-name-err" : undefined} />
          {errors.name && <p id="c-name-err" className="field-error">{errors.name}</p>}
        </div>
        <div>
          <label className="label" htmlFor="c-email">Email</label>
          <input id="c-email" name="email" type="email" className="input" autoComplete="email" required aria-invalid={!!errors.email} aria-describedby={errors.email ? "c-email-err" : undefined} />
          {errors.email && <p id="c-email-err" className="field-error">{errors.email}</p>}
        </div>
      </div>
      <div>
        <label className="label" htmlFor="c-subject">Subject <span style={{ color: "var(--muted)", fontWeight: 400 }}>(optional)</span></label>
        <input id="c-subject" name="subject" className="input" aria-invalid={!!errors.subject} />
        {errors.subject && <p className="field-error">{errors.subject}</p>}
      </div>
      <div>
        <label className="label" htmlFor="c-message">Message</label>
        <textarea id="c-message" name="message" className="textarea" required aria-invalid={!!errors.message} aria-describedby={errors.message ? "c-msg-err" : undefined} />
        {errors.message && <p id="c-msg-err" className="field-error">{errors.message}</p>}
      </div>
      <div className="actions">
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? <><span className="spinner" /> Sending…</> : <>Send message <Icon name="arrowright" size={16} /></>}
        </button>
      </div>
    </form>
  );
}
