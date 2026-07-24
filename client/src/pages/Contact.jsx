import { useState } from "react";
import { usePageMeta } from "../hooks.js";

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

      <div className="contact-grid">
        <div>
          <p className="contact-lead">
            I'm currently looking for internship and entry-level opportunities.
            Whether you have a question, a project idea, or just want to say hi —
            drop me a message and I'll get back to you.
          </p>

          {status === "sent" ? (
            <div className="sent-box" role="status">
              <p><strong>Message sent — thank you!</strong></p>
              <p className="muted">I'll reply to your email as soon as I can.</p>
              <button className="btn ghost" onClick={() => setStatus(null)}>Send another</button>
            </div>
          ) : (
            <form className="form" onSubmit={submit}>
              <label htmlFor="c-name">Your name</label>
              <input id="c-name" required maxLength="120" value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <label htmlFor="c-email">Your email</label>
              <input id="c-email" type="email" required maxLength="255" value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <label htmlFor="c-message">Message</label>
              <textarea id="c-message" required rows="6" maxLength="5000" value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })} />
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

        <dl className="contact-details">
          <div>
            <dt>Email</dt>
            <dd><a href="mailto:wiqar0001@gmail.com">wiqar0001@gmail.com</a></dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd><a href="tel:+923105557447">+92 310 5557447</a></dd>
          </div>
          <div>
            <dt>Location</dt>
            <dd>G-10 Markaz, Islamabad, Pakistan</dd>
          </div>
          <div>
            <dt>GitHub</dt>
            <dd>
              <a href="https://github.com/wikiahmd" target="_blank" rel="noreferrer">
                github.com/wikiahmd
              </a>
            </dd>
          </div>
          <div>
            <dt>LinkedIn</dt>
            <dd>
              <a href="https://www.linkedin.com/in/wiqar-ahmed-62ba0526b/" target="_blank" rel="noreferrer">
                Wiqar Ahmed
              </a>
            </dd>
          </div>
          <div>
            <dt>Resume</dt>
            <dd><a href="/Wiqar-Ahmed-CV.pdf" download>Download CV (PDF)</a></dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
