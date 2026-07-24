import { NavLink } from "react-router-dom";
import { useEffect, useState } from "react";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState(
    () => document.documentElement.getAttribute("data-theme") || "dark"
  );
  const link = ({ isActive }) => (isActive ? "nav-link active" : "nav-link");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  return (
    <header className="navbar">
      <NavLink to="/" className="logo" onClick={() => setOpen(false)}>
        <span className="logo-mark" aria-hidden="true">&lt;/&gt;</span> Wiqar<span className="accent">.dev</span>
      </NavLink>

      <div className="nav-right">
        <button
          className="theme-toggle"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          aria-pressed={theme === "light"}
          title={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
        >
          {theme === "dark" ? "☀️" : "🌙"}
        </button>
        <button
          className="nav-toggle"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="site-nav"
        >
          ☰
        </button>
      </div>

      <nav
        id="site-nav"
        aria-label="Main navigation"
        className={open ? "nav-links open" : "nav-links"}
        onClick={() => setOpen(false)}
      >
        <NavLink to="/" className={link} end>Home</NavLink>
        <NavLink to="/projects" className={link}>Projects</NavLink>
        <NavLink to="/about" className={link}>About</NavLink>
        <NavLink to="/credentials" className={link}>Credentials</NavLink>
        <NavLink to="/contact" className={link}>Contact</NavLink>
      </nav>
    </header>
  );
}
