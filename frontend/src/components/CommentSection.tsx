import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Trash2, Reply, MessageSquare, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

interface CommentUser {
  id: string;
  name: string;
  avatar: string | null;
}

interface CommentNode {
  id: string;
  content: string;
  postId: string;
  userId: string;
  parentCommentId: string | null;
  createdAt: string;
  user: CommentUser;
  replies: CommentNode[];
}

interface CommentSectionProps {
  postId: string;
  postAuthorId: string;
  onCommentsCountChange?: (count: number) => void;
}

export const CommentSection: React.FC<CommentSectionProps> = ({
  postId,
  postAuthorId,
  onCommentsCountChange,
}) => {
  const { user } = useAuth();
  const [comments, setComments] = useState<CommentNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newCommentText, setNewCommentText] = useState('');
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchComments();
  }, [postId]);

  const fetchComments = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/comments/post/${postId}`);
      if (res.ok) {
        const data = await res.json();
        setComments(data.comments);
        
        // Count total comments including children
        const count = countTotalComments(data.comments);
        if (onCommentsCountChange) onCommentsCountChange(count);
      } else {
        setError('Failed to load comments');
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred loading comments');
    } finally {
      setLoading(false);
    }
  };

  const countTotalComments = (nodes: CommentNode[]): number => {
    let total = nodes.length;
    nodes.forEach(node => {
      total += countTotalComments(node.replies);
    });
    return total;
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim() || actionLoading) return;

    setActionLoading(true);
    const token = localStorage.getItem('inkspire-token');

    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          content: newCommentText.trim(),
          postId,
        }),
      });

      if (res.ok) {
        setNewCommentText('');
        await fetchComments();
      } else {
        const data = await res.json();
        alert(data.message || 'Failed to submit comment');
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred submitting comment');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReply = async (parentCommentId: string, text: string) => {
    if (!text.trim() || actionLoading) return;

    setActionLoading(true);
    const token = localStorage.getItem('inkspire-token');

    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          content: text.trim(),
          postId,
          parentCommentId,
        }),
      });

      if (res.ok) {
        setReplyingToId(null);
        setReplyText('');
        await fetchComments();
      } else {
        const data = await res.json();
        alert(data.message || 'Failed to submit reply');
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred submitting reply');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (actionLoading || !window.confirm('Are you sure you want to delete this comment? All replies will be deleted too.')) return;

    setActionLoading(true);
    const token = localStorage.getItem('inkspire-token');

    try {
      const res = await fetch(`/api/comments/${commentId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        await fetchComments();
      } else {
        const data = await res.json();
        alert(data.message || 'Failed to delete comment');
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred deleting comment');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div style={{ marginTop: '3rem' }}>
      <h3
        style={{
          fontSize: '1.25rem',
          fontWeight: 800,
          borderBottom: '1px solid hsl(var(--border-hsl))',
          paddingBottom: '0.75rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
        }}
      >
        <MessageSquare size={20} /> Discussion
      </h3>

      {/* Top Level Write Box */}
      {user ? (
        <form onSubmit={handleAddComment} style={{ marginTop: '1.5rem', marginBottom: '2rem' }}>
          <div className="input-group" style={{ marginBottom: '0.75rem' }}>
            <textarea
              placeholder="What are your thoughts on this article? Share them here..."
              required
              rows={3}
              value={newCommentText}
              onChange={(e) => setNewCommentText(e.target.value)}
              className="input-field"
              style={{ resize: 'vertical', borderRadius: 'var(--radius-sm)' }}
              disabled={actionLoading}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="submit"
              className="btn btn-primary"
              style={{ padding: '0.5rem 1.25rem', fontSize: '0.85rem' }}
              disabled={actionLoading || !newCommentText.trim()}
            >
              {actionLoading ? 'Submitting...' : 'Post Comment'}
            </button>
          </div>
        </form>
      ) : (
        <div
          className="glass-card"
          style={{
            marginTop: '1.5rem',
            marginBottom: '2.5rem',
            textAlign: 'center',
            padding: '2rem',
            backgroundColor: 'hsl(var(--secondary-hsl) / 0.3)',
          }}
        >
          <p style={{ color: 'hsl(var(--muted-foreground-hsl))', marginBottom: '1rem', fontSize: '0.95rem' }}>
            You need to be logged in to participate in the discussion.
          </p>
          <Link to="/auth" className="btn btn-primary" style={{ borderRadius: '9999px' }}>
            Log In / Sign Up
          </Link>
        </div>
      )}

      {/* Loading state */}
      {loading && (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem 0' }}>
          <div className="loading-spinner"></div>
        </div>
      )}

      {/* Error state */}
      {error && !loading && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            color: 'hsl(0 84.2% 60.2%)',
            padding: '1rem',
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            borderRadius: 'var(--radius-sm)',
            marginTop: '1rem',
          }}
        >
          <AlertCircle size={18} />
          <p style={{ fontSize: '0.9rem', fontWeight: 600 }}>{error}</p>
        </div>
      )}

      {/* Comment List */}
      {!loading && !error && (
        <div className="comments-tree">
          {comments.length === 0 ? (
            <p style={{ textAlign: 'center', color: 'hsl(var(--muted-foreground-hsl))', fontSize: '0.9rem', padding: '2rem 0' }}>
              No comments yet. Start the conversation!
            </p>
          ) : (
            comments.map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                user={user}
                onReply={handleReply}
                onDelete={handleDeleteComment}
                replyingToId={replyingToId}
                setReplyingToId={setReplyingToId}
                replyText={replyText}
                setReplyText={setReplyText}
                postAuthorId={postAuthorId}
                actionLoading={actionLoading}
              />
            ))
          )}
        </div>
      )}

      <style>{`
        .loading-spinner {
          width: 2.25rem;
          height: 2.25rem;
          border: 3px solid hsl(var(--muted-hsl));
          border-top-color: hsl(var(--primary-hsl));
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

/* --- Individual Recursive Comment Node --- */
interface CommentItemProps {
  comment: CommentNode;
  user: any;
  onReply: (parentId: string, text: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  replyingToId: string | null;
  setReplyingToId: (id: string | null) => void;
  replyText: string;
  setReplyText: (text: string) => void;
  postAuthorId: string;
  actionLoading: boolean;
}

const CommentItem: React.FC<CommentItemProps> = ({
  comment,
  user,
  onReply,
  onDelete,
  replyingToId,
  setReplyingToId,
  replyText,
  setReplyText,
  postAuthorId,
  actionLoading,
}) => {
  const isReplying = replyingToId === comment.id;

  const formattedDate = new Date(comment.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const isCommentAuthor = user && comment.userId === user.id;
  const isPostAuthor = user && postAuthorId === user.id;
  const isAdmin = user && user.role === 'ADMIN';
  const canDelete = isCommentAuthor || isPostAuthor || isAdmin;

  const handleReplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onReply(comment.id, replyText);
  };

  return (
    <div className="comment-node">
      <div className="comment-card animate-fade-up">
        <div className="comment-header">
          <div className="comment-author">
            <img
              src={comment.user.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(comment.user.name)}`}
              alt={comment.user.name}
              className="comment-avatar"
            />
            <div>
              <span className="comment-name">{comment.user.name}</span>
              {comment.userId === postAuthorId && (
                <span
                  className="badge"
                  style={{
                    fontSize: '0.6rem',
                    padding: '0.05rem 0.35rem',
                    marginLeft: '0.35rem',
                    background: 'hsl(var(--primary-hsl))',
                    color: 'white',
                  }}
                >
                  Author
                </span>
              )}
            </div>
          </div>
          <span className="comment-time">{formattedDate}</span>
        </div>

        <div className="comment-content">{comment.content}</div>

        <div className="comment-actions">
          {user && (
            <button
              onClick={() => {
                if (isReplying) {
                  setReplyingToId(null);
                } else {
                  setReplyingToId(comment.id);
                  setReplyText('');
                }
              }}
              className="comment-btn"
            >
              <Reply size={14} /> Reply
            </button>
          )}

          {canDelete && (
            <button
              onClick={() => onDelete(comment.id)}
              className="comment-btn"
              style={{ color: 'hsl(0 84.2% 60.2%)', marginLeft: 'auto' }}
            >
              <Trash2 size={14} /> Delete
            </button>
          )}
        </div>

        {/* Reply Form */}
        {isReplying && (
          <form onSubmit={handleReplySubmit} style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <textarea
              placeholder={`Reply to ${comment.user.name}...`}
              required
              rows={2}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              className="input-field"
              style={{ fontSize: '0.85rem' }}
              disabled={actionLoading}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button
                type="button"
                onClick={() => setReplyingToId(null)}
                className="btn btn-secondary"
                style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem' }}
                disabled={actionLoading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem' }}
                disabled={actionLoading || !replyText.trim()}
              >
                {actionLoading ? 'Replying...' : 'Submit'}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Child Comment Replies */}
      {comment.replies && comment.replies.length > 0 && (
        <div className="comment-replies">
          {comment.replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              user={user}
              onReply={onReply}
              onDelete={onDelete}
              replyingToId={replyingToId}
              setReplyingToId={setReplyingToId}
              replyText={replyText}
              setReplyText={setReplyText}
              postAuthorId={postAuthorId}
              actionLoading={actionLoading}
            />
          ))}
        </div>
      )}
    </div>
  );
};
