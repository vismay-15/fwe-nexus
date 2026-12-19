import React, { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { NexusGlyph } from "./NexusGlyph";
import { useScrollProgress } from "./motion";
import "../assets/css/header.css";

// The site-wide menu, identical to the one on vismayloliyaniya.com.
const SITE = [
  { href: "/#about", label: "About" },
  { href: "/#services", label: "Guidance" },
  { href: "/#projects", label: "Projects" },
  { href: "/#tools", label: "Tools" },
  { href: "/#research", label: "Research" },
  { href: "/fwe-nexus/", label: "WEF Nexus", current: true },
  { href: "/#skills", label: "Skills" },
];

// Tabs inside the WEF Nexus section.
const TABS = [
  { to: "/", label: "Overview", short: "Overview", end: true },
  { to: "/research", label: "The research", short: "Research" },
  { to: "/challenges", label: "Challenges", short: "Challenges" },
  { to: "/stakeholders", label: "Stakeholder map", short: "Map" },
  { to: "/now", label: "Then & now", short: "Now" },
];

export const Header = () => {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const progress = useScrollProgress();
  React.useEffect(() => setOpen(false), [location.pathname]);

  return (
    <header className="site-header">
      <div className="topnav">
        <a href="/" className="nav-brand">
          <svg className="nav-mark" viewBox="0 0 64 64" width="42" height="42" aria-hidden="true">
            <path d="M6 48H58" stroke="#1c2432" strokeWidth="4" strokeLinecap="round" />
            <path d="M10 14 24 46 38 14" fill="none" stroke="#0d7a68" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />
            <path d="M46 14V46" stroke="#1c2432" strokeWidth="5" strokeLinecap="round" />
            <path d="M10 14H46" stroke="#1c2432" strokeWidth="2.2" strokeLinecap="round" opacity=".55" />
            <path d="M24 46 46 14" stroke="#1c2432" strokeWidth="2.2" opacity=".55" />
            <g fill="#c9731f">
              <circle cx="10" cy="14" r="4" />
              <circle cx="38" cy="14" r="4" />
              <circle cx="24" cy="47" r="4" />
              <circle cx="46" cy="14" r="4" />
              <circle cx="46" cy="47" r="4" />
            </g>
            <path d="M6 57q6.5-5 13 0t13 0 13 0 13 0" fill="none" stroke="#2f6fc2" strokeWidth="2.6" strokeLinecap="round" />
          </svg>
          <span>
            <span className="nav-text-name">Vismay Loliyaniya</span>
            <span className="nav-text-role">
              GMICE · Educator · Researcher<span className="role-extra"> · Career Advisor</span>
            </span>
          </span>
        </a>
        <ul className="nav-links">
          {SITE.map((l) => (
            <li key={l.href}>
              <a href={l.href} className={l.current ? "is-current" : undefined} aria-current={l.current ? "page" : undefined}>
                {l.label}
              </a>
            </li>
          ))}
          <li>
            <a href="/#contact" className="nav-cta">
              Contact
            </a>
          </li>
        </ul>
        <button
          className={`hamburger${open ? " open" : ""}`}
          aria-label="Toggle navigation"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>
      <div id="mobile-nav" className={`mobile-nav${open ? " open" : ""}`}>
        {SITE.map((l) => (
          <a key={l.href} href={l.href} className={l.current ? "is-current" : undefined}>
            {l.label}
          </a>
        ))}
        <a href="/#contact">Get In Touch</a>
      </div>
      <nav className="subnav" aria-label="WEF Nexus Europe" style={{ position: "relative" }}>
        <span className="read-progress" style={{ width: "100%", transform: `scaleX(${progress})` }} aria-hidden="true" />
        <span className="subnav__title">
          <NexusGlyph sectors={["water", "energy", "food", "ecosystems", "climate"]} type="" size={24} />
          <span>WEF Nexus Europe</span>
        </span>
        <div className="subnav__tabs">
          {TABS.map((t) => (
            <NavLink key={t.to} to={t.to} end={t.end} className={({ isActive }) => (isActive ? "active" : "")}>
              <span className="t-long">{t.label}</span>
              <span className="t-short">{t.short}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </header>
  );
};
