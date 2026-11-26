import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Heart,
  Clock,
  Eye,
  Share2,
  Edit2,
  Trash2,
  ArrowLeft,
  UserCheck,
  UserPlus,
  Calendar,
} from 'lucide-react';
import CommentSection from '../components/CommentSection';
import TagBadge from '../components/TagBadge';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useSocket } from '../context/SocketContext';
import api from '../services/api';
import { formatDate, getAvatarUrl } from '../utils/formatters';

const PostDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser, isAuthenticated, isAdmin } = useAuth();
  const { addToast } = useToast();
  const { socket, joinPostRoom, leavePostRoom } = useSocket();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [isLiking, setIsLiking] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  const fetchPost = async () => {
    try {
      setLoading(true);
      const data = await api.getPostById(id);
      if (data.success && data.post) {
        setPost(data.post);
        setIsLiked(data.post.isLiked);
        setLikesCount(data.post.likesCount);
        setIsFollowing(data.post.isFollowingAuthor || false);
      }
    } catch (err) {
      addToast({
        title: 'Error',
        message: err.message || 'Post could not be loaded',
        type: 'error',
      });
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPost();
    joinPostRoom(id);

    return () => {
      leavePostRoom(id);
    };
  }, [id]);

  // Listen to live like updates from socket
  useEffect(() => {
    if (!socket) return;

    const handlePostLikeUpdate = (data) => {
      if (data.postId === id) {
        setLikesCount(data.likesCount);
      }
    };

    socket.on('post_liked', handlePostLikeUpdate);
    return () => {
      socket.off('post_liked', handlePostLikeUpdate);
    };
  }, [socket, id]);

  const handleLike = async () => {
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

  const handleFollowToggle = async () => {
    if (!isAuthenticated) {
      addToast({
        title: 'Sign In Required',
        message: 'Please sign in to follow authors.',
        type: 'info',
      });
      navigate('/login');
      return;
    }

    try {
      setFollowLoading(true);
      const data = await api.toggleFollow(post.author._id);
      if (data.success) {
        setIsFollowing(data.isFollowing);
        addToast({
          title: data.isFollowing ? 'Followed' : 'Unfollowed',
          message: data.message,
          type: 'success',
        });
      }
    } catch (err) {
      addToast({
        title: 'Error',
        message: err.message || 'Failed to update follow',
        type: 'error',
      });
    } finally {
      setFollowLoading(false);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    addToast({
      title: 'Link Copied',
      message: 'Article link copied to clipboard!',
      type: 'success',
    });
  };

  const handleDeletePost = async () => {
    if (!window.confirm('Are you sure you want to delete this article?')) return;

    try {
      const data = await api.deletePost(post._id);
      if (data.success) {
        addToast({
          title: 'Article Deleted',
          message: 'The article has been permanently removed.',
          type: 'success',
        });
        navigate('/');
      }
    } catch (err) {
      addToast({
        title: 'Error',
        message: err.message || 'Failed to delete post',
        type: 'error',
      });
    }
  };

  if (loading) {
    return (
      <div style={{ maxWidth: '820px', margin: '80px auto', textAlign: 'center', color: 'var(--text-muted)' }}>
        Loading article...
      </div>
    );
  }

  if (!post) return null;

  const isAuthor = currentUser && post.author && currentUser._id === post.author._id;
  const canManage = isAuthor || isAdmin;

  return (
    <article style={{ maxWidth: '860px', margin: '0 auto', padding: '32px 20px' }}>
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        style={{
          background: 'none',
          border: 'none',
          color: 'var(--text-muted, #94a3b8)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          marginBottom: '24px',
          fontSize: '0.85rem',
          padding: '6px 0',
        }}
      >
        <ArrowLeft size={16} /> Back to stories
      </button>

      {/* Draft banner if draft */}
      {post.status === 'draft' && (
        <div
          style={{
            background: 'rgba(234, 179, 8, 0.15)',
            border: '1px solid rgba(234, 179, 8, 0.4)',
            color: '#fbbf24',
            padding: '12px 18px',
            borderRadius: '12px',
            marginBottom: '24px',
            fontWeight: '600',
            fontSize: '0.9rem',
          }}
        >
          📝 You are viewing an unpublished draft. Only you and administrators can see this.
        </div>
      )}

      {/* Post Title */}
      <h1
        style={{
          fontSize: 'clamp(2rem, 4vw, 2.8rem)',
          fontWeight: '800',
          lineHeight: 1.25,
          color: 'var(--text-main)',
          marginBottom: '20px',
        }}
      >
        {post.title}
      </h1>

      {/* Author & Meta Row */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          paddingBottom: '24px',
          borderBottom: '1px solid var(--border-color, #334155)',
          marginBottom: '28px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <img
            src={getAvatarUrl(post.author)}
            alt={post.author?.name}
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              objectFit: 'cover',
              cursor: 'pointer',
            }}
            onClick={() => navigate(`/author/${post.author?._id}`)}
          />

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Link
                to={`/author/${post.author?._id}`}
                style={{
                  fontWeight: '700',
                  color: 'var(--text-main)',
                  textDecoration: 'none',
                  fontSize: '1rem',
                }}
              >
                {post.author?.name}
              </Link>

              {currentUser?._id !== post.author?._id && (
                <button
                  onClick={handleFollowToggle}
                  disabled={followLoading}
                  style={{
                    background: isFollowing ? 'transparent' : 'rgba(99, 102, 241, 0.15)',
                    border: isFollowing ? '1px solid var(--border-color, #475569)' : 'none',
                    color: isFollowing ? 'var(--text-main)' : '#818cf8',
                    padding: '3px 10px',
                    borderRadius: '9999px',
                    fontSize: '0.75rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  {isFollowing ? (
                    <>
                      <UserCheck size={12} /> Following
                    </>
                  ) : (
                    <>
                      <UserPlus size={12} /> Follow
                    </>
                  )}
                </button>
              )}
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                color: 'var(--text-muted, #94a3b8)',
                fontSize: '0.8rem',
                marginTop: '4px',
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Calendar size={13} /> {formatDate(post.createdAt)}
              </span>
              <span>•</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Clock size={13} /> {post.readTime} min read
              </span>
              <span>•</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Eye size={13} /> {post.views} views
              </span>
            </div>
          </div>
        </div>

        {/* Action icons: Share, Edit, Delete */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={handleShare}
            title="Share article"
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid var(--border-color, #334155)',
              color: 'var(--text-main)',
              padding: '8px',
              borderRadius: '10px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <Share2 size={18} />
          </button>

          {canManage && (
            <>
              <button
                onClick={() => navigate(`/edit-post/${post._id}`)}
                title="Edit article"
                style={{
                  background: 'rgba(99, 102, 241, 0.15)',
                  border: 'none',
                  color: '#818cf8',
                  padding: '8px 12px',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.85rem',
                  fontWeight: '600',
                }}
              >
                <Edit2 size={16} /> Edit
              </button>
              <button
                onClick={handleDeletePost}
                title="Delete article"
                style={{
                  background: 'rgba(239, 68, 68, 0.15)',
                  border: 'none',
                  color: '#ef4444',
                  padding: '8px',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <Trash2 size={16} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Cover Image */}
      {post.coverImage && (
        <div
          style={{
            borderRadius: '20px',
            overflow: 'hidden',
            marginBottom: '36px',
            maxHeight: '480px',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3)',
          }}
        >
          <img
            src={post.coverImage}
            alt={post.title}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
          />
        </div>
      )}

      {/* Post Content Body */}
      <div
        className="post-content-body"
        style={{
          fontSize: '1.1rem',
          lineHeight: 1.8,
          color: 'var(--text-main)',
          marginBottom: '40px',
          whiteSpace: 'pre-line',
        }}
      >
        {post.content}
      </div>

      {/* Tags section */}
      {post.tags && post.tags.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '32px' }}>
          {post.tags.map((tag, idx) => (
            <TagBadge key={idx} tag={tag} />
          ))}
        </div>
      )}

      {/* Post Action Footer: Big Interactive Like Button */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '20px 24px',
          background: 'var(--surface-color, #1e293b)',
          border: '1px solid var(--border-color, #334155)',
          borderRadius: '16px',
          marginBottom: '40px',
        }}
      >
        <button
          onClick={handleLike}
          disabled={isLiking}
          style={{
            background: isLiked ? 'rgba(244, 63, 94, 0.15)' : 'rgba(255, 255, 255, 0.05)',
            border: isLiked ? '1px solid #f43f5e' : '1px solid var(--border-color, #334155)',
            color: isLiked ? '#f43f5e' : 'var(--text-main)',
            padding: '10px 20px',
            borderRadius: '12px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '1rem',
            fontWeight: '700',
            transition: 'all 0.2s',
          }}
        >
          <Heart size={20} fill={isLiked ? '#f43f5e' : 'none'} />
          <span>{likesCount} {likesCount === 1 ? 'Like' : 'Likes'}</span>
        </button>

        <button
          onClick={handleShare}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-muted, #94a3b8)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.9rem',
          }}
        >
          <Share2 size={18} /> Share Post
        </button>
      </div>

      {/* Author Bio Box */}
      {post.author && (
        <div
          style={{
            background: 'var(--surface-color, #1e293b)',
            border: '1px solid var(--border-color, #334155)',
            borderRadius: '20px',
            padding: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: '20px',
            marginBottom: '48px',
          }}
        >
          <img
            src={getAvatarUrl(post.author)}
            alt={post.author.name}
            style={{
              width: '72px',
              height: '72px',
              borderRadius: '50%',
              objectFit: 'cover',
            }}
          />
          <div style={{ flex: 1 }}>
            <span
              style={{
                fontSize: '0.75rem',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                color: 'var(--primary-color, #818cf8)',
                fontWeight: '700',
              }}
            >
              Written by
            </span>
            <h3 style={{ margin: '4px 0 6px 0', fontSize: '1.15rem', color: 'var(--text-main)' }}>
              {post.author.name}
            </h3>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted, #94a3b8)', lineHeight: 1.5 }}>
              {post.author.bio || 'Author on BlogSphere.'}
            </p>
          </div>
        </div>
      )}

      {/* Nested Comments & Real-time Live Interaction */}
      <CommentSection postId={post._id} postAuthorId={post.author?._id} />
    </article>
  );
};

export default PostDetail;
