import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, MessageSquare, Heart, Calendar } from 'lucide-react';

export interface Post {
  id: string;
  title: string;
  content: string;
  slug: string;
  featuredImage: string | null;
  category: string;
  tags: string[];
  createdAt: string;
  readingTime: string;
  author: {
    id: string;
    name: string;
    avatar: string | null;
  };
  _count: {
    comments: number;
    likes: number;
  };
}

interface PostCardProps {
  post: Post;
}

export const PostCard: React.FC<PostCardProps> = ({ post }) => {
  const formattedDate = new Date(post.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  // Safe excerpt text
  const cleanExcerpt = post.content
    .replace(/[#*`_\[\]()\-]/g, '') // Strip basic markdown
    .substring(0, 105) + '...';

  // Fallback abstract gradient if image isn't provided
  const gradientSeed = post.title.charCodeAt(0) % 5;
  const gradients = [
    'linear-gradient(135deg, #6366f1, #a855f7)',
    'linear-gradient(135deg, #ec4899, #f43f5e)',
    'linear-gradient(135deg, #3b82f6, #06b6d4)',
    'linear-gradient(135deg, #10b981, #3b82f6)',
    'linear-gradient(135deg, #f59e0b, #e11d48)',
  ];
  const fallbackGradient = gradients[gradientSeed];

  return (
    <article className="glass-card glass-card-hover animate-fade-up" style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '0', overflow: 'hidden' }}>
      {/* Featured Image Link */}
      <Link to={`/posts/${post.slug}`} style={{ display: 'block', overflow: 'hidden', aspectRatio: '16/10', position: 'relative' }}>
        {post.featuredImage ? (
          <img
            src={post.featuredImage}
            alt={post.title}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transition: 'transform 0.4s ease',
            }}
            onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.03)')}
            onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
          />
        ) : (
          <div
            style={{
              width: '100%',
              height: '100%',
              background: fallbackGradient,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontFamily: 'var(--font-heading)',
              fontWeight: 800,
              fontSize: '1.5rem',
              padding: '2rem',
              textAlign: 'center',
              transition: 'transform 0.4s ease',
            }}
            onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.03)')}
            onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
          >
            {post.title}
          </div>
        )}

        <span
          className="badge"
          style={{
            position: 'absolute',
            top: '1rem',
            left: '1rem',
            zIndex: 10,
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
          }}
        >
          {post.category}
        </span>
      </Link>

      {/* Card Body */}
      <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
        <span
          style={{
            fontSize: '0.75rem',
            color: 'hsl(var(--muted-foreground-hsl))',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            marginBottom: '0.5rem',
          }}
        >
          <Calendar size={12} /> {formattedDate}
          <span style={{ margin: '0 0.25rem' }}>&bull;</span>
          <Clock size={12} /> {post.readingTime}
        </span>

        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.75rem', lineBreak: 'anywhere' }}>
          <Link
            to={`/posts/${post.slug}`}
            style={{ color: 'inherit' }}
            onMouseOver={(e) => (e.currentTarget.style.color = 'hsl(var(--primary-hsl))')}
            onMouseOut={(e) => (e.currentTarget.style.color = 'inherit')}
          >
            {post.title}
          </Link>
        </h3>

        <p
          style={{
            color: 'hsl(var(--muted-foreground-hsl))',
            fontSize: '0.875rem',
            lineHeight: '1.5',
            marginBottom: '1.5rem',
            flexGrow: 1,
            lineBreak: 'anywhere',
          }}
        >
          {cleanExcerpt}
        </p>

        {/* Card Footer Info */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid hsl(var(--border-hsl))',
            paddingTop: '1rem',
            marginTop: 'auto',
          }}
        >
          {/* Author */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <img
              src={post.author.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(post.author.name)}`}
              alt={post.author.name}
              style={{
                width: '1.75rem',
                height: '1.75rem',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '1px solid hsl(var(--border-hsl))',
              }}
            />
            <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>{post.author.name}</span>
          </div>

          {/* Metrics */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', color: 'hsl(var(--muted-foreground-hsl))', fontSize: '0.8rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <Heart size={14} style={{ fill: post._count.likes > 0 ? 'currentColor' : 'none' }} />
              {post._count.likes}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <MessageSquare size={14} />
              {post._count.comments}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
};
