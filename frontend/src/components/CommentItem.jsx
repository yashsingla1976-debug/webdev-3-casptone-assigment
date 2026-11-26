import React, { useState } from 'react';
import { Heart, Reply, Trash2, Send } from 'lucide-react';
import { formatTimeAgo, getAvatarUrl } from '../utils/formatters';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

const CommentItem = ({
  comment,
  postId,
  postAuthorId,
  onReplyAdded,
  onCommentDeleted,
  depth = 0,
}) => {
  const { user: currentUser, isAuthenticated, isAdmin } = useAuth();
  const { addToast } = useToast();

  const [isLiked, setIsLiked] = useState(comment.isLiked || false);
  const [likesCount, setLikesCount] = useState(comment.likesCount || 0);
  const [isLiking, setIsLiking] = useState(false);

  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isCommentAuthor = currentUser && comment.author && currentUser._id === comment.author._id;
  const isPostAuthor = currentUser && postAuthorId && currentUser._id === postAuthorId;
  const canDelete = isCommentAuthor || isPostAuthor || isAdmin;

  const handleLike = async () => {
    if (!isAuthenticated) {
      addToast({
        title: 'Sign In Required',
        message: 'Please sign in to like comments.',
        type: 'info',
      });
      return;
    }

    if (isLiking) return;

    try {
      setIsLiking(true);
      const data = await api.toggleLikeComment(comment._id);
      if (data.success) {
        setIsLiked(data.isLiked);
        setLikesCount(data.likesCount);
      }
    } catch (err) {
      addToast({
        title: 'Error',
        message: err.message || 'Failed to like comment',
        type: 'error',
      });
    } finally {
      setIsLiking(false);
    }
  };

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    if (!isAuthenticated) {
      addToast({
        title: 'Sign In Required',
        message: 'Please sign in to reply.',
        type: 'info',
      });
      return;
    }

    try {
      setIsSubmittingReply(true);
      const data = await api.addComment(postId, {
        content: replyText.trim(),
        parentComment: comment._id,
      });

      if (data.success) {
        setReplyText('');
        setShowReplyForm(false);
        addToast({
          title: 'Reply Posted',
          message: 'Your reply has been added.',
          type: 'success',
        });
        if (onReplyAdded) onReplyAdded(data.comment, comment._id);
      }
    } catch (err) {
      addToast({
        title: 'Error',
        message: err.message || 'Failed to post reply',
        type: 'error',
      });
    } finally {
      setIsSubmittingReply(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this comment and any direct replies?')) return;

    try {
      setIsDeleting(true);
      const data = await api.deleteComment(comment._id);
      if (data.success) {
        addToast({
          title: 'Deleted',
          message: 'Comment removed.',
          type: 'success',
        });
        if (onCommentDeleted) onCommentDeleted(comment._id);
      }
    } catch (err) {
      addToast({
        title: 'Error',
        message: err.message || 'Failed to delete comment',
        type: 'error',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div
      className="comment-item"
      style={{
        marginTop: depth > 0 ? '12px' : '16px',
        marginLeft: depth > 0 ? `${Math.min(depth * 24, 60)}px` : '0',
        paddingLeft: depth > 0 ? '14px' : '0',
        borderLeft: depth > 0 ? '2px solid var(--border-color, #334155)' : 'none',
      }}
    >
      <div
        style={{
          background: depth > 0 ? 'rgba(30, 41, 59, 0.4)' : 'var(--surface-color, #1e293b)',
          border: '1px solid var(--border-color, #334155)',
          borderRadius: '12px',
          padding: '14px 16px',
          transition: 'border-color 0.2s',
        }}
      >
        {/* Comment author info */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '8px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <img
              src={getAvatarUrl(comment.author)}
              alt={comment.author?.name || 'User'}
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                objectFit: 'cover',
              }}
            />
            <div>
              <span
                style={{
                  fontSize: '0.85rem',
                  fontWeight: '600',
                  color: 'var(--text-main)',
                  marginRight: '6px',
                }}
              >
                {comment.author?.name || 'User'}
              </span>
              {comment.author?.role === 'Author' && (
                <span
                  style={{
                    fontSize: '0.65rem',
                    background: 'rgba(99, 102, 241, 0.15)',
                    color: '#818cf8',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    fontWeight: '600',
                    marginRight: '6px',
                  }}
                >
                  Author
                </span>
              )}
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted, #94a3b8)' }}>
                {formatTimeAgo(comment.createdAt)}
              </span>
            </div>
          </div>

          {canDelete && (
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              title="Delete comment"
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-muted, #94a3b8)',
                cursor: 'pointer',
                padding: '4px',
                borderRadius: '4px',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>

        {/* Comment content */}
        <p
          style={{
            margin: '0 0 10px 0',
            fontSize: '0.9rem',
            lineHeight: 1.5,
            color: 'var(--text-main)',
            whiteSpace: 'pre-line',
          }}
        >
          {comment.content}
        </p>

        {/* Action buttons: Like, Reply */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button
            onClick={handleLike}
            disabled={isLiking}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '0.75rem',
              fontWeight: '600',
              color: isLiked ? '#f43f5e' : 'var(--text-muted, #94a3b8)',
              padding: '2px 4px',
            }}
          >
            <Heart size={14} fill={isLiked ? '#f43f5e' : 'none'} />
            <span>{likesCount}</span>
          </button>

          <button
            onClick={() => setShowReplyForm(!showReplyForm)}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '0.75rem',
              fontWeight: '600',
              color: 'var(--text-muted, #94a3b8)',
              padding: '2px 4px',
            }}
          >
            <Reply size={14} />
            <span>Reply</span>
          </button>
        </div>

        {/* Nested Reply Form */}
        {showReplyForm && (
          <form
            onSubmit={handleReplySubmit}
            style={{
              marginTop: '12px',
              paddingTop: '12px',
              borderTop: '1px solid var(--border-color, #334155)',
              display: 'flex',
              gap: '8px',
            }}
          >
            <input
              type="text"
              placeholder={`Replying to ${comment.author?.name || 'comment'}...`}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              disabled={isSubmittingReply}
              autoFocus
              style={{
                flex: 1,
                background: 'var(--input-bg, #0f172a)',
                border: '1px solid var(--border-color, #334155)',
                borderRadius: '8px',
                padding: '8px 12px',
                color: 'var(--text-main)',
                fontSize: '0.85rem',
                outline: 'none',
              }}
            />
            <button
              type="submit"
              disabled={isSubmittingReply || !replyText.trim()}
              style={{
                background: 'var(--primary-color, #6366f1)',
                border: 'none',
                borderRadius: '8px',
                color: '#fff',
                padding: '8px 14px',
                fontSize: '0.85rem',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                opacity: !replyText.trim() ? 0.6 : 1,
              }}
            >
              <Send size={14} /> Send
            </button>
          </form>
        )}
      </div>

      {/* Render Threaded Replies Recursively */}
      {comment.replies && comment.replies.length > 0 && (
        <div className="comment-replies">
          {comment.replies.map((reply) => (
            <CommentItem
              key={reply._id}
              comment={reply}
              postId={postId}
              postAuthorId={postAuthorId}
              onReplyAdded={onReplyAdded}
              onCommentDeleted={onCommentDeleted}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default CommentItem;
