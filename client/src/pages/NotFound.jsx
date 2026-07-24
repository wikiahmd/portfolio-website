import { Link } from "react-router-dom";
import { usePageMeta } from "../hooks.js";

export default function NotFound() {
  usePageMeta("Page not found");
  return (
    <section className="section page-top notfound">
      <p className="mono accent">404</p>
      <h1>Page not found</h1>
      <p className="muted">The page you're looking for doesn't exist or has moved.</p>
      <Link to="/" className="btn primary">Back to home</Link>
    </section>
  );
}
