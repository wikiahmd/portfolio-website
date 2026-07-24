import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ProjectCard from "../components/ProjectCard.jsx";
import useProfilePhoto from "../useProfilePhoto.js";
import { usePageMeta, useTyping, useReveal } from "../hooks.js";

export default function Home() {
  usePageMeta("", "Portfolio of Wiqar Ahmed — Computer Science student building web experiences, creative code and 3D design.");
  const [featured, setFeatured] = useState(null);
  const photo = useProfilePhoto();
  const typed = useTyping([
    "just for myself 😈.",
    "creative experiences.✨",
    "interactive visuals. 🤩",
    "fun projects to watch 😉",
  ]);
  const revealRef = useReveal();

  useEffect(() => {
    fetch("/api/projects")
      .then((r) => r.json())
      .then((data) => setFeatured(data.filter((p) => p.featured).slice(0, 3)))
      .catch(() => setFeatured([]));
  }, []);

  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <p className="mono accent">Hi, my name is</p>
          <h1>Wiqar Ahmed.</h1>
          <h2 className="hero-sub" aria-label="I build things for the web.">
            I build <span className="typed">{typed}</span><span className="cursor" aria-hidden="true">|</span>
          </h2>
          <p className="hero-blurb">
            Computer Science student at the University of London with a passion for
            creative programming, web development and design. I turn ideas into
            interactive, polished digital experiences.
          </p>
          <div className="hero-actions">
            <Link to="/projects" className="btn primary">View my work</Link>
            <a href="/Wiqar-Ahmed-CV.pdf" download className="btn ghost">Download CV</a>
          </div>
        </div>
        <div className="hero-photo">
          <img src={photo.src} alt="Wiqar Ahmed" onError={photo.onError} />
          <div className="photo-fallback" style={{ display: "none" }}>WA</div>
        </div>
      </section>

      <section className="section" ref={revealRef}>
        <h2 className="section-title"><span className="mono accent">01.</span> Featured Projects</h2>
        {featured === null ? (
          <div className="grid" aria-hidden="true">
            {[1, 2, 3].map((i) => <div className="card skeleton" key={i} />)}
          </div>
        ) : featured.length > 0 ? (
          <>
            <div className="grid">
              {featured.map((p) => <ProjectCard key={p.id} project={p} />)}
            </div>
            <div className="center">
              <Link to="/projects" className="btn ghost">See all projects →</Link>
            </div>
          </>
        ) : (
          <p className="muted">Projects coming soon.</p>
        )}
      </section>
    </>
  );
}
