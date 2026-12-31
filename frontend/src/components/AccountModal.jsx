import React, { useState } from 'react';
import {
  Bell,
  Bookmark,
  Clock,
  Heart,
  Loader2,
  LogOut,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { api } from '../services/api.js';

export default function AccountModal({
  open,
  onClose,
  user,
  onLogin,
  onLogout,
  skinProfile,
  analysisHistory,
  products,
  savedIds,
  articles,
  bookmarkedIds,
  expiryItems,
  onRemoveExpiry,
  notifications,
  onToggleNotification,
}) {
  const [authMode, setAuthMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('overview');

  if (!open) return null;

  const savedProducts = products.filter((p) => savedIds.includes(p.id));
  const savedArticles = articles.filter((a) => bookmarkedIds.includes(a.id));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const data =
        authMode === 'register'
          ? await api.registerUser(name.trim() || email.split('@')[0], email.trim(), password)
          : await api.loginUser(email.trim(), password);

      onLogin(
        {
          id: data.user.id,
          name: data.user.name,
          email: data.user.email,
          role: data.user.role,
          joined: data.user.created_at
            ? new Date(data.user.created_at).toLocaleDateString()
            : new Date().toLocaleDateString(),
        },
        data.access_token,
      );
      setPassword('');
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal-card dashboard-modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close account modal">
          <X size={18} />
        </button>

        {!user ? (
          <div className="auth-panel">
            <span className="section-kicker">GLOWSKIN ACCOUNT</span>
            <h3>{authMode === 'login' ? 'Welcome back.' : 'Create your account.'}</h3>
            <p className="modal-description">
              Sign in with your GlowSkin account (backed by JWT authentication & encrypted password
              hashing on the API server).
            </p>

            <div className="auth-switch">
              <button
                type="button"
                className={authMode === 'login' ? 'selected' : ''}
                onClick={() => {
                  setAuthMode('login');
                  setError('');
                }}
              >
                Login
              </button>
              <button
                type="button"
                className={authMode === 'register' ? 'selected' : ''}
                onClick={() => {
                  setAuthMode('register');
                  setError('');
                }}
              >
                Register
              </button>
            </div>

            {error && (
              <div className="admin-alert error" role="alert" style={{ marginBottom: 12 }}>
                {error}
              </div>
            )}

            <form className="auth-form" onSubmit={handleSubmit}>
              {authMode === 'register' && (
                <label>
                  Full name
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Ananya Rao"
                    required
                  />
                </label>
              )}
              <label>
                Email address
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </label>
              <label>
                Password
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  required
                />
              </label>
              <button type="submit" className="button button-dark" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 size={15} className="spin" /> Please wait...
                  </>
                ) : authMode === 'login' ? (
                  'Sign in to GlowSkin'
                ) : (
                  'Create account'
                )}
              </button>
            </form>
          </div>
        ) : (
          <div className="dashboard-body">
            <div className="dashboard-head">
              <div className="user-avatar">
                <User size={22} />
              </div>
              <div>
                <span className="section-kicker">USER DASHBOARD · {user.role}</span>
                <h3>{user.name}</h3>
                <small>{user.email} · Joined {user.joined}</small>
              </div>
              <button type="button" className="button button-outline logout-btn" onClick={onLogout}>
                <LogOut size={14} /> Logout
              </button>
            </div>

            <div className="dash-tabs">
              <button type="button" className={tab === 'overview' ? 'active' : ''} onClick={() => setTab('overview')}>
                Overview
              </button>
              <button type="button" className={tab === 'saved' ? 'active' : ''} onClick={() => setTab('saved')}>
                Saved ({savedProducts.length + savedArticles.length})
              </button>
              <button type="button" className={tab === 'expiry' ? 'active' : ''} onClick={() => setTab('expiry')}>
                Expiry ({expiryItems.length})
              </button>
              <button type="button" className={tab === 'settings' ? 'active' : ''} onClick={() => setTab('settings')}>
                Settings
              </button>
            </div>

            {tab === 'overview' && (
              <div className="dash-pane">
                <div className="dash-kpi-grid">
                  <div className="dash-kpi">
                    <Sparkles size={16} />
                    <span>Skin profile</span>
                    <strong>{skinProfile ? skinProfile.shortLabel : 'Not set'}</strong>
                  </div>
                  <div className="dash-kpi">
                    <Heart size={16} />
                    <span>Saved products</span>
                    <strong>{savedProducts.length}</strong>
                  </div>
                  <div className="dash-kpi">
                    <Bookmark size={16} />
                    <span>Saved articles</span>
                    <strong>{savedArticles.length}</strong>
                  </div>
                  <div className="dash-kpi">
                    <Clock size={16} />
                    <span>Analysis runs</span>
                    <strong>{analysisHistory.length}</strong>
                  </div>
                </div>

                {analysisHistory.length > 0 && (
                  <div className="dash-section">
                    <span className="section-kicker">SKIN ANALYSIS HISTORY</span>
                    <div className="dash-list">
                      {analysisHistory.slice(0, 4).map((entry, idx) => (
                        <div className="dash-list-item" key={`${entry.date}-${idx}`}>
                          <strong>{entry.headline}</strong>
                          <small>
                            {entry.date} · Focus: {entry.focus}
                          </small>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {tab === 'saved' && (
              <div className="dash-pane">
                <span className="section-kicker">SAVED PRODUCTS</span>
                <div className="dash-list">
                  {savedProducts.length === 0 ? (
                    <p className="modal-small-copy">No saved products yet.</p>
                  ) : (
                    savedProducts.map((p) => (
                      <div className="dash-list-item" key={p.id}>
                        <strong>{p.icon} {p.name}</strong>
                        <small>{p.brand} · ${p.price}.00</small>
                      </div>
                    ))
                  )}
                </div>

                <span className="section-kicker" style={{ display: 'block', marginTop: 18 }}>
                  BOOKMARKED ARTICLES
                </span>
                <div className="dash-list">
                  {savedArticles.length === 0 ? (
                    <p className="modal-small-copy">No bookmarked articles yet.</p>
                  ) : (
                    savedArticles.map((a) => (
                      <div className="dash-list-item" key={a.id}>
                        <strong>{a.title}</strong>
                        <small>{a.tag} · {a.time}</small>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {tab === 'expiry' && (
              <div className="dash-pane">
                <span className="section-kicker">PRODUCT EXPIRY REMINDERS (PAO)</span>
                <p className="modal-small-copy">
                  Open any product card and click “Log opened date” to track when it should be replaced.
                </p>
                <div className="dash-list">
                  {expiryItems.length === 0 ? (
                    <p className="modal-small-copy">No opened products logged yet.</p>
                  ) : (
                    expiryItems.map((item) => (
                      <div className="dash-list-item row" key={item.id}>
                        <div>
                          <strong>{item.name}</strong>
                          <small>
                            Opened: {item.openedOn} · Replace around: {item.expiresOn}
                          </small>
                        </div>
                        <button
                          type="button"
                          className="icon-danger-btn"
                          onClick={() => onRemoveExpiry(item.id)}
                          aria-label={`Remove expiry tracker for ${item.name}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {tab === 'settings' && (
              <div className="dash-pane">
                <span className="section-kicker">
                  <Bell size={12} /> NOTIFICATION PREFERENCES
                </span>
                <div className="settings-list">
                  {[
                    { key: 'morningReminder', label: 'Morning routine & SPF reminder' },
                    { key: 'eveningReminder', label: 'Evening cleanse reminder' },
                    { key: 'expiryAlerts', label: 'Product expiry alerts' },
                    { key: 'weeklyNotes', label: 'Weekly GlowSkin newsletter' },
                  ].map((setting) => (
                    <label className="setting-toggle" key={setting.key}>
                      <span>{setting.label}</span>
                      <input
                        type="checkbox"
                        checked={Boolean(notifications[setting.key])}
                        onChange={() => onToggleNotification(setting.key)}
                      />
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
