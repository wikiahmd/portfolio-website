import { useEffect, useState } from "react";
import { usePageMeta } from "../hooks.js";

function CredCard({ c }) {
  return (
    <article className="cred-card">
      <div className="cred-badge" aria-hidden="true">
        {c.image_url ? <img src={c.image_url} alt="" /> : <span>{c.type === "award" ? "🏆" : "🎓"}</span>}
      </div>
      <div>
        <h3>{c.title}</h3>
        {c.issuer && <p className="cred-issuer">{c.issuer}</p>}
        {c.issue_date && <p className="mono muted cred-date">{c.issue_date}</p>}
        {c.description && <p className="muted">{c.description}</p>}
        {c.credential_url && (
          <a href={c.credential_url} target="_blank" rel="noreferrer">
            Verify credential <span aria-hidden="true">→</span>
          </a>
        )}
      </div>
    </article>
  );
}

export default function Credentials() {
  usePageMeta("Certifications & Awards", "Certifications and awards earned by Wiqar Ahmed, including Coursera professional certificates from Google, Microsoft and IBM.");
  const [creds, setCreds] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch("/api/credentials")
      .then((r) => r.json())
      .then(setCreds)
      .catch(() => setError(true));
  }, []);

  const certs = (creds || []).filter((c) => c.type === "certification");
  const awards = (creds || []).filter((c) => c.type === "award");

  return (
    <section className="section page-top">
      <h1 className="section-title"><span className="mono accent" aria-hidden="true">04.</span> Certifications &amp; Awards</h1>

      {error && <p className="muted">Couldn't load credentials — is the server running?</p>}
      {!creds && !error && <p className="muted" role="status">Loading…</p>}

      {certs.length > 0 && (
        <>
          <h2 className="sub-title">Certifications</h2>
          <div className="cred-grid">
            {certs.map((c) => <CredCard key={c.id} c={c} />)}
          </div>
        </>
      )}

      {awards.length > 0 && (
        <>
          <h2 className="sub-title">Awards</h2>
          <div className="cred-grid">
            {awards.map((c) => <CredCard key={c.id} c={c} />)}
          </div>
        </>
      )}
    </section>
  );
}
