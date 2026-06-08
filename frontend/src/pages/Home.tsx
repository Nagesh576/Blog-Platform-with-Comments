import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { PostCard, type Post } from '../components/PostCard';
import { Search, Compass, BookOpen, Clock, Heart, Award, ArrowRight, ArrowLeft } from 'lucide-react';

export const Home: React.FC = () => {
  const location = useLocation();
  const [posts, setPosts] = useState<Post[]>([]);
  const [featuredPosts, setFeaturedPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [featuredLoading, setFeaturedLoading] = useState(true);
  const [error, setError] = useState('');

  // Pagination and filtering states
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [category, setCategory] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [search, setSearch] = useState('');

  // Fetch queries from URL if any
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const searchParam = params.get('search') || '';
    const catParam = params.get('category') || '';
    const tagParam = params.get('tag') || '';
    
    setSearch(searchParam);
    setCategory(catParam);
    setSelectedTag(tagParam);
    setPage(1); // reset page on search/filter changes
  }, [location.search]);

  // Load featured posts on mount
  useEffect(() => {
    fetchFeaturedPosts();
  }, []);

  // Reload posts when filters or page changes
  useEffect(() => {
    fetchPosts();
  }, [page, category, selectedTag, search]);

  const fetchFeaturedPosts = async () => {
    setFeaturedLoading(true);
    try {
      const res = await fetch('/api/posts/featured');
      if (res.ok) {
        const data = await res.json();
        setFeaturedPosts(data.posts);
      }
    } catch (err) {
      console.error('Failed to load featured posts:', err);
    } finally {
      setFeaturedLoading(false);
    }
  };

  const fetchPosts = async () => {
    setLoading(true);
    setError('');
    try {
      let url = `/api/posts?page=${page}&limit=6`;
      if (category) url += `&category=${encodeURIComponent(category)}`;
      if (selectedTag) url += `&tag=${encodeURIComponent(selectedTag)}`;
      if (search) url += `&search=${encodeURIComponent(search)}`;

      const res = await fetch(url);
      const data = await res.json();
      if (res.ok) {
        setPosts(data.posts);
        setTotalPages(data.pages || 1);
      } else {
        setError(data.message || 'Failed to load posts.');
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred connecting to the server.');
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryChange = (cat: string) => {
    setCategory(cat);
    setSelectedTag('');
    setPage(1);
  };

  const categories = [
    { name: 'All', value: '' },
    { name: 'Technology', value: 'technology' },
    { name: 'Design', value: 'design' },
    { name: 'Lifestyle', value: 'lifestyle' },
    { name: 'Travel', value: 'travel' },
  ];

  // Common tags list for tag cloud
  const tagsCloud = ['React', 'NodeJS', 'Database', 'CSS', 'UX/UI', 'Blogging', 'Adventure', 'Productivity'];

  const heroPost = featuredPosts[0];

  return (
    <div className="container animate-fade-up" style={{ padding: '2rem 1.5rem' }}>
      
      {/* Featured Section / Hero Banner */}
      {!search && !selectedTag && !category && heroPost && (
        <section className="hero-section">
          <div className="hero-image-container">
            {heroPost.featuredImage ? (
              <img src={heroPost.featuredImage} alt={heroPost.title} className="hero-image" />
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
                  fontSize: '2.5rem',
                  fontWeight: 800,
                  textAlign: 'center',
                  padding: '3rem',
                }}
              >
                {heroPost.title}
              </div>
            )}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1rem' }}>
            <span className="badge" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <Award size={12} /> Featured Story
            </span>
            <h1 style={{ fontSize: '2.25rem', fontWeight: 800, lineHeight: '1.2' }} className="title-gradient">
              {heroPost.title}
            </h1>
            <p style={{ color: 'hsl(var(--muted-foreground-hsl))', fontSize: '1rem', lineHeight: '1.6', lineBreak: 'anywhere' }}>
              {heroPost.content.replace(/[#*`_\[\]()\-]/g, '').substring(0, 180)}...
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
              <img
                src={heroPost.author.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(heroPost.author.name)}`}
                alt={heroPost.author.name}
                style={{ width: '2.25rem', height: '2.25rem', borderRadius: '50%', border: '1px solid hsl(var(--border-hsl))' }}
              />
              <div>
                <p style={{ fontWeight: 700, fontSize: '0.9rem' }}>{heroPost.author.name}</p>
                <span style={{ fontSize: '0.75rem', color: 'hsl(var(--muted-foreground-hsl))', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Clock size={12} /> {heroPost.readingTime}
                  <span style={{ margin: '0 0.25rem' }}>&bull;</span>
                  <Heart size={12} style={{ fill: 'currentColor' }} /> {heroPost._count.likes} Likes
                </span>
              </div>
            </div>
            <Link to={`/posts/${heroPost.slug}`} className="btn btn-primary" style={{ width: 'fit-content', marginTop: '1rem' }}>
              Read Story <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      )}

      {/* Categories & Filter Bar */}
      <div
        className="glass-card"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
          padding: '0.75rem 1.5rem',
          marginBottom: '2rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.25rem' }}>
          <Compass size={18} style={{ color: 'hsl(var(--primary-hsl))' }} />
          {categories.map((cat) => (
            <button
              key={cat.name}
              onClick={() => handleCategoryChange(cat.value)}
              className={`btn ${category === cat.value ? 'btn-primary' : 'btn-ghost'}`}
              style={{ padding: '0.375rem 1rem', fontSize: '0.85rem', whiteSpace: 'nowrap', borderRadius: '9999px' }}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Clear Filter Indicator */}
        {(selectedTag || search) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>
              Filtered by: {search ? `Search "${search}"` : `Tag #${selectedTag}`}
            </span>
            <button
              onClick={() => {
                setCategory('');
                setSelectedTag('');
                setSearch('');
              }}
              style={{
                fontSize: '0.75rem',
                color: 'hsl(0 84.2% 60.2%)',
                fontWeight: 700,
                cursor: 'pointer',
                background: 'none',
                textDecoration: 'underline',
              }}
            >
              Clear Filter
            </button>
          </div>
        )}
      </div>

      {/* Main Grid: Feed + Side Info Column */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
        
        {/* Style grid to split on large screens */}
        <div className="home-grid-layout" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
          {/* Main Feed Column */}
          <div>
            <h2
              style={{
                fontSize: '1.5rem',
                fontWeight: 800,
                marginBottom: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
              }}
            >
              <BookOpen size={20} style={{ color: 'hsl(var(--primary-hsl))' }} />
              {search ? 'Search Results' : category ? `Stories in ${category}` : selectedTag ? `Tagged: ${selectedTag}` : 'Recent Articles'}
            </h2>

            {/* Loading / Error / Empty States */}
            {loading ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem 0' }}>
                <div className="loading-spinner"></div>
              </div>
            ) : error ? (
              <p style={{ color: 'red', textAlign: 'center' }}>{error}</p>
            ) : posts.length === 0 ? (
              <div className="glass-card" style={{ padding: '3rem', textAlign: 'center' }}>
                <Search size={40} style={{ color: 'hsl(var(--muted-foreground-hsl))', marginBottom: '1rem' }} />
                <p style={{ fontWeight: 600, color: 'hsl(var(--muted-foreground-hsl))' }}>
                  No posts found matching your current filter.
                </p>
                <button
                  onClick={() => {
                    setCategory('');
                    setSelectedTag('');
                    setSearch('');
                  }}
                  className="btn btn-secondary"
                  style={{ marginTop: '1rem' }}
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <>
                <div className="post-grid">
                  {posts.map((post) => (
                    <PostCard key={post.id} post={post} />
                  ))}
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginTop: '3rem' }}>
                    <button
                      onClick={() => setPage(Math.max(1, page - 1))}
                      disabled={page === 1}
                      className="btn btn-secondary"
                      style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                    >
                      <ArrowLeft size={16} /> Prev
                    </button>
                    <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>
                      Page {page} of {totalPages}
                    </span>
                    <button
                      onClick={() => setPage(Math.min(totalPages, page + 1))}
                      disabled={page === totalPages}
                      className="btn btn-secondary"
                      style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                    >
                      Next <ArrowRight size={16} />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Right Sidebar Info Column */}
          <div className="home-sidebar" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Tags Cloud Card */}
            <div className="glass-card">
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', borderBottom: '1px solid hsl(var(--border-hsl))', paddingBottom: '0.5rem' }}>
                Explore Topics
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {tagsCloud.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => {
                      setSelectedTag(tag.toLowerCase());
                      setSearch('');
                      setCategory('');
                      setPage(1);
                    }}
                    className={`btn ${selectedTag === tag.toLowerCase() ? 'btn-primary' : 'btn-secondary'}`}
                    style={{
                      padding: '0.25rem 0.75rem',
                      fontSize: '0.75rem',
                      borderRadius: '9999px',
                      fontWeight: 600,
                    }}
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Newsletter Subscription Promo Card */}
            <div
              className="glass-card"
              style={{
                background: 'linear-gradient(135deg, hsl(var(--accent-hsl)) 0%, hsl(var(--card-hsl)) 100%)',
                borderColor: 'rgba(139, 92, 246, 0.15)',
              }}
            >
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '0.5rem' }} className="title-gradient">
                Join the Circle
              </h3>
              <p style={{ color: 'hsl(var(--muted-foreground-hsl))', fontSize: '0.85rem', marginBottom: '1.25rem', lineHeight: '1.5' }}>
                Sign up for email notifications and receive premium content delivery straight to your inbox weekly.
              </p>
              <Link to="/auth" className="btn btn-primary" style={{ width: '100%', fontSize: '0.85rem' }}>
                Subscribe Now
              </Link>
            </div>
          </div>
        </div>

        <style>{`
          @media (min-width: 992px) {
            .home-grid-layout {
              grid-template-columns: 2.7fr 1fr !important;
            }
          }
        `}</style>
      </div>

    </div>
  );
};
