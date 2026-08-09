'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

export default function SignupPage() {
  const { signup } = useAuth();

  const [form, setForm]       = useState({ name: '', email: '', password: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signup(form);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card animate-fade-up w-full max-w-md p-8 sm:p-10">
      {/* Header */}
      <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <div style={{
          width: 48, height: 48, borderRadius: '0.75rem',
          background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 1rem',
          fontSize: '1.5rem',
        }}>
          🏋️
        </div>
        <h1 style={{ fontSize: '1.625rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.375rem' }}>
          Start your journey
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
          Create your AI Fitness Coach account
        </p>
      </div>

      {/* Error banner */}
      {error && <div className="error-banner" style={{ marginBottom: '1.25rem' }}>{error}</div>}

      {/* Form */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div>
          <label htmlFor="signup-name" style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
            Full name
          </label>
          <input
            id="signup-name"
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Jane Smith"
            autoComplete="name"
            required
            className="form-input"
          />
        </div>

        <div>
          <label htmlFor="signup-email" style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
            Email address
          </label>
          <input
            id="signup-email"
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
            autoComplete="email"
            required
            className="form-input"
          />
        </div>

        <div>
          <label htmlFor="signup-password" style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
            Password
          </label>
          <input
            id="signup-password"
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Min 8 chars — uppercase, number, symbol"
            autoComplete="new-password"
            required
            minLength={8}
            className="form-input"
          />
          <p style={{ marginTop: '0.375rem', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
            Must include uppercase, lowercase, number and special character.
          </p>
        </div>

        <button
          id="signup-submit"
          type="submit"
          disabled={loading}
          className="btn-primary"
          style={{ marginTop: '0.5rem' }}
        >
          {loading ? <><span className="spinner" /> Creating account…</> : 'Create account'}
        </button>
      </form>

      {/* Footer */}
      <p style={{ textAlign: 'center', marginTop: '1.75rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
        Already have an account?{' '}
        <Link href="/login" style={{ color: 'var(--accent)', fontWeight: 600, textDecoration: 'none' }}>
          Sign in
        </Link>
      </p>
    </div>
  );
}
