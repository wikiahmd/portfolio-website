import { useState } from "react";
import { usePageMeta } from "../hooks.js";

const details = [
  { label: "Email", value: "wiqar0001@gmail.com", href: "mailto:wiqar0001@gmail.com" },
  { label: "Phone", value: "+92 310 5557447", href: "tel:+923105557447" },
  { label: "Location", value: "G-10 Markaz, Islamabad, Pakistan" },
  { label: "GitHub", value: "github.com/wikiahmd", href: "https://github.com/wikiahmd", external: true },
  { label: "LinkedIn", value: "linkedin.com/in/wiqar-ahmed", href: "https://www.linkedin.com/in/wiqar-ahmed-62ba0526b/", external: true },
];

export default function Contact() {
  usePageMeta("Contact", "Get in touch with Wiqar Ahmed — Computer Science student and web developer in Islamabad, Pakistan.");
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState(null); // null | "sending" | "sent" | error string

  async function submit(e) {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setStatus("sent");
        setForm({ name: "", email: "", message: "" });
      } else {
        const err = await res.json().catch(() => ({}));
        setStatus(err.error || "Something went wrong — try again.");
      }
    } catch {
      setStatus("Couldn't reach the server — try again later.");
    }
  }

  return (
    <section className="section page-top">
      <h1 className="section-title"><span className="mono accent" aria-hidden="true">05.</span> Get In Touch</h1>
      <p className="contact-lead">
        I'm currently looking for internship and entry-level opportunities. Whether you
        have a question, a project idea, or just want to say hi — drop me a message
        and I'll get back to you.
      </p>

      <div className="contact-grid">
        <div className="contact-card">
          <h2 className="contact-card-title">Send a message</h2>

          {status === "sent" ? (
            <div className="sent-box" role="status">
              <p><strong>Message sent — thank you!</strong></p>
              <p className="muted">I'll reply to your email as soon as I can.</p>
              <button className="btn ghost" onClick={() => setStatus(null)}>Send another</button>
            </div>
          ) : (
            <form className="form" onSubmit={submit}>
              <div className="form-row">
                <div className="field">
                  <label htmlFor="c-name">Name</label>
                  <input id="c-name" required maxLength="120" autoComplete="name"
                    placeholder="Your name" value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div className="field">
                  <label htmlFor="c-email">Email</label>
                  <input id="c-email" type="email" required maxLength="255" autoComplete="email"
                    placeholder="you@example.com" value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
              </div>
              <div className="field">
                <label htmlFor="c-message">Message</label>
                <textarea id="c-message" required rows="6" maxLength="5000"
                  placeholder="What would you like to talk about?" value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })} />
              </div>
              <div className="form-actions">
                <button className="btn primary" type="submit" disabled={status === "sending"}>
                  {status === "sending" ? "Sending…" : "Send message"}
                </button>
                {status && status !== "sending" && status !== "sent" && (
                  <span className="error" role="alert">{status}</span>
                )}
              </div>
            </form>
          )}
        </div>

        <aside className="contact-card">
          <h2 className="contact-card-title">Contact details</h2>
          <ul className="contact-list">
            {details.map((d) => (
              <li key={d.label}>
                <span className="contact-label mono">{d.label}</span>
                {d.href ? (
                  <a href={d.href} {...(d.external ? { target: "_blank", rel: "noreferrer" } : {})}>
                    {d.value}
                  </a>
                ) : (
                  <span>{d.value}</span>
                )}
              </li>
            ))}
          </ul>
          <a href="/Wiqar-Ahmed-CV.pdf" download className="btn ghost cv-btn">
            Download CV (PDF)
          </a>
        </aside>
      </div>
    </section>
  );
}
