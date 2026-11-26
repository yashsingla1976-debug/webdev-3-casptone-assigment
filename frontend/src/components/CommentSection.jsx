import React, { useState, useEffect } from 'react';
import { MessageCircle, Send } from 'lucide-react';
import CommentItem from './CommentItem';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useSocket } from '../context/SocketContext';
import api from '../services/api';

const CommentSection = ({ postId, postAuthorId }) => {
  const { isAuthenticated } = useAuth();
  const { addToast } = useToast();
  const { socket } = useSocket();

  const [comments, setComments] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [newCommentText, setNewCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchComments = async () => {
    try {
      setLoading(true);
      const data = await api.getPostComments(postId);
      if (data.success) {
        setComments(data.comments || []);
        setTotalCount(data.count || 0);
      }
    } catch (err) {
      console.error('Failed to load comments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [postId]);

  // Listen to socket new_comment event for live comment updates
  useEffect(() => {
    if (!socket) return;

    const handleLiveComment = (comment) => {
      // Re-fetch comments tree to maintain proper nesting
      fetchComments();
    };

    socket.on('new_comment', handleLiveComment);
    return () => {
      socket.off('new_comment', handleLiveComment);
    };
  }, [socket, postId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    if (!isAuthenticated) {
      addToast({
        title: 'Sign In Required',
        message: 'Please sign in to join the conversation.',
        type: 'info',
      });
      return;
    }

    try {
      setIsSubmitting(true);
      const data = await api.addComment(postId, {
        content: newCommentText.trim(),
      });

      if (data.success) {
        setNewCommentText('');
        addToast({
          title: 'Comment Added',
          message: 'Your comment was posted successfully!',
          type: 'success',
        });
        fetchComments();
      }
    } catch (err) {
      addToast({
        title: 'Error',
        message: err.message || 'Failed to submit comment',
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReplyAdded = () => {
    fetchComments();
  };

  const handleCommentDeleted = () => {
    fetchComments();
  };

  return (
    <section
      className="comment-section"
      style={{
        marginTop: '48px',
        paddingTop: '32px',
        borderTop: '1px solid var(--border-color, #334155)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          marginBottom: '24px',
        }}
      >
        <MessageCircle size={22} color="var(--primary-color, #6366f1)" />
        <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700' }}>
          Discussion ({totalCount})
        </h3>
      </div>

      {/* Top Level Comment Box */}
      <form
        onSubmit={handleSubmit}
        style={{
          background: 'var(--surface-color, #1e293b)',
          border: '1px solid var(--border-color, #334155)',
          borderRadius: '16px',
          padding: '16px',
          marginBottom: '32px',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        }}
      >
        <textarea
          rows={3}
          placeholder={
            isAuthenticated
              ? 'Share your thoughts, ask a question, or leave feedback...'
              : 'Please sign in to join the discussion.'
          }
          value={newCommentText}
          onChange={(e) => setNewCommentText(e.target.value)}
          disabled={!isAuthenticated || isSubmitting}
          style={{
            width: '100%',
            background: 'transparent',
            border: 'none',
            color: 'var(--text-main)',
            fontSize: '0.95rem',
            lineHeight: 1.5,
            resize: 'vertical',
            outline: 'none',
            fontFamily: 'inherit',
          }}
        />

        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            paddingTop: '12px',
            borderTop: '1px solid var(--border-color, #334155)',
            marginTop: '8px',
          }}
        >
          <button
            type="submit"
            disabled={!isAuthenticated || isSubmitting || !newCommentText.trim()}
            style={{
              background: 'var(--primary-color, #6366f1)',
              border: 'none',
              borderRadius: '10px',
              color: '#ffffff',
              padding: '8px 18px',
              fontSize: '0.85rem',
              fontWeight: '600',
              cursor: isAuthenticated && newCommentText.trim() ? 'pointer' : 'not-allowed',
              opacity: isAuthenticated && newCommentText.trim() ? 1 : 0.6,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s',
            }}
          >
            <Send size={15} />
            <span>{isSubmitting ? 'Posting...' : 'Post Comment'}</span>
          </button>
        </div>
      </form>

      {/* Comments List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>
          Loading discussion...
        </div>
      ) : comments.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '40px 20px',
            background: 'rgba(30, 41, 59, 0.4)',
            borderRadius: '16px',
            color: 'var(--text-muted)',
          }}
        >
          <p style={{ margin: 0, fontSize: '0.95rem' }}>No comments yet.</p>
          <span style={{ fontSize: '0.85rem', opacity: 0.8 }}>
            Be the first to share your perspective!
          </span>
        </div>
      ) : (
        <div className="comments-list">
          {comments.map((comment) => (
            <CommentItem
              key={comment._id}
              comment={comment}
              postId={postId}
              postAuthorId={postAuthorId}
              onReplyAdded={handleReplyAdded}
              onCommentDeleted={handleCommentDeleted}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default CommentSection;
