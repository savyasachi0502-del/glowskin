import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Leaf, Loader2, Lock, Mail, ShieldCheck } from 'lucide-react';
import { api, getAuthToken, setAuthToken } from '../../services/api.js';
import '../../styles/admin.css';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      setChecking(false);
      return;
    }
    api
      .getMe()
      .then((user) => {
        if (user?.role === 'admin') {
          navigate('/admin', { replace: true });
        } else {
          setAuthToken('');
          setChecking(false);
        }
      })
      .catch(() => {
        setAuthToken('');
        setChecking(false);
      });
  }, [navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Please enter a valid administrator email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);
    try {
      const data = await api.adminLogin(trimmedEmail, password);
      setAuthToken(data.access_token);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <div className="admin-auth-page">
        <div className="admin-auth-loading">
          <Loader2 size={24} className="spin" />
          <span>Checking session...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-auth-page">
      <div className="admin-auth-card">
        <Link to="/" className="admin-back-link">
          <ArrowLeft size={14} /> Back to GlowSkin
        </Link>

        <div className="admin-auth-brand">
          <span className="admin-brand-icon">
            <Leaf size={22} />
          </span>
          <div>
            <strong>GlowSkin</strong>
            <small>ADMIN PORTAL</small>
          </div>
        </div>

        <div className="admin-auth-heading">
          <span className="admin-kicker">
            <ShieldCheck size={13} /> AUTHORIZED ACCESS ONLY
          </span>
          <h1>Sign in to Admin</h1>
          <p>Manage products, ingredients, articles, reviews, users, and GlowSkin AI.</p>
        </div>

        {error && (
          <div className="admin-alert error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="admin-auth-form" noValidate>
          <label>
            Administrator Email
            <div className="admin-input-icon">
              <Mail size={16} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@glowskin.app"
                autoComplete="email"
                required
              />
            </div>
          </label>

          <label>
            Password
            <div className="admin-input-icon">
              <Lock size={16} />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />
            </div>
          </label>

          <button type="submit" className="admin-btn primary full" disabled={loading}>
            {loading ? (
              <>
                <Loader2 size={16} className="spin" /> Signing in...
              </>
            ) : (
              'Sign in to Dashboard'
            )}
          </button>
        </form>

        <p className="admin-auth-hint">
          Protected by JWT authentication and administrator role verification. Make sure the FastAPI
          backend and MongoDB are running.
        </p>
      </div>
    </div>
  );
}
