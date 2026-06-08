import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setStatus('loading');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (res.ok) {
        setStatus('success');
        setMessage(data.message || 'Subscribed successfully!');
        setEmail('');
      } else {
        setStatus('error');
        setMessage(data.message || 'Failed to subscribe.');
      }
    } catch (err) {
      console.error(err);
      setStatus('error');
      setMessage('An error occurred. Please try again.');
    }
  };

  return (
    <footer
      style={{
        backgroundColor: 'hsl(var(--card-hsl))',
        borderTop: '1px solid hsl(var(--border-hsl))',
        padding: '4rem 0 2rem 0',
        marginTop: 'auto',
      }}
    >
      <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '3rem' }}>
        {/* Brand Section */}
        <div>
          <Link to="/" className="logo" style={{ marginBottom: '1rem' }}>
            <span style={{ fontSize: '1.5rem' }}>🖋️</span>
            <span>Inkspire</span>
          </Link>
          <p style={{ color: 'hsl(var(--muted-foreground-hsl))', fontSize: '0.9rem', marginTop: '0.75rem', lineHeight: '1.6' }}>
            A space to share insights, tutorials, stories, and ideas. Write down your inspirations and discuss them with the community.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.25rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Quick Links
          </h3>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem' }}>
            <li>
              <Link to="/" style={{ color: 'hsl(var(--muted-foreground-hsl))' }} onMouseOver={(e) => (e.currentTarget.style.color = 'hsl(var(--foreground-hsl))')} onMouseOut={(e) => (e.currentTarget.style.color = 'hsl(var(--muted-foreground-hsl))')}>
                All Articles
              </Link>
            </li>
            <li>
              <Link to="/bookmarks" style={{ color: 'hsl(var(--muted-foreground-hsl))' }} onMouseOver={(e) => (e.currentTarget.style.color = 'hsl(var(--foreground-hsl))')} onMouseOut={(e) => (e.currentTarget.style.color = 'hsl(var(--muted-foreground-hsl))')}>
                Saved Bookmarks
              </Link>
            </li>
            <li>
              <Link to="/write" style={{ color: 'hsl(var(--muted-foreground-hsl))' }} onMouseOver={(e) => (e.currentTarget.style.color = 'hsl(var(--foreground-hsl))')} onMouseOut={(e) => (e.currentTarget.style.color = 'hsl(var(--muted-foreground-hsl))')}>
                Publish Article
              </Link>
            </li>
          </ul>
        </div>

        {/* Categories */}
        <div>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.25rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Categories
          </h3>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem' }}>
            <li>
              <Link to="/?category=technology" style={{ color: 'hsl(var(--muted-foreground-hsl))' }} onMouseOver={(e) => (e.currentTarget.style.color = 'hsl(var(--foreground-hsl))')} onMouseOut={(e) => (e.currentTarget.style.color = 'hsl(var(--muted-foreground-hsl))')}>
                Technology
              </Link>
            </li>
            <li>
              <Link to="/?category=design" style={{ color: 'hsl(var(--muted-foreground-hsl))' }} onMouseOver={(e) => (e.currentTarget.style.color = 'hsl(var(--foreground-hsl))')} onMouseOut={(e) => (e.currentTarget.style.color = 'hsl(var(--muted-foreground-hsl))')}>
                Design
              </Link>
            </li>
            <li>
              <Link to="/?category=lifestyle" style={{ color: 'hsl(var(--muted-foreground-hsl))' }} onMouseOver={(e) => (e.currentTarget.style.color = 'hsl(var(--foreground-hsl))')} onMouseOut={(e) => (e.currentTarget.style.color = 'hsl(var(--muted-foreground-hsl))')}>
                Lifestyle
              </Link>
            </li>
            <li>
              <Link to="/?category=travel" style={{ color: 'hsl(var(--muted-foreground-hsl))' }} onMouseOver={(e) => (e.currentTarget.style.color = 'hsl(var(--foreground-hsl))')} onMouseOut={(e) => (e.currentTarget.style.color = 'hsl(var(--muted-foreground-hsl))')}>
                Travel
              </Link>
            </li>
          </ul>
        </div>

        {/* Newsletter Subscription */}
        <div>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.25rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Newsletter
          </h3>
          <p style={{ color: 'hsl(var(--muted-foreground-hsl))', fontSize: '0.85rem', marginBottom: '1rem', lineHeight: '1.5' }}>
            Subscribe to receive our latest articles and updates right in your inbox.
          </p>

          <form onSubmit={handleSubscribe} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <input
              type="email"
              placeholder="Your email address"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
              style={{ padding: '0.625rem 0.75rem', fontSize: '0.85rem' }}
              disabled={status === 'loading'}
            />
            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.625rem 1rem', fontSize: '0.85rem' }}
              disabled={status === 'loading'}
            >
              {status === 'loading' ? 'Subscribing...' : 'Subscribe'}
            </button>
          </form>

          {status === 'success' && (
            <p style={{ color: '#10b981', fontSize: '0.8rem', marginTop: '0.5rem', fontWeight: 600 }}>{message}</p>
          )}
          {status === 'error' && (
            <p style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '0.5rem', fontWeight: 600 }}>{message}</p>
          )}
        </div>
      </div>

      {/* Copyright */}
      <div
        className="container"
        style={{
          borderTop: '1px solid hsl(var(--border-hsl))',
          marginTop: '3rem',
          paddingTop: '1.5rem',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          fontSize: '0.8rem',
          color: 'hsl(var(--muted-foreground-hsl))',
        }}
      >
        <p>&copy; {new Date().getFullYear()} Inkspire. All rights reserved.</p>
        <p>Built with React, Express, Prisma, and MongoDB.</p>
      </div>
    </footer>
  );
};
