import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-links">
        <a href="https://github.com/wikiahmd" target="_blank" rel="noreferrer">GitHub</a>
        <a href="https://www.linkedin.com/in/wiqar-ahmed-62ba0526b/" target="_blank" rel="noreferrer">LinkedIn</a>
        <a href="mailto:wiqar0001@gmail.com">Email</a>
        <Link to="/admin">Admin</Link>
      </div>
      <p>© {new Date().getFullYear()} Wiqar Ahmed · Built with React, Express &amp; MySQL</p>
    </footer>
  );
}
