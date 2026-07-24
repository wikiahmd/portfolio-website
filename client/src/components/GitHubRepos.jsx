import { useEffect, useState } from "react";
import { useReveal } from "../hooks.js";

export default function GitHubRepos() {
  const [repos, setRepos] = useState(null);
  const ref = useReveal();

  useEffect(() => {
    fetch("https://api.github.com/users/wikiahmd/repos?sort=updated&per_page=100")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) =>
        setRepos(
          data
            .filter((r) => !r.fork)
            .sort((a, b) => b.stargazers_count - a.stargazers_count || new Date(b.pushed_at) - new Date(a.pushed_at))
            .slice(0, 6)
        )
      )
      .catch(() => setRepos([]));
  }, []);

  if (!repos || repos.length === 0) return null;

  return (
    <div ref={ref} className="reveal">
      <h2 className="sub-title">Fresh from my GitHub</h2>
      <p className="muted gh-note">Pulled live from github.com/wikiahmd — always up to date.</p>
      <div className="repo-grid">
        {repos.map((r) => (
          <a key={r.id} className="repo-card" href={r.html_url} target="_blank" rel="noreferrer">
            <span className="repo-name mono">{r.name}</span>
            {r.description && <span className="repo-desc">{r.description}</span>}
            <span className="repo-meta mono">
              {r.language && <span className="repo-lang">● {r.language}</span>}
              {r.stargazers_count > 0 && <span>★ {r.stargazers_count}</span>}
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}
