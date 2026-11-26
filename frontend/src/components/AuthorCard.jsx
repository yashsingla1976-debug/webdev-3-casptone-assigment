import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserCheck, UserPlus, FileText, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { getAvatarUrl } from '../utils/formatters';

const AuthorCard = ({ author, onFollowChange }) => {
  const { user: currentUser, isAuthenticated } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [isFollowing, setIsFollowing] = useState(author.isFollowing || false);
  const [followersCount, setFollowersCount] = useState(author.followersCount || 0);
  const [loadingFollow, setLoadingFollow] = useState(false);

  const isSelf = currentUser?._id === author._id;

  const handleFollowToggle = async (e) => {
    e.stopPropagation();

    if (!isAuthenticated) {
      addToast({
        title: 'Sign in Required',
        message: 'Please log in to follow authors.',
        type: 'info',
      });
      navigate('/login');
      return;
    }

    try {
      setLoadingFollow(true);
      const data = await api.toggleFollow(author._id);
      if (data.success) {
        setIsFollowing(data.isFollowing);
        setFollowersCount(data.followersCount);
        addToast({
          title: data.isFollowing ? 'Author Followed' : 'Unfollowed',
          message: data.message,
          type: 'success',
        });
        if (onFollowChange) onFollowChange(author._id, data.isFollowing);
      }
    } catch (err) {
      addToast({
        title: 'Error',
        message: err.message || 'Failed to update follow status',
        type: 'error',
      });
    } finally {
      setLoadingFollow(false);
    }
  };

  return (
    <div
      onClick={() => navigate(`/author/${author._id}`)}
      className="author-card"
      style={{
        background: 'var(--surface-color, #1e293b)',
        border: '1px solid var(--border-color, #334155)',
        borderRadius: '16px',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        cursor: 'pointer',
        transition: 'transform 0.2s, box-shadow 0.2s, border-color 0.2s',
      }}
    >
      <div style={{ position: 'relative', marginBottom: '12px' }}>
        <img
          src={getAvatarUrl(author)}
          alt={author.name}
          style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            objectFit: 'cover',
            border: '2px solid var(--primary-color, #6366f1)',
          }}
        />
        {author.role === 'Admin' && (
          <span
            style={{
              position: 'absolute',
              bottom: '-4px',
              right: '-4px',
              background: '#8b5cf6',
              color: '#fff',
              fontSize: '0.65rem',
              fontWeight: '700',
              padding: '2px 6px',
              borderRadius: '6px',
            }}
          >
            Admin
          </span>
        )}
      </div>

      <h4
        style={{
          margin: '0 0 6px 0',
          fontSize: '1rem',
          fontWeight: '700',
          color: 'var(--text-main)',
        }}
      >
        {author.name}
      </h4>

      <p
        style={{
          fontSize: '0.8rem',
          color: 'var(--text-muted, #94a3b8)',
          margin: '0 0 16px 0',
          lineHeight: 1.4,
          maxHeight: '40px',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
        }}
      >
        {author.bio || 'Author on BlogSphere'}
      </p>

      <div
        style={{
          display: 'flex',
          gap: '16px',
          fontSize: '0.8rem',
          color: 'var(--text-muted, #94a3b8)',
          marginBottom: '16px',
          width: '100%',
          justifyContent: 'center',
        }}
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <FileText size={14} />
          <strong>{author.postsCount || 0}</strong> posts
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Users size={14} />
          <strong>{followersCount}</strong> followers
        </span>
      </div>

      {!isSelf && (
        <button
          onClick={handleFollowToggle}
          disabled={loadingFollow}
          className={`btn-follow ${isFollowing ? 'following' : ''}`}
          style={{
            width: '100%',
            padding: '8px 16px',
            borderRadius: '10px',
            fontSize: '0.85rem',
            fontWeight: '600',
            border: isFollowing ? '1px solid var(--border-color, #475569)' : 'none',
            background: isFollowing ? 'transparent' : 'var(--primary-color, #6366f1)',
            color: isFollowing ? 'var(--text-main)' : '#ffffff',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            transition: 'all 0.2s',
          }}
        >
          {isFollowing ? (
            <>
              <UserCheck size={16} /> Following
            </>
          ) : (
            <>
              <UserPlus size={16} /> Follow
            </>
          )}
        </button>
      )}
    </div>
  );
};

export default AuthorCard;
