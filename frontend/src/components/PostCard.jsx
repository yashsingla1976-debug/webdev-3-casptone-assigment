import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Eye, Clock, Edit2, Trash2 } from 'lucide-react';
import TagBadge from './TagBadge';
import { formatTimeAgo, getAvatarUrl } from '../utils/formatters';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

const PostCard = ({ post, onPostDeleted, horizontal = false }) => {
  const { user: currentUser, isAuthenticated, isAdmin } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [isLiked, setIsLiked] = useState(post.isLiked || false);
  const [likesCount, setLikesCount] = useState(post.likesCount || 0);
  const [isLiking, setIsLiking] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isAuthor = currentUser && post.author && currentUser._id === (post.author._id || post.author);
  const canManage = isAuthor || isAdmin;

  const handleLike = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      addToast({
        title: 'Sign In Required',
        message: 'Please sign in to like this post.',
        type: 'info',
      });
      navigate('/login');
      return;
    }

    if (isLiking) return;

    try {
      setIsLiking(true);
      const data = await api.toggleLikePost(post._id);
      if (data.success) {
        setIsLiked(data.isLiked);
        setLikesCount(data.likesCount);
      }
    } catch (err) {
      addToast({
        title: 'Error',
        message: err.message || 'Could not update like',
        type: 'error',
      });
    } finally {
      setIsLiking(false);
    }
  };

  const handleDelete = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!window.confirm(`Are you sure you want to delete "${post.title}"?`)) {
      return;
    }

    try {
      setIsDeleting(true);
      const data = await api.deletePost(post._id);
      if (data.success) {
        addToast({
          title: 'Post Deleted',
          message: 'The post has been successfully removed.',
          type: 'success',
        });
        if (onPostDeleted) onPostDeleted(post._id);
      }
    } catch (err) {
      addToast({
        title: 'Error',
        message: err.message || 'Failed to delete post',
        type: 'error',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <article
      onClick={() => navigate(`/posts/${post._id}`)}
      className={`post-card ${horizontal ? 'post-card-horizontal' : ''}`}
      style={{
        background: 'var(--surface-color, #1e293b)',
        border: '1px solid var(--border-color, #334155)',
        borderRadius: '16px',
        overflow: 'hidden',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: horizontal ? 'row' : 'column',
        transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        position: 'relative',
      }}
    >
      {/* Cover Image */}
      <div
        className="post-cover-wrapper"
        style={{
          position: 'relative',
          width: horizontal ? '260px' : '100%',
          height: horizontal ? '100%' : '200px',
          minHeight: horizontal ? '200px' : 'auto',
          flexShrink: 0,
          overflow: 'hidden',
          backgroundColor: '#0f172a',
        }}
      >
        <img
          src={post.coverImage || 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800&auto=format&fit=crop&q=80'}
          alt={post.title}
          loading="lazy"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.4s ease',
          }}
          className="post-cover-img"
        />

        {post.status === 'draft' && (
          <span
            style={{
              position: 'absolute',
              top: '12px',
              left: '12px',
              background: 'rgba(234, 179, 8, 0.9)',
              color: '#000000',
              fontSize: '0.75rem',
              fontWeight: '700',
              padding: '4px 10px',
              borderRadius: '9999px',
              backdropFilter: 'blur(4px)',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}
          >
            Draft
          </span>
        )}

        {post.isFeatured && (
          <span
            style={{
              position: 'absolute',
              top: '12px',
              right: '12px',
              background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
              color: '#ffffff',
              fontSize: '0.75rem',
              fontWeight: '700',
              padding: '4px 10px',
              borderRadius: '9999px',
              boxShadow: '0 4px 12px rgba(99, 102, 241, 0.4)',
            }}
          >
            Featured
          </span>
        )}
      </div>

      {/* Post Content Details */}
      <div
        style={{
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          justifyContent: 'space-between',
        }}
      >
        <div>
          {/* Author header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '12px',
            }}
          >
            <div
              onClick={(e) => {
                e.stopPropagation();
                if (post.author?._id) navigate(`/author/${post.author._id}`);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                cursor: 'pointer',
              }}
            >
              <img
                src={getAvatarUrl(post.author)}
                alt={post.author?.name || 'Author'}
                style={{
                  width: '32px',
                  height: '32px',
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
                    display: 'block',
                    lineHeight: 1.2,
                  }}
                >
                  {post.author?.name || 'Anonymous'}
                </span>
                <span
                  style={{
                    fontSize: '0.75rem',
                    color: 'var(--text-muted, #94a3b8)',
                  }}
                >
                  {formatTimeAgo(post.createdAt)}
                </span>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '0.75rem',
                color: 'var(--text-muted, #94a3b8)',
              }}
            >
              <Clock size={13} />
              <span>{post.readTime || 1} min read</span>
            </div>
          </div>

          {/* Title */}
          <h3
            style={{
              margin: '0 0 8px 0',
              fontSize: '1.2rem',
              fontWeight: '700',
              lineHeight: 1.35,
              color: 'var(--text-main)',
              transition: 'color 0.2s',
            }}
            className="post-title-link"
          >
            {post.title}
          </h3>

          {/* Summary */}
          <p
            style={{
              fontSize: '0.9rem',
              color: 'var(--text-muted, #94a3b8)',
              margin: '0 0 16px 0',
              lineHeight: 1.5,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {post.summary || post.content?.replace(/[#*`_~\[\]]/g, '').substring(0, 140) + '...'}
          </p>

          {/* Tags */}
          {post.tags && post.tags.length > 0 && (
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '6px',
                marginBottom: '16px',
              }}
            >
              {post.tags.slice(0, 3).map((tag, i) => (
                <TagBadge key={i} tag={tag} />
              ))}
              {post.tags.length > 3 && (
                <span
                  style={{
                    fontSize: '0.75rem',
                    color: 'var(--text-muted, #94a3b8)',
                    alignSelf: 'center',
                  }}
                >
                  +{post.tags.length - 3} more
                </span>
              )}
            </div>
          )}
        </div>

        {/* Card Footer: Likes, Views, Edit/Delete controls */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid var(--border-color, #334155)',
            paddingTop: '12px',
            marginTop: '8px',
          }}
        >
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
                gap: '6px',
                color: isLiked ? '#f43f5e' : 'var(--text-muted, #94a3b8)',
                padding: '4px 6px',
                borderRadius: '8px',
                fontSize: '0.85rem',
                fontWeight: '600',
                transition: 'all 0.15s',
              }}
            >
              <Heart
                size={18}
                fill={isLiked ? '#f43f5e' : 'none'}
                style={{
                  transition: 'transform 0.15s',
                  transform: isLiked ? 'scale(1.1)' : 'scale(1)',
                }}
              />
              <span>{likesCount}</span>
            </button>

            <span
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '0.8rem',
                color: 'var(--text-muted, #94a3b8)',
              }}
            >
              <Eye size={16} />
              <span>{post.views || 0}</span>
            </span>
          </div>

          {canManage && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/edit-post/${post._id}`);
                }}
                title="Edit post"
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted, #94a3b8)',
                  cursor: 'pointer',
                  padding: '4px',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <Edit2 size={16} />
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                title="Delete post"
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#ef4444',
                  cursor: 'pointer',
                  padding: '4px',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <Trash2 size={16} />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
};

export default PostCard;
