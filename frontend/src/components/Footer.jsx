import React from 'react';
import { Link } from 'react-router-dom';
import { Leaf } from 'lucide-react';

export default function Footer({ siteSettings, onOpenAccount }) {
  return (
    <footer className="footer">
      <div className="footer-brand">
        <a className="brand" href="#home">
          <span className="brand-mark">
            <Leaf size={24} />
          </span>
          <span>
            {siteSettings.brandName}
            <small>{siteSettings.tagline}</small>
          </span>
        </a>
        <p>Everyday skincare, with a little more understanding.</p>
        <p className="footer-contact">{siteSettings.contactEmail}</p>
      </div>
      <div className="footer-links">
        <a href="#home">Home</a>
        <a href="#home-hub">My Hub</a>
        <a href="#products">Products</a>
        <a href="#ingredients">Ingredients</a>
        <a href="#analysis">Skin check-in</a>
        <a href="#routine">My routine</a>
        <a href="#learn">Skin notes</a>
        <a href="#assistant">Ask GlowSkin</a>
        <button type="button" className="footer-link-btn" onClick={onOpenAccount}>
          Account
        </button>
        <Link to="/admin" className="footer-link-btn">
          Admin
        </Link>
      </div>
      <span className="copyright">
        © 2026 {siteSettings.brandName} · Made for every kind of skin.
      </span>
    </footer>
  );
}
