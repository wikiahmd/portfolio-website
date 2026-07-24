import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import hljs from "highlight.js/lib/common";
import "highlight.js/styles/atom-one-dark.css";

function youtubeId(url) {
  const m = (url || "").match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);
  return m ? m[1] : null;
}

export default function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [error, setError] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const [copied, setCopied] = useState(false);
  const codeRef = useRef(null);

  useEffect(() => {
    fetch(`/api/projects/${id}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setProject)
      .catch(() => setError(true));
  }, [id]);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e) => { if (e.key === "Escape") setLightbox(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  useEffect(() => {
    if (project?.code_snippet && codeRef.current) {
      codeRef.current.removeAttribute("data-highlighted");
      hljs.highlightElement(codeRef.current);
    }
  }, [project]);

  if (error)
    return (
      <section className="section page-top">
        <p className="muted">Project not found.</p>
        <Link to="/projects" className="btn ghost">← All projects</Link>
      </section>
    );
  if (!project) return <section className="section page-top"><p className="muted">Loading…</p></section>;

  const yt = youtubeId(project.video_url);
  const gallery = [
    ...(project.image_url ? [{ id: "cover", image_url: project.image_url }] : []),
    ...(project.images || []),
  ];

  function copyCode() {
    navigator.clipboard.writeText(project.code_snippet).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  return (
    <section className="section page-top detail">
      <Link to="/projects" className="mono accent back-link">← All projects</Link>
      <h1 className="detail-title">{project.title}</h1>

      {project.tech && (
        <div className="tags detail-tags">
          {project.tech.split(",").map((t) => (
            <span className="tag" key={t}>{t.trim()}</span>
          ))}
        </div>
      )}

      <div className="detail-actions">
        {project.github_url && (
          <a className="btn primary" href={project.github_url} target="_blank" rel="noreferrer">
            View code on GitHub
          </a>
        )}
        {project.live_url && (
          <a className="btn ghost" href={project.live_url} target="_blank" rel="noreferrer">
            Live demo
          </a>
        )}
      </div>

      {/* Video */}
      {project.video_url && (
        <div className="detail-video">
          {yt ? (
            <iframe
              src={`https://www.youtube.com/embed/${yt}`}
              title={project.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <video src={project.video_url} controls />
          )}
        </div>
      )}

      {/* Gallery */}
      {gallery.length > 0 && (
        <div className={gallery.length === 1 ? "gallery single" : "gallery"}>
          {gallery.map((img) => (
            <button
              key={img.id}
              type="button"
              className="gallery-item"
              onClick={() => setLightbox(img.image_url)}
              aria-label={`Enlarge image: ${img.caption || project.title}`}
            >
              <img src={img.image_url} alt={img.caption || project.title} loading="lazy" />
            </button>
          ))}
        </div>
      )}

      {/* Description */}
      <div className="detail-body">
        {(project.long_description || project.description || "")
          .split(/\n{2,}|\r\n\r\n/)
          .filter(Boolean)
          .map((para, i) => <p key={i}>{para}</p>)}
      </div>

      {/* Code snippet */}
      {project.code_snippet && (
        <div className="code-block">
          <div className="code-header">
            <span className="mono">{project.code_language || "code"}</span>
            <button className="btn small" onClick={copyCode}>
              {copied ? "Copied ✓" : "Copy"}
            </button>
          </div>
          <pre>
            <code ref={codeRef} className={project.code_language ? `language-${project.code_language}` : ""}>
              {project.code_snippet}
            </code>
          </pre>
        </div>
      )}

      {/* Lightbox */}
      {lightbox && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged image (press Escape to close)"
          onClick={() => setLightbox(null)}
        >
          <img src={lightbox} alt="" />
          <button
            type="button"
            className="lightbox-close"
            onClick={() => setLightbox(null)}
            aria-label="Close enlarged image"
            autoFocus
          >
            ✕
          </button>
        </div>
      )}
    </section>
  );
}
