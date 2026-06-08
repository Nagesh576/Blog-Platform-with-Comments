import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Image, Upload, Plus, X, ArrowLeft, HelpCircle } from 'lucide-react';

export const WriteEdit: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { slug } = useParams<{ slug: string }>();
  const isEditMode = !!slug;

  // Form states
  const [postId, setPostId] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('technology');
  const [tagsInput, setTagsInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [featuredImage, setFeaturedImage] = useState<string | null>(null);

  // Status states
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pageLoading, setPageLoading] = useState(isEditMode);
  const [error, setError] = useState('');

  useEffect(() => {
    // Redirect if not logged in
    if (!user) {
      navigate('/auth');
      return;
    }

    if (isEditMode) {
      fetchPostToEdit();
    }
  }, [slug, user]);

  const fetchPostToEdit = async () => {
    setPageLoading(true);
    try {
      const res = await fetch(`/api/posts/slug/${slug}`);
      if (res.ok) {
        const data = await res.json();
        const post = data.post;
        
        // Verify ownership
        if (post.authorId !== user?.id && user?.role !== 'ADMIN') {
          alert('You do not have permission to edit this article.');
          navigate('/');
          return;
        }

        setPostId(post.id);
        setTitle(post.title);
        setContent(post.content);
        setCategory(post.category);
        setTags(post.tags || []);
        setFeaturedImage(post.featuredImage);
      } else {
        setError('Failed to fetch article details for editing.');
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred loading article data.');
    } finally {
      setPageLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const formData = new FormData();
    formData.append('image', file);

    setUploading(true);
    const token = localStorage.getItem('inkspire-token');

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();
      if (res.ok) {
        setFeaturedImage(data.url);
      } else {
        alert(data.message || 'Image upload failed');
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred during image upload');
    } finally {
      setUploading(false);
    }
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const cleaned = tagsInput.trim().toLowerCase().replace(/#/g, '');
      if (cleaned && !tags.includes(cleaned)) {
        setTags([...tags, cleaned]);
        setTagsInput('');
      }
    }
  };

  const handleRemoveTag = (index: number) => {
    setTags(tags.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim() || loading) return;

    setLoading(true);
    setError('');
    const token = localStorage.getItem('inkspire-token');

    const payload = {
      title: title.trim(),
      content: content.trim(),
      category,
      tags,
      featuredImage,
    };

    const url = isEditMode ? `/api/posts/${postId}` : '/api/posts';
    const method = isEditMode ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        navigate(`/posts/${data.post.slug}`);
      } else {
        setError(data.message || 'Failed to save article.');
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred saving article.');
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 4.5rem)' }}>
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="container animate-fade-up" style={{ padding: '2rem 1.5rem', maxWidth: '750px' }}>
      
      {/* Header navigaton */}
      <button
        onClick={() => navigate(-1)}
        className="btn btn-ghost"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.25rem',
          fontSize: '0.85rem',
          fontWeight: 600,
          color: 'hsl(var(--muted-foreground-hsl))',
          marginBottom: '1.5rem',
          padding: '0.25rem 0.5rem',
        }}
      >
        <ArrowLeft size={16} /> Cancel and Back
      </button>

      <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '2rem' }}>
        {isEditMode ? 'Edit Article' : 'Publish a New Article'}
      </h1>

      {error && (
        <div
          style={{
            color: 'red',
            padding: '1rem',
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            borderRadius: 'var(--radius-sm)',
            marginBottom: '1.5rem',
            fontSize: '0.9rem',
            fontWeight: 600,
          }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* Title */}
        <div className="input-group">
          <label className="input-label">Article Title</label>
          <input
            type="text"
            placeholder="Enter a catchy title..."
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="input-field"
            style={{ fontSize: '1.25rem', fontWeight: 700 }}
          />
        </div>

        {/* Category */}
        <div className="input-group">
          <label className="input-label">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="input-field"
            style={{ cursor: 'pointer' }}
          >
            <option value="technology">Technology</option>
            <option value="design">Design</option>
            <option value="lifestyle">Lifestyle</option>
            <option value="travel">Travel</option>
          </select>
        </div>

        {/* Featured Image Uploader */}
        <div className="input-group">
          <label className="input-label">Cover Image</label>
          <div
            style={{
              border: '2px dashed hsl(var(--border-hsl))',
              borderRadius: 'var(--radius)',
              padding: '2rem',
              textAlign: 'center',
              cursor: 'pointer',
              position: 'relative',
              backgroundColor: 'hsl(var(--card-hsl))',
            }}
          >
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                opacity: 0,
                cursor: 'pointer',
                width: '100%',
              }}
              disabled={uploading}
            />
            {featuredImage ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                <img
                  src={featuredImage}
                  alt="Featured Preview"
                  style={{ maxWidth: '100%', maxHeight: '200px', objectFit: 'cover', borderRadius: 'var(--radius-sm)' }}
                />
                <button
                  type="button"
                  onClick={() => setFeaturedImage(null)}
                  className="btn btn-secondary"
                  style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem', color: 'red' }}
                >
                  Remove Image
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
                <Upload size={32} style={{ color: 'hsl(var(--muted-foreground-hsl))' }} />
                <div>
                  <p style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                    {uploading ? 'Uploading Cover Image...' : 'Click to Upload Cover Image'}
                  </p>
                  <p style={{ fontSize: '0.75rem', color: 'hsl(var(--muted-foreground-hsl))', marginTop: '0.25rem' }}>
                    Supports PNG, JPG, JPEG, WEBP or GIF (max 5MB)
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="input-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label className="input-label">Article Content</label>
            <span style={{ fontSize: '0.75rem', color: 'hsl(var(--muted-foreground-hsl))', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <HelpCircle size={12} /> Separate paragraphs with double newlines
            </span>
          </div>
          <textarea
            placeholder="Write your article story here..."
            required
            rows={12}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="input-field"
            style={{
              resize: 'vertical',
              fontFamily: 'var(--font-body)',
              lineHeight: '1.6',
              borderRadius: 'var(--radius-sm)',
            }}
          />
        </div>

        {/* Tags */}
        <div className="input-group">
          <label className="input-label">Tags</label>
          <input
            type="text"
            placeholder="Type tag name and press Enter..."
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            onKeyDown={handleAddTag}
            className="input-field"
          />
          {tags.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.75rem' }}>
              {tags.map((tag, index) => (
                <span
                  key={index}
                  className="badge"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    padding: '0.125rem 0.5rem 0.125rem 0.75rem',
                    textTransform: 'lowercase',
                  }}
                >
                  #{tag}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(index)}
                    style={{
                      background: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      color: 'inherit',
                    }}
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Publish/Update Button */}
        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: '100%', height: '3rem', justifyContent: 'center', marginTop: '1rem', fontSize: '1rem' }}
          disabled={loading || uploading}
        >
          {loading ? 'Saving Article...' : isEditMode ? 'Update Article' : 'Publish Article'}
        </button>
      </form>
    </div>
  );
};
