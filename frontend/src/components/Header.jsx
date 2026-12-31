import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Leaf,
  Menu,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'home-hub', label: 'My Hub' },
  { id: 'products', label: 'Products' },
  { id: 'ingredients', label: 'Ingredients' },
  { id: 'analysis', label: 'Skin Quiz' },
  { id: 'routine', label: 'My Routine' },
  { id: 'learn', label: 'Learn' },
];

export default function Header({
  savedCount = 0,
  siteSettings,
  theme,
  onToggleTheme,
  user,
  onOpenAccount,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState('home');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 18);
      const scrollPos = window.scrollY + 140;
      let current = 'home';
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= scrollPos) {
          current = item.id;
        }
      }
      setActiveId(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      {siteSettings.showBanner && (
        <div className="announcement-bar">
          <span>🌿 New: Explore our Ingredients Encyclopedia, Product Compare, and Hydration Tracker.</span>
        </div>
      )}
      <header className={`topbar ${scrolled ? 'scrolled' : ''}`}>
        <a className="brand" href="#home" aria-label={`${siteSettings.brandName} Home`}>
          <span className="brand-mark">
            <Leaf size={23} />
          </span>
          <span>
            {siteSettings.brandName}
            <small>{siteSettings.tagline}</small>
          </span>
        </a>

        <nav className={mobileOpen ? 'nav-links open' : 'nav-links'} aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={activeId === item.id ? 'active' : ''}
              onClick={() => setMobileOpen(false)}
            >
              {item.label}
              {item.id === 'products' && savedCount > 0 && (
                <span className="nav-badge" aria-label={`${savedCount} saved`}>
                  {savedCount}
                </span>
              )}
            </a>
          ))}
        </nav>

        <div className="topbar-actions">
          <button
            type="button"
            className="util-icon-btn"
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <Link
            to="/admin"
            className="util-icon-btn"
            title="Admin Dashboard"
            aria-label="Open Admin Dashboard"
          >
            <ShieldCheck size={16} />
          </Link>

          <button
            type="button"
            className="util-icon-btn"
            onClick={onOpenAccount}
            title={user ? user.name : 'Account'}
            aria-label="Open User Account"
          >
            <User size={16} />
          </button>

          <a href="#assistant" className="nav-cta">
            <span className="nav-cta-text">Ask GlowSkin</span> <Sparkles size={14} />
          </a>

          <button
            type="button"
            className="mobile-menu"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </header>
    </>
  );
}
