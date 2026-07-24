import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ProjectCard from "../components/ProjectCard.jsx";
import useProfilePhoto from "../useProfilePhoto.js";

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const photo = useProfilePhoto();

  useEffect(() => {
    fetch("/api/projects")
      .then((r) => r.json())
      .then((data) => setFeatured(data.filter((p) => p.featured).slice(0, 3)))
      .catch(() => {});
  }, []);

  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <p className="mono accent">Hi, my name is</p>
          <h1>Wiqar Ahmed.</h1>
          <h2 className="hero-sub">I build things for the web.</h2>
          <p className="hero-blurb">
            Computer Science student at the University of London with a passion for
            creative programming, web development and design. I turn ideas into
            interactive, polished digital experiences.
          </p>
          <div className="hero-actions">
            <Link to="/projects" className="btn primary">View my work</Link>
            <Link to="/about" className="btn ghost">About me</Link>
          </div>
        </div>
        <div className="hero-photo">
          <img src={photo.src} alt="Wiqar Ahmed" onError={photo.onError} />
          <div className="photo-fallback" style={{ display: "none" }}>WA</div>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="section">
          <h2 className="section-title"><span className="mono accent">01.</span> Featured Projects</h2>
          <div className="grid">
            {featured.map((p) => <ProjectCard key={p.id} project={p} />)}
          </div>
          <div className="center">
            <Link to="/projects" className="btn ghost">See all projects →</Link>
          </div>
        </section>
      )}
    </>
  );
}
