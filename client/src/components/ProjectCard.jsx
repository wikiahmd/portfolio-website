import { Link } from "react-router-dom";

export default function ProjectCard({ project }) {
  return (
    <article className="card">
      <Link to={`/projects/${project.id}`} className="card-image">
        {project.image_url ? (
          <img src={project.image_url} alt={project.title} loading="lazy" />
        ) : (
          <div className="card-placeholder">{"{ }"}</div>
        )}
        {!!project.featured && <span className="badge">★ Featured</span>}
        {project.video_url && <span className="badge video-badge">▶ Video</span>}
      </Link>
      <div className="card-body">
        <h3>
          <Link to={`/projects/${project.id}`} className="card-title-link">
            {project.title}
          </Link>
        </h3>
        <p>{project.description}</p>
        {project.tech && (
          <div className="tags">
            {project.tech.split(",").map((t) => (
              <span className="tag" key={t}>{t.trim()}</span>
            ))}
          </div>
        )}
        <div className="card-links">
          <Link to={`/projects/${project.id}`}>Details →</Link>
          {project.github_url && (
            <a href={project.github_url} target="_blank" rel="noreferrer">Code →</a>
          )}
          {project.live_url && (
            <a href={project.live_url} target="_blank" rel="noreferrer">Live →</a>
          )}
        </div>
      </div>
    </article>
  );
}
