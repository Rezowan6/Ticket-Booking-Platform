import { CalendarDays, Menu, Ticket } from "lucide-react";
import { useState } from "react";
import { Link, Outlet } from "react-router-dom";
import { ThemeSwitcher } from "@/shared/components/theme/ThemeSwitcher";

export function MainLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <Link className="brand" to="/"><span className="brand-mark"><CalendarDays size={19} /></span><span>eventra<span className="brand-period">.</span></span></Link>
          <nav className={`desktop-nav ${menuOpen ? "is-open" : ""}`} aria-label="Main navigation">
            <a href="#discover" onClick={() => setMenuOpen(false)}>Discover</a>
            <a href="#events" onClick={() => setMenuOpen(false)}>Events</a>
            <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
          </nav>
          <div className="header-actions">
            <ThemeSwitcher />
            <a className="button button-primary header-cta" href="#events">Explore events <Ticket size={16} /></a>
            <button className="icon-button mobile-menu" type="button" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(v => !v)}><Menu size={20} /></button>
          </div>
        </div>
      </header>
      <main><Outlet /></main>
      <footer className="site-footer" id="about">
        <div className="container footer-inner">
          <Link className="brand" to="/"><span className="brand-mark"><CalendarDays size={18} /></span><span>eventra<span className="brand-period">.</span></span></Link>
          <p>Thoughtfully planned. Beautifully experienced.</p><span>© 2026 Eventra. Demo experience.</span>
        </div>
      </footer>
    </div>
  );
}