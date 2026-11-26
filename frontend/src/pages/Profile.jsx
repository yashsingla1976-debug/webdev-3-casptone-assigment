import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  UserCheck,
  UserPlus,
  Edit3,
  Globe,
  Calendar,
  FileText,
  Users,
  Settings,
  X,
} from 'lucide-react';
import PostCard from '../components/PostCard';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { formatDate, getAvatarUrl } from '../utils/formatters';

const Profile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser, isAuthenticated, updateProfile } = useAuth();
  const { addToast } = useToast();

  // If no ID param, default to logged in user ID
  const profileUserId = id || currentUser?._id;

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [activeTab, setActiveTab] = useState('published'); // 'published', 'drafts', 'followers', 'following'
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [followLoading, setFollowLoading] = useState(false);

  // Edit Profile Modal State
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    bio: '',
    avatar: '',
    website: '',
    role: 'Author',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const isSelf = currentUser && profileUserId === currentUser._id;

  const loadProfile = async () => {
    if (!profileUserId) {
      navigate('/login');
      return;
    }

    try {
      setLoading(true);
      const data = await api.getUserProfile(profileUserId);
      if (data.success && data.user) {
        setProfile(data.user);
        setIsFollowing(data.user.isFollowing);
        setFollowersCount(data.user.stats?.followersCount || 0);
        setEditForm({
          name: data.user.name || '',
          bio: data.user.bio || '',
          avatar: data.user.avatar || '',
          website: data.user.website || '',
          role: data.user.role || 'Author',
        });
      }
    } catch (err) {
      addToast({
        title: 'Error',
        message: err.message || 'Failed to load user profile',
        type: 'error',
      });
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const loadPosts = async (status = 'published') => {
    try {
      const data = await api.getUserPosts(profileUserId, `?status=${status}`);
      if (data.success) {
        setPosts(data.posts || []);
      }
    } catch (err) {
      console.error('Failed to load user posts', err);
    }
  };

  const loadFollowersList = async () => {
    try {
      const data = await api.getFollowers(profileUserId);
      if (data.success) {
        setFollowers(data.followers || []);
      }
    } catch (err) {
      console.error('Failed to load followers list', err);
    }
  };

  const loadFollowingList = async () => {
    try {
      const data = await api.getFollowing(profileUserId);
      if (data.success) {
        setFollowing(data.following || []);
      }
    } catch (err) {
      console.error('Failed to load following list', err);
    }
  };

  useEffect(() => {
    loadProfile();
  }, [profileUserId]);

  useEffect(() => {
    if (activeTab === 'published') {
      loadPosts('published');
    } else if (activeTab === 'drafts' && isSelf) {
      loadPosts('draft');
    } else if (activeTab === 'followers') {
      loadFollowersList();
    } else if (activeTab === 'following') {
      loadFollowingList();
    }
  }, [activeTab, profileUserId, isSelf]);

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
      const data = await api.toggleFollow(profileUserId);
      if (data.success) {
        setIsFollowing(data.isFollowing);
        setFollowersCount(data.followersCount);
        addToast({
          title: data.isFollowing ? 'Followed' : 'Unfollowed',
          message: data.message,
          type: 'success',
        });
      }
    } catch (err) {
      addToast({
        title: 'Error',
        message: err.message || 'Failed to toggle follow',
        type: 'error',
      });
    } finally {
      setFollowLoading(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      setSavingProfile(true);
      await updateProfile(editForm);
      addToast({
        title: 'Profile Updated',
        message: 'Your profile information has been saved.',
        type: 'success',
      });
      setEditModalOpen(false);
      loadProfile();
    } catch (err) {
      addToast({
        title: 'Error',
        message: err.message || 'Failed to update profile',
        type: 'error',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  if (loading) {
    return (
      <div style={{ maxWidth: '900px', margin: '80px auto', textAlign: 'center', color: 'var(--text-muted)' }}>
        Loading profile...
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', padding: '36px 20px' }}>
      {/* Profile Card Header */}
      <div
        style={{
          background: 'var(--surface-color, #1e293b)',
          border: '1px solid var(--border-color, #334155)',
          borderRadius: '24px',
          padding: '36px',
          marginBottom: '36px',
          boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.25)',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '24px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
            <img
              src={getAvatarUrl(profile)}
              alt={profile.name}
              style={{
                width: '96px',
                height: '96px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '3px solid var(--primary-color, #6366f1)',
              }}
            />

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                <h2 style={{ margin: 0, fontSize: '1.6rem', fontWeight: '800' }}>
                  {profile.name}
                </h2>
                <span
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: '700',
                    padding: '3px 10px',
                    borderRadius: '9999px',
                    background:
                      profile.role === 'Admin'
                        ? 'rgba(168, 85, 247, 0.2)'
                        : profile.role === 'Author'
                        ? 'rgba(99, 102, 241, 0.2)'
                        : 'rgba(148, 163, 184, 0.2)',
                    color:
                      profile.role === 'Admin'
                        ? '#c084fc'
                        : profile.role === 'Author'
                        ? '#818cf8'
                        : '#94a3b8',
                  }}
                >
                  {profile.role}
                </span>
              </div>

              <p
                style={{
                  margin: '0 0 12px 0',
                  color: 'var(--text-muted, #94a3b8)',
                  maxWidth: '540px',
                  lineHeight: 1.5,
                  fontSize: '0.95rem',
                }}
              >
                {profile.bio || 'Author and reader on BlogSphere.'}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '16px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {profile.website && (
                  <a
                    href={profile.website}
                    target="_blank"
                    rel="noreferrer"
                    style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#818cf8', textDecoration: 'none' }}
                  >
                    <Globe size={14} /> {profile.website.replace(/^https?:\/\//, '')}
                  </a>
                )}
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Calendar size={14} /> Joined {formatDate(profile.createdAt)}
                </span>
              </div>
            </div>
          </div>

          {/* Action button: Edit if own profile, Follow/Unfollow if other */}
          <div>
            {isSelf ? (
              <button
                onClick={() => setEditModalOpen(true)}
                style={{
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid var(--border-color, #334155)',
                  color: 'var(--text-main)',
                  padding: '10px 18px',
                  borderRadius: '12px',
                  fontWeight: '600',
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  transition: 'background 0.2s',
                }}
              >
                <Settings size={16} /> Edit Profile
              </button>
            ) : (
              <button
                onClick={handleFollowToggle}
                disabled={followLoading}
                style={{
                  background: isFollowing ? 'transparent' : 'var(--primary-color, #6366f1)',
                  border: isFollowing ? '1px solid var(--border-color, #475569)' : 'none',
                  color: isFollowing ? 'var(--text-main)' : '#ffffff',
                  padding: '10px 22px',
                  borderRadius: '12px',
                  fontWeight: '600',
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: isFollowing ? 'none' : '0 4px 12px rgba(99, 102, 241, 0.3)',
                }}
              >
                {isFollowing ? (
                  <>
                    <UserCheck size={18} /> Following
                  </>
                ) : (
                  <>
                    <UserPlus size={18} /> Follow Author
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Stats Row */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: '16px',
            marginTop: '28px',
            paddingTop: '24px',
            borderTop: '1px solid var(--border-color, #334155)',
          }}
        >
          <div
            onClick={() => setActiveTab('published')}
            style={{ cursor: 'pointer', padding: '10px', borderRadius: '10px', background: activeTab === 'published' ? 'rgba(99, 102, 241, 0.1)' : 'transparent' }}
          >
            <div style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--text-main)' }}>
              {profile.stats?.publishedPostsCount || 0}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Stories Published</div>
          </div>

          <div
            onClick={() => setActiveTab('followers')}
            style={{ cursor: 'pointer', padding: '10px', borderRadius: '10px', background: activeTab === 'followers' ? 'rgba(99, 102, 241, 0.1)' : 'transparent' }}
          >
            <div style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--text-main)' }}>
              {followersCount}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Followers</div>
          </div>

          <div
            onClick={() => setActiveTab('following')}
            style={{ cursor: 'pointer', padding: '10px', borderRadius: '10px', background: activeTab === 'following' ? 'rgba(99, 102, 241, 0.1)' : 'transparent' }}
          >
            <div style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--text-main)' }}>
              {profile.stats?.followingCount || 0}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Following</div>
          </div>
        </div>
      </div>

      {/* Tabs navigation */}
      <div
        style={{
          display: 'flex',
          gap: '12px',
          borderBottom: '1px solid var(--border-color, #334155)',
          paddingBottom: '12px',
          marginBottom: '28px',
        }}
      >
        <button
          onClick={() => setActiveTab('published')}
          style={{
            background: 'none',
            border: 'none',
            fontSize: '0.95rem',
            fontWeight: activeTab === 'published' ? '700' : '500',
            color: activeTab === 'published' ? '#818cf8' : 'var(--text-muted)',
            cursor: 'pointer',
            padding: '6px 12px',
            borderRadius: '8px',
            backgroundColor: activeTab === 'published' ? 'rgba(99, 102, 241, 0.12)' : 'transparent',
          }}
        >
          Published ({profile.stats?.publishedPostsCount || 0})
        </button>

        {isSelf && (
          <button
            onClick={() => setActiveTab('drafts')}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '0.95rem',
              fontWeight: activeTab === 'drafts' ? '700' : '500',
              color: activeTab === 'drafts' ? '#fbbf24' : 'var(--text-muted)',
              cursor: 'pointer',
              padding: '6px 12px',
              borderRadius: '8px',
              backgroundColor: activeTab === 'drafts' ? 'rgba(234, 179, 8, 0.12)' : 'transparent',
            }}
          >
            Drafts 📝
          </button>
        )}

        <button
          onClick={() => setActiveTab('followers')}
          style={{
            background: 'none',
            border: 'none',
            fontSize: '0.95rem',
            fontWeight: activeTab === 'followers' ? '700' : '500',
            color: activeTab === 'followers' ? '#818cf8' : 'var(--text-muted)',
            cursor: 'pointer',
            padding: '6px 12px',
            borderRadius: '8px',
            backgroundColor: activeTab === 'followers' ? 'rgba(99, 102, 241, 0.12)' : 'transparent',
          }}
        >
          Followers ({followersCount})
        </button>

        <button
          onClick={() => setActiveTab('following')}
          style={{
            background: 'none',
            border: 'none',
            fontSize: '0.95rem',
            fontWeight: activeTab === 'following' ? '700' : '500',
            color: activeTab === 'following' ? '#818cf8' : 'var(--text-muted)',
            cursor: 'pointer',
            padding: '6px 12px',
            borderRadius: '8px',
            backgroundColor: activeTab === 'following' ? 'rgba(99, 102, 241, 0.12)' : 'transparent',
          }}
        >
          Following ({profile.stats?.followingCount || 0})
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'published' || activeTab === 'drafts' ? (
        posts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', background: 'var(--surface-color)', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
            <FileText size={36} color="var(--primary-color)" style={{ opacity: 0.5, marginBottom: '12px' }} />
            <h3 style={{ margin: '0 0 6px 0' }}>No {activeTab === 'drafts' ? 'drafts' : 'published stories'}</h3>
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>
              {isSelf ? 'Start writing your next idea!' : 'This author hasn\'t posted in this section yet.'}
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onPostDeleted={(id) => setPosts((p) => p.filter((x) => x._id !== id))}
              />
            ))}
          </div>
        )
      ) : activeTab === 'followers' ? (
        followers.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: 'var(--text-muted)' }}>
            No followers yet.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '16px' }}>
            {followers.map((u) => (
              <div
                key={u._id}
                onClick={() => navigate(`/author/${u._id}`)}
                style={{
                  background: 'var(--surface-color)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '14px',
                  padding: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  cursor: 'pointer',
                }}
              >
                <img src={getAvatarUrl(u)} alt={u.name} style={{ width: '44px', height: '44px', borderRadius: '50%' }} />
                <div>
                  <h4 style={{ margin: 0, fontSize: '0.95rem' }}>{u.name}</h4>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{u.role}</span>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        /* Following Tab */
        following.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: 'var(--text-muted)' }}>
            Not following any creators yet.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '16px' }}>
            {following.map((u) => (
              <div
                key={u._id}
                onClick={() => navigate(`/author/${u._id}`)}
                style={{
                  background: 'var(--surface-color)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '14px',
                  padding: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  cursor: 'pointer',
                }}
              >
                <img src={getAvatarUrl(u)} alt={u.name} style={{ width: '44px', height: '44px', borderRadius: '50%' }} />
                <div>
                  <h4 style={{ margin: 0, fontSize: '0.95rem' }}>{u.name}</h4>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{u.role}</span>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* Edit Profile Modal */}
      {editModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 999,
            padding: '20px',
          }}
        >
          <div
            style={{
              background: 'var(--surface-color, #1e293b)',
              border: '1px solid var(--border-color, #334155)',
              borderRadius: '20px',
              padding: '28px',
              maxWidth: '520px',
              width: '100%',
              position: 'relative',
              animation: 'fadeInScale 0.2s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '700' }}>Edit Profile</h3>
              <button
                onClick={() => setEditModalOpen(false)}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '6px' }}>
                  Full Name
                </label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  required
                  style={{
                    width: '100%',
                    background: 'var(--input-bg, #0f172a)',
                    border: '1px solid var(--border-color, #334155)',
                    borderRadius: '8px',
                    padding: '10px 12px',
                    color: 'var(--text-main)',
                    fontSize: '0.9rem',
                    outline: 'none',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '6px' }}>
                  Bio
                </label>
                <textarea
                  rows={3}
                  value={editForm.bio}
                  onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                  style={{
                    width: '100%',
                    background: 'var(--input-bg, #0f172a)',
                    border: '1px solid var(--border-color, #334155)',
                    borderRadius: '8px',
                    padding: '10px 12px',
                    color: 'var(--text-main)',
                    fontSize: '0.9rem',
                    outline: 'none',
                    resize: 'vertical',
                    fontFamily: 'inherit',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '6px' }}>
                  Avatar Image URL
                </label>
                <input
                  type="text"
                  placeholder="Paste direct image link..."
                  value={editForm.avatar}
                  onChange={(e) => setEditForm({ ...editForm, avatar: e.target.value })}
                  style={{
                    width: '100%',
                    background: 'var(--input-bg, #0f172a)',
                    border: '1px solid var(--border-color, #334155)',
                    borderRadius: '8px',
                    padding: '10px 12px',
                    color: 'var(--text-main)',
                    fontSize: '0.9rem',
                    outline: 'none',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '6px' }}>
                  Website / Social Link
                </label>
                <input
                  type="text"
                  placeholder="https://..."
                  value={editForm.website}
                  onChange={(e) => setEditForm({ ...editForm, website: e.target.value })}
                  style={{
                    width: '100%',
                    background: 'var(--input-bg, #0f172a)',
                    border: '1px solid var(--border-color, #334155)',
                    borderRadius: '8px',
                    padding: '10px 12px',
                    color: 'var(--text-main)',
                    fontSize: '0.9rem',
                    outline: 'none',
                  }}
                />
              </div>

              {/* Role Toggle for Reader / Author */}
              {profile.role !== 'Admin' && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '6px' }}>
                    Account Role
                  </label>
                  <select
                    value={editForm.role}
                    onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                    style={{
                      width: '100%',
                      background: 'var(--input-bg, #0f172a)',
                      border: '1px solid var(--border-color, #334155)',
                      borderRadius: '8px',
                      padding: '10px 12px',
                      color: 'var(--text-main)',
                      fontSize: '0.9rem',
                      outline: 'none',
                    }}
                  >
                    <option value="Author">Author (Can write and publish articles)</option>
                    <option value="Reader">Reader (Can read, like, and comment)</option>
                  </select>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  style={{
                    background: 'transparent',
                    border: '1px solid var(--border-color, #334155)',
                    color: 'var(--text-main)',
                    padding: '8px 16px',
                    borderRadius: '8px',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={savingProfile}
                  style={{
                    background: 'var(--primary-color, #6366f1)',
                    border: 'none',
                    color: '#fff',
                    padding: '8px 20px',
                    borderRadius: '8px',
                    fontWeight: '600',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                  }}
                >
                  {savingProfile ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
