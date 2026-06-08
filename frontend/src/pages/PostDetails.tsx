import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CommentSection } from '../components/CommentSection';
import { type Post } from '../components/PostCard';
import { Heart, Bookmark, Calendar, Clock, ArrowLeft, Edit3, Trash2, ArrowRight } from 'lucide-react';

interface ExtendedPost extends Post {
  isLiked: boolean;
  isBookmarked: boolean;
}

export const PostDetails: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [post, setPost] = useState<ExtendedPost | null>(null);
  const [relatedPosts, setRelatedPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [likeLoading, setLikeLoading] = useState(false);
  const [bookmarkLoading, setBookmarkLoading] = useState(false);

  useEffect(() => {
    fetchPostDetails();
  }, [slug]);

  const fetchPostDetails = async () => {
    setLoading(true);
    setError('');
    const token = localStorage.getItem('inkspire-token');
    
    try {
      // 1. Fetch Post details
      const postRes = await fetch(`/api/posts/slug/${slug}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (!postRes.ok) {
        if (postRes.status === 404) {
          setError('Article not found');
        } else {
          setError('Failed to load article details.');
        }
        setLoading(false);
        return;
      }

      const postData = await postRes.json();
      setPost(postData.post);

      // 2. Fetch Related Posts
      const relatedRes = await fetch(`/api/posts/related/${slug}`);
      if (relatedRes.ok) {
        const relatedData = await resDataJson(relatedRes);
        setRelatedPosts(relatedData.posts || []);
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred connecting to the server.');
    } finally {
      setLoading(false);
    }
  };

  const resDataJson = async (res: Response) => {
    return await res.json();
  };

  const handleLikeToggle = async () => {
    if (!user) {
      navigate('/auth');
      return;
    }
    if (!post || likeLoading) return;

    setLikeLoading(true);
    const token = localStorage.getItem('inkspire-token');

    try {
      const res = await fetch(`/api/posts/${post.id}/like`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        const data = await res.json();
        setPost((prev) => {
          if (!prev) return null;
          return {
            ...prev,
            isLiked: data.liked,
            _count: {
              ...prev._count,
              likes: data.liked ? prev._count.likes + 1 : prev._count.likes - 1,
            },
          };
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLikeLoading(false);
    }
  };

  const handleBookmarkToggle = async () => {
    if (!user) {
      navigate('/auth');
      return;
    }
    if (!post || bookmarkLoading) return;

    setBookmarkLoading(true);
    const token = localStorage.getItem('inkspire-token');

    try {
      const res = await fetch(`/api/posts/${post.id}/bookmark`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        const data = await res.json();
        setPost((prev) => {
          if (!prev) return null;
          return {
            ...prev,
            isBookmarked: data.bookmarked,
          };
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setBookmarkLoading(false);
    }
  };

  const handleDeletePost = async () => {
    if (!post || !window.confirm('Are you sure you want to delete this article? This action cannot be undone.')) return;

    const token = localStorage.getItem('inkspire-token');
    try {
      const res = await fetch(`/api/posts/${post.id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        navigate('/');
      } else {
        alert('Failed to delete post.');
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred deleting post.');
    }
  };

  const handleCommentsCountChange = (count: number) => {
    setPost((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        _count: {
          ...prev._count,
          comments: count,
        },
      };
    });
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 4.5rem)' }}>
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="container" style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
        <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Oops!</h2>
        <p style={{ color: 'hsl(var(--muted-foreground-hsl))', marginBottom: '2rem' }}>{error || 'Article not found.'}</p>
        <Link to="/" className="btn btn-primary">
          <ArrowLeft size={16} /> Back to Homepage
        </Link>
      </div>
    );
  }

  const formattedDate = new Date(post.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const canEditOrDelete = user && (user.id === post.authorId || user.role === 'ADMIN');

  return (
    <div className="container animate-fade-up" style={{ padding: '2rem 1.5rem', maxWidth: '820px' }}>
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
        onMouseOver={(e) => (e.currentTarget.style.color = 'hsl(var(--foreground-hsl))')}
        onMouseOut={(e) => (e.currentTarget.style.color = 'hsl(var(--muted-foreground-hsl))')}
      >
        <ArrowLeft size={16} /> Back to stories
      </Link>

      {/* Article Header info */}
      <header style={{ marginBottom: '2rem' }}>
        <span className="badge" style={{ marginBottom: '1rem' }}>
          {post.category}
        </span>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, lineHeight: '1.2', marginBottom: '1.5rem', lineBreak: 'anywhere' }}>
          {post.title}
        </h1>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
            borderBottom: '1px solid hsl(var(--border-hsl))',
            paddingBottom: '1.5rem',
          }}
        >
          {/* Author Card */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <img
              src={post.author.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(post.author.name)}`}
              alt={post.author.name}
              style={{
                width: '2.5rem',
                height: '2.5rem',
                borderRadius: '50%',
                border: '1px solid hsl(var(--border-hsl))',
                objectFit: 'cover',
              }}
            />
            <div>
              <p style={{ fontWeight: 700, fontSize: '0.95rem' }}>{post.author.name}</p>
              <span
                style={{
                  fontSize: '0.75rem',
                  color: 'hsl(var(--muted-foreground-hsl))',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <Calendar size={12} /> {formattedDate}
                <span>&bull;</span>
                <Clock size={12} /> {post.readingTime}
              </span>
            </div>
          </div>

          {/* Manage Buttons for Author */}
          {canEditOrDelete && (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <Link to={`/edit/${post.slug}`} className="btn btn-secondary" style={{ padding: '0.4rem 0.85rem', fontSize: '0.8rem' }}>
                <Edit3 size={14} /> Edit
              </Link>
              <button
                onClick={handleDeletePost}
                className="btn btn-ghost"
                style={{ padding: '0.4rem 0.85rem', fontSize: '0.8rem', color: 'hsl(0 84.2% 60.2%)' }}
              >
                <Trash2 size={14} /> Delete
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Featured Cover Image */}
      <div
        style={{
          borderRadius: 'var(--radius)',
          overflow: 'hidden',
          aspectRatio: '16/9',
          boxShadow: 'var(--shadow-md)',
          marginBottom: '2.5rem',
        }}
      >
        {post.featuredImage ? (
          <img src={post.featuredImage} alt={post.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <div
            style={{
              width: '100%',
              height: '100%',
              background: 'linear-gradient(135deg, hsl(var(--primary-hsl)), #a855f7)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '2rem',
              fontWeight: 800,
              padding: '2rem',
              textAlign: 'center',
            }}
          >
            {post.title}
          </div>
        )}
      </div>

      {/* Action panel (Likes & Bookmarks) */}
      <div
        className="glass-card"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.75rem 1.5rem',
          borderRadius: 'var(--radius-sm)',
          marginBottom: '2rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          {/* Like */}
          <button
            onClick={handleLikeToggle}
            disabled={likeLoading}
            className="comment-btn"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.9rem',
              color: post.isLiked ? 'hsl(0 84.2% 60.2%)' : 'inherit',
            }}
          >
            <Heart size={20} style={{ fill: post.isLiked ? 'currentColor' : 'none' }} />
            <span>{post._count.likes} Likes</span>
          </button>
        </div>

        {/* Bookmark */}
        <button
          onClick={handleBookmarkToggle}
          disabled={bookmarkLoading}
          className="comment-btn"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.9rem',
            color: post.isBookmarked ? 'hsl(var(--primary-hsl))' : 'inherit',
          }}
        >
          <Bookmark size={20} style={{ fill: post.isBookmarked ? 'currentColor' : 'none' }} />
          <span>{post.isBookmarked ? 'Saved' : 'Save Bookmark'}</span>
        </button>
      </div>

      {/* Main Post Content */}
      <article
        style={{
          fontSize: '1.1rem',
          lineHeight: '1.8',
          letterSpacing: '-0.003em',
          color: 'hsl(var(--foreground-hsl))',
          marginBottom: '4rem',
        }}
      >
        {post.content.split('\n\n').map((paragraph, idx) => (
          <p key={idx} style={{ marginBottom: '1.5rem', lineBreak: 'anywhere', whiteSpace: 'pre-line' }}>
            {paragraph}
          </p>
        ))}

        {/* Tags Row */}
        {post.tags && post.tags.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '2.5rem' }}>
            {post.tags.map((tag) => (
              <span
                key={tag}
                style={{
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  padding: '0.25rem 0.75rem',
                  borderRadius: '9999px',
                  backgroundColor: 'hsl(var(--secondary-hsl))',
                  color: 'hsl(var(--secondary-foreground-hsl))',
                }}
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </article>

      {/* Related Posts Section */}
      {relatedPosts.length > 0 && (
        <section
          style={{
            borderTop: '1px solid hsl(var(--border-hsl))',
            paddingTop: '3rem',
            marginBottom: '3rem',
          }}
        >
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1.5rem' }}>Related Stories</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
            {relatedPosts.map((rPost) => (
              <div
                key={rPost.id}
                className="glass-card glass-card-hover"
                style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}
              >
                <span className="badge" style={{ fontSize: '0.65rem' }}>
                  {rPost.category}
                </span>
                <h4 style={{ fontSize: '1.05rem', fontWeight: 700 }}>
                  <Link to={`/posts/${rPost.slug}`} style={{ color: 'inherit' }}>
                    {rPost.title}
                  </Link>
                </h4>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'hsl(var(--muted-foreground-hsl))', marginTop: 'auto' }}>
                  <span>{rPost.readingTime}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Heart size={12} /> {rPost._count.likes}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Comments Section Component */}
      <CommentSection
        postId={post.id}
        postAuthorId={post.authorId}
        onCommentsCountChange={handleCommentsCountChange}
      />
    </div>
  );
};
