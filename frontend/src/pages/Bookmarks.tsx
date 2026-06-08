import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PostCard, type Post } from '../components/PostCard';
import { Bookmark, Search, ArrowLeft } from 'lucide-react';

export const Bookmarks: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    fetchBookmarks();
  }, [user]);

  const fetchBookmarks = async () => {
    setLoading(true);
    setError('');
    const token = localStorage.getItem('inkspire-token');

    try {
      const res = await fetch('/api/posts/bookmarks', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        const data = await res.json();
        setPosts(data.posts || []);
      } else {
        setError('Failed to load bookmarked articles.');
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred connecting to the server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container animate-fade-up" style={{ padding: '2rem 1.5rem' }}>
      
      {/* Back button */}
      <Link
        to="/"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.25rem',
          fontSize: '0.85rem',
          fontWeight: 600,
          color: 'hsl(var(--muted-foreground-hsl))',
          marginBottom: '2rem',
        }}
      >
        <ArrowLeft size={16} /> Back to Home
      </Link>

      <h1
        style={{
          fontSize: '2rem',
          fontWeight: 800,
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
        }}
      >
        <Bookmark size={28} style={{ color: 'hsl(var(--primary-hsl))' }} />
        Your Bookmarks
      </h1>

      <p style={{ color: 'hsl(var(--muted-foreground-hsl))', marginBottom: '2.5rem', fontSize: '0.95rem' }}>
        A collection of all articles and stories you have saved for reading later.
      </p>

      {/* Loading state */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem 0' }}>
          <div className="loading-spinner"></div>
        </div>
      ) : error ? (
        <p style={{ color: 'red', textAlign: 'center' }}>{error}</p>
      ) : posts.length === 0 ? (
        <div className="glass-card" style={{ padding: '4rem', textAlign: 'center', maxWidth: '500px', margin: '0 auto' }}>
          <Bookmark size={48} style={{ color: 'hsl(var(--muted-foreground-hsl))', marginBottom: '1.25rem' }} />
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>No bookmarks yet</h3>
          <p style={{ color: 'hsl(var(--muted-foreground-hsl))', fontSize: '0.9rem', marginBottom: '1.5rem', lineHeight: '1.5' }}>
            Articles you bookmark will appear here so you can read them at any time.
          </p>
          <Link to="/" className="btn btn-primary">
            Explore Stories
          </Link>
        </div>
      ) : (
        <div className="post-grid">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
};
