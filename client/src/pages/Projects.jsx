import { useEffect, useMemo, useState } from "react";
import ProjectCard from "../components/ProjectCard.jsx";
import GitHubRepos from "../components/GitHubRepos.jsx";
import { usePageMeta } from "../hooks.js";

export default function Projects() {
  usePageMeta("Projects", "Coding and design projects by Wiqar Ahmed — web apps, creative programming and 3D work.");
  const [projects, setProjects] = useState(null);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    fetch("/api/projects")
      .then((r) => r.json())
      .then(setProjects)
      .catch(() => setError(true));
  }, []);

  const techs = useMemo(() => {
    if (!projects) return [];
    const set = new Set();
    projects.forEach((p) =>
      (p.tech || "").split(",").forEach((t) => t.trim() && set.add(t.trim()))
    );
    return ["All", ...set];
  }, [projects]);

  const visible = useMemo(() => {
    if (!projects) return [];
    if (filter === "All") return projects;
    return projects.filter((p) =>
      (p.tech || "").split(",").map((t) => t.trim()).includes(filter)
    );
  }, [projects, filter]);

  return (
    <section className="section page-top">
      <h2 className="section-title"><span className="mono accent">02.</span> Projects</h2>

      {techs.length > 2 && (
        <div className="filter-bar">
          {techs.map((t) => (
            <button
              key={t}
              className={filter === t ? "filter-chip active" : "filter-chip"}
              onClick={() => setFilter(t)}
            >
              {t}
            </button>
          ))}
        </div>
      )}

      {error && <p className="muted">Couldn't load projects — is the server running?</p>}
      {!projects && !error && <p className="muted">Loading…</p>}
      {projects && visible.length === 0 && (
        <p className="muted">No projects match this filter.</p>
      )}
      {!projects && !error ? (
        <div className="grid" aria-hidden="true">
          {[1, 2, 3].map((i) => <div className="card skeleton" key={i} />)}
        </div>
      ) : (
        <div className="grid">
          {visible.map((p) => <ProjectCard key={p.id} project={p} />)}
        </div>
      )}

      <GitHubRepos />
    </section>
  );
}
