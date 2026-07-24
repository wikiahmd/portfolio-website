import { useEffect, useState } from "react";

const empty = {
  title: "", description: "", long_description: "", tech: "",
  github_url: "", live_url: "", image_url: "", video_url: "",
  code_snippet: "", code_language: "", featured: false,
};

const languages = ["", "javascript", "python", "java", "c", "cpp", "csharp", "html", "css", "sql", "bash", "json"];

const emptyCred = {
  type: "certification", title: "", issuer: "", description: "",
  credential_url: "", image_url: "", issue_date: "",
};

export default function Admin() {
  const [password, setPassword] = useState(sessionStorage.getItem("adminpw") || "");
  const [authed, setAuthed] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [editingImages, setEditingImages] = useState([]);
  const [coverFile, setCoverFile] = useState(null);
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [videoFile, setVideoFile] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [status, setStatus] = useState("");
  const [photoStatus, setPhotoStatus] = useState("");
  const [creds, setCreds] = useState([]);
  const [messages, setMessages] = useState([]);
  const [credForm, setCredForm] = useState(emptyCred);
  const [credEditId, setCredEditId] = useState(null);
  const [badgeFile, setBadgeFile] = useState(null);
  const [credStatus, setCredStatus] = useState("");

  const load = () => {
    fetch("/api/projects").then((r) => r.json()).then(setProjects).catch(() => {});
    fetch("/api/credentials").then((r) => r.json()).then(setCreds).catch(() => {});
    fetch("/api/messages", { headers: { "x-admin-password": sessionStorage.getItem("adminpw") || "" } })
      .then((r) => (r.ok ? r.json() : []))
      .then(setMessages)
      .catch(() => {});
  };

  async function removeMessage(id) {
    if (!confirm("Delete this message?")) return;
    await fetch(`/api/messages/${id}`, {
      method: "DELETE",
      headers: { "x-admin-password": password },
    });
    setMessages((m) => m.filter((x) => x.id !== id));
  }

  useEffect(() => {
    if (password && !authed) tryLogin(password, true);
  }, []);

  async function tryLogin(pw, silent) {
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: pw }),
    });
    if (res.ok) {
      sessionStorage.setItem("adminpw", pw);
      setAuthed(true);
      load();
    } else if (!silent) {
      setLoginError("Wrong password");
    }
  }

  const set = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  function resetForm() {
    setForm(empty);
    setEditingId(null);
    setEditingImages([]);
    setCoverFile(null);
    setGalleryFiles([]);
    setVideoFile(null);
  }

  async function save(e) {
    e.preventDefault();
    setStatus("Saving…");
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (coverFile) fd.append("image", coverFile);
    galleryFiles.forEach((f) => fd.append("gallery", f));
    if (videoFile) fd.append("video", videoFile);

    const url = editingId ? `/api/projects/${editingId}` : "/api/projects";
    const res = await fetch(url, {
      method: editingId ? "PUT" : "POST",
      headers: { "x-admin-password": password },
      body: fd,
    });
    if (res.ok) {
      setStatus(editingId ? "Updated ✓" : "Added ✓");
      resetForm();
      load();
    } else {
      const err = await res.json().catch(() => ({}));
      setStatus("Error: " + (err.error || res.statusText));
    }
  }

  async function remove(id) {
    if (!confirm("Delete this project?")) return;
    await fetch(`/api/projects/${id}`, {
      method: "DELETE",
      headers: { "x-admin-password": password },
    });
    if (editingId === id) resetForm();
    load();
  }

  async function removeGalleryImage(imageId) {
    await fetch(`/api/projects/${editingId}/images/${imageId}`, {
      method: "DELETE",
      headers: { "x-admin-password": password },
    });
    setEditingImages((imgs) => imgs.filter((i) => i.id !== imageId));
  }

  async function edit(p) {
    setEditingId(p.id);
    setForm({
      title: p.title || "", description: p.description || "",
      long_description: p.long_description || "", tech: p.tech || "",
      github_url: p.github_url || "", live_url: p.live_url || "",
      image_url: p.image_url || "", video_url: p.video_url || "",
      code_snippet: p.code_snippet || "", code_language: p.code_language || "",
      featured: !!p.featured,
    });
    const full = await fetch(`/api/projects/${p.id}`).then((r) => r.json()).catch(() => null);
    setEditingImages(full?.images || []);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const setCred = (field, value) => setCredForm((f) => ({ ...f, [field]: value }));

  async function saveCred(e) {
    e.preventDefault();
    setCredStatus("Saving…");
    const fd = new FormData();
    Object.entries(credForm).forEach(([k, v]) => fd.append(k, v));
    if (badgeFile) fd.append("badge", badgeFile);
    const url = credEditId ? `/api/credentials/${credEditId}` : "/api/credentials";
    const res = await fetch(url, {
      method: credEditId ? "PUT" : "POST",
      headers: { "x-admin-password": password },
      body: fd,
    });
    if (res.ok) {
      setCredForm(emptyCred);
      setCredEditId(null);
      setBadgeFile(null);
      setCredStatus("Saved ✓");
      load();
    } else {
      setCredStatus("Error saving");
    }
  }

  async function removeCred(id) {
    if (!confirm("Delete this credential?")) return;
    await fetch(`/api/credentials/${id}`, {
      method: "DELETE",
      headers: { "x-admin-password": password },
    });
    if (credEditId === id) { setCredEditId(null); setCredForm(emptyCred); }
    load();
  }

  function editCred(c) {
    setCredEditId(c.id);
    setCredForm({
      type: c.type, title: c.title || "", issuer: c.issuer || "",
      description: c.description || "", credential_url: c.credential_url || "",
      image_url: c.image_url || "", issue_date: c.issue_date || "",
    });
  }

  async function uploadProfilePhoto(e) {
    e.preventDefault();
    if (!photoFile) return;
    setPhotoStatus("Uploading…");
    const fd = new FormData();
    fd.append("photo", photoFile);
    const res = await fetch("/api/settings/profile-photo", {
      method: "POST",
      headers: { "x-admin-password": password },
      body: fd,
    });
    setPhotoStatus(res.ok ? "Photo updated ✓ (refresh to see it)" : "Upload failed");
  }

  if (!authed) {
    return (
      <section className="section page-top narrow">
        <h2 className="section-title">Admin Login</h2>
        <form className="form" onSubmit={(e) => { e.preventDefault(); tryLogin(password); }}>
          <input
            type="password"
            placeholder="Admin password"
            aria-label="Admin password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {loginError && <p className="error">{loginError}</p>}
          <button className="btn primary" type="submit">Log in</button>
        </form>
      </section>
    );
  }

  return (
    <section className="section page-top">
      <h2 className="section-title">Admin Panel</h2>

      {/* ---- profile photo ---- */}
      <div className="admin-card">
        <h3>Profile photo</h3>
        <p className="muted">Shown on the Home and About pages.</p>
        <form className="form-row" onSubmit={uploadProfilePhoto}>
          <input type="file" accept="image/*" onChange={(e) => setPhotoFile(e.target.files[0])} />
          <button className="btn small" type="submit">Upload photo</button>
          <span className="muted">{photoStatus}</span>
        </form>
      </div>

      {/* ---- project form ---- */}
      <div className="admin-card">
        <h3>{editingId ? `Edit project #${editingId}` : "Add a new project"}</h3>
        <form className="form wide" onSubmit={save}>
          <input placeholder="Title *" aria-label="Project title" value={form.title} required
            onChange={(e) => set("title", e.target.value)} />
          <textarea placeholder="Short description (shown on cards)" aria-label="Short description"
            rows="2" value={form.description}
            onChange={(e) => set("description", e.target.value)} />
          <textarea placeholder="Full description (shown on the project page — blank line = new paragraph)"
            aria-label="Full description" rows="6" value={form.long_description}
            onChange={(e) => set("long_description", e.target.value)} />
          <input placeholder="Tech (comma separated, e.g. React, MySQL)" aria-label="Technologies"
            value={form.tech} onChange={(e) => set("tech", e.target.value)} />
          <div className="form-row">
            <input placeholder="GitHub URL" aria-label="GitHub URL" value={form.github_url}
              onChange={(e) => set("github_url", e.target.value)} />
            <input placeholder="Live demo URL" aria-label="Live demo URL" value={form.live_url}
              onChange={(e) => set("live_url", e.target.value)} />
          </div>

          <label className="file-label">
            Cover image:
            <input type="file" accept="image/*" onChange={(e) => setCoverFile(e.target.files[0])} />
          </label>

          <label className="file-label">
            Gallery images (choose several):
            <input type="file" accept="image/*" multiple
              onChange={(e) => setGalleryFiles([...e.target.files])} />
          </label>
          {galleryFiles.length > 0 && (
            <p className="muted">{galleryFiles.length} image(s) selected</p>
          )}
          {editingId && editingImages.length > 0 && (
            <div className="gallery-manage">
              {editingImages.map((img) => (
                <div className="gallery-thumb" key={img.id}>
                  <img src={img.image_url} alt="" />
                  <button type="button" onClick={() => removeGalleryImage(img.id)}>✕</button>
                </div>
              ))}
            </div>
          )}

          <label className="file-label">
            Video file (or paste a YouTube link below):
            <input type="file" accept="video/*" onChange={(e) => setVideoFile(e.target.files[0])} />
          </label>
          <input placeholder="YouTube link or video URL" aria-label="Video URL" value={form.video_url}
            onChange={(e) => set("video_url", e.target.value)} />

          <div className="form-row">
            <select value={form.code_language} aria-label="Code language"
              onChange={(e) => set("code_language", e.target.value)}>
              {languages.map((l) => (
                <option key={l} value={l}>{l ? l : "Code language (optional)"}</option>
              ))}
            </select>
          </div>
          <textarea className="mono" placeholder="Code snippet to showcase (optional)"
            aria-label="Code snippet" rows="8"
            value={form.code_snippet} onChange={(e) => set("code_snippet", e.target.value)} />

          <label className="check-label">
            <input type="checkbox" checked={form.featured}
              onChange={(e) => set("featured", e.target.checked)} />
            Featured on home page
          </label>

          <div className="form-actions">
            <button className="btn primary" type="submit">
              {editingId ? "Update project" : "Add project"}
            </button>
            {editingId && (
              <button type="button" className="btn ghost" onClick={resetForm}>Cancel</button>
            )}
            <span className="muted">{status}</span>
          </div>
        </form>
      </div>

      {/* ---- inbox ---- */}
      <div className="admin-card">
        <h3>Inbox ({messages.length})</h3>
        <p className="muted">Messages sent through the contact form.</p>
        {messages.length === 0 ? (
          <p className="muted">No messages yet.</p>
        ) : (
          <div className="inbox">
            {messages.map((m) => (
              <div className="inbox-item" key={m.id}>
                <div className="inbox-head">
                  <strong>{m.name}</strong>
                  <a href={`mailto:${m.email}`}>{m.email}</a>
                  <span className="muted mono inbox-date">
                    {new Date(m.created_at).toLocaleString()}
                  </span>
                  <button className="btn small danger" onClick={() => removeMessage(m.id)}>
                    Delete
                  </button>
                </div>
                <p className="inbox-body">{m.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ---- credentials ---- */}
      <div className="admin-card">
        <h3>{credEditId ? `Edit credential #${credEditId}` : "Add certification / award"}</h3>
        <p className="muted">Shown on the Credentials page. Paste your Credly badge link in "Credential URL".</p>
        <form className="form wide" onSubmit={saveCred}>
          <div className="form-row">
            <select value={credForm.type} onChange={(e) => setCred("type", e.target.value)}
              aria-label="Credential type">
              <option value="certification">Certification</option>
              <option value="award">Award</option>
            </select>
            <input placeholder="Title *" value={credForm.title} required
              onChange={(e) => setCred("title", e.target.value)} aria-label="Credential title" />
          </div>
          <div className="form-row">
            <input placeholder="Issuer (e.g. Google — Coursera)" value={credForm.issuer}
              onChange={(e) => setCred("issuer", e.target.value)} aria-label="Issuer" />
            <input placeholder="Date (e.g. Jan 2026 or In progress)" value={credForm.issue_date}
              onChange={(e) => setCred("issue_date", e.target.value)} aria-label="Issue date" />
          </div>
          <input placeholder="Credential URL (Credly badge link)" value={credForm.credential_url}
            onChange={(e) => setCred("credential_url", e.target.value)} aria-label="Credential URL" />
          <textarea placeholder="Short description" rows="2" value={credForm.description}
            onChange={(e) => setCred("description", e.target.value)} aria-label="Description" />
          <label className="file-label">
            Badge image:
            <input type="file" accept="image/*" onChange={(e) => setBadgeFile(e.target.files[0])} />
          </label>
          <div className="form-actions">
            <button className="btn primary" type="submit">
              {credEditId ? "Update credential" : "Add credential"}
            </button>
            {credEditId && (
              <button type="button" className="btn ghost"
                onClick={() => { setCredEditId(null); setCredForm(emptyCred); }}>
                Cancel
              </button>
            )}
            <span className="muted" role="status">{credStatus}</span>
          </div>
        </form>

        {creds.length > 0 && (
          <table className="admin-table">
            <thead>
              <tr><th>Type</th><th>Title</th><th>Issuer</th><th></th></tr>
            </thead>
            <tbody>
              {creds.map((c) => (
                <tr key={c.id}>
                  <td className="muted">{c.type === "award" ? "🏆 Award" : "🎓 Cert"}</td>
                  <td>{c.title}</td>
                  <td className="muted">{c.issuer}</td>
                  <td>
                    <button className="btn small" onClick={() => editCred(c)}>Edit</button>{" "}
                    <button className="btn small danger" onClick={() => removeCred(c.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ---- project list ---- */}
      <h3 style={{ margin: "2.5rem 0 0.5rem" }}>Existing projects ({projects.length})</h3>
      <table className="admin-table">
        <thead>
          <tr><th>Title</th><th>Tech</th><th>Media</th><th>Featured</th><th></th></tr>
        </thead>
        <tbody>
          {projects.map((p) => (
            <tr key={p.id}>
              <td>{p.title}</td>
              <td className="muted">{p.tech}</td>
              <td className="muted">
                {p.image_url ? "🖼 " : ""}{p.video_url ? "🎬 " : ""}{p.code_snippet ? "⌨" : ""}
              </td>
              <td>{p.featured ? "★" : ""}</td>
              <td>
                <button className="btn small" onClick={() => edit(p)}>Edit</button>{" "}
                <button className="btn small danger" onClick={() => remove(p.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
