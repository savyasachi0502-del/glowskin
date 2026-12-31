import React, { useState } from 'react';
import { ArrowRight, Check, Mail } from 'lucide-react';

export default function NewsletterSection({ subscribedEmail, onSubscribe }) {
  const [email, setEmail] = useState(subscribedEmail || '');
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const cleaned = email.trim();
    if (!cleaned || !cleaned.includes('@') || !cleaned.includes('.')) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    onSubscribe(cleaned);
  };

  return (
    <section className="newsletter-section">
      <div className="newsletter-card">
        <div className="newsletter-copy">
          <span className="section-kicker">STAY IN THE GLOW</span>
          <h2>Gentle skincare notes, weekly.</h2>
          <p>Seasonal tips, ingredient guides, and simple routine ideas—never cluttered.</p>
        </div>

        {subscribedEmail ? (
          <div className="newsletter-done">
            <Check size={18} />
            <span>
              You’re on the list with <strong>{subscribedEmail}</strong>. Welcome to GlowSkin!
            </span>
          </div>
        ) : (
          <form className="newsletter-form" onSubmit={handleSubmit}>
            <div className="newsletter-input-wrap">
              <Mail size={16} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                aria-label="Email address"
              />
            </div>
            <button type="submit" className="button button-dark">
              Subscribe <ArrowRight size={15} />
            </button>
            {error && <span className="newsletter-error">{error}</span>}
          </form>
        )}
      </div>
    </section>
  );
}
