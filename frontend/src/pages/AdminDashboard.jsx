import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Users,
  FileText,
  MessageCircle,
  Heart,
  Search,
  Star,
  Trash2,
  CheckCircle,
  Filter,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { formatTimeAgo, getAvatarUrl } from '../utils/formatters';

const AdminDashboard = () => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  // User management filters
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'users', 'posts'

  const loadAdminData = async () => {
    try {
      setLoading(true);
      const [statsRes, usersRes, postsRes] = await Promise.all([
        api.getAdminStats(),
        api.getAllUsers('?limit=50'),
        api.getPosts('?limit=30'),
      ]);

      if (statsRes.success) setStats(statsRes.stats);
      if (usersRes.success) setUsers(usersRes.users || []);
      if (postsRes.success) setPosts(postsRes.posts || []);
    } catch (err) {
      addToast({
        title: 'Error',
        message: err.message || 'Failed to fetch admin data',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    try {
      const data = await api.updateUserRole(userId, newRole);
      if (data.success) {
        addToast({
          title: 'Role Updated',
          message: data.message,
          type: 'success',
        });
        setUsers((prev) =>
          prev.map((u) => (u._id === userId ? { ...u, role: newRole } : u))
        );
      }
    } catch (err) {
      addToast({
        title: 'Error',
        message: err.message || 'Could not update role',
        type: 'error',
      });
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`Permanently delete user "${userName}" and all their posts?`)) {
      return;
    }

    try {
      const data = await api.deleteUser(userId);
      if (data.success) {
        addToast({
          title: 'User Deleted',
          message: data.message,
          type: 'success',
        });
        setUsers((prev) => prev.filter((u) => u._id !== userId));
      }
    } catch (err) {
      addToast({
        title: 'Error',
        message: err.message || 'Could not delete user',
        type: 'error',
      });
    }
  };

  const handleToggleFeature = async (postId) => {
    try {
      const data = await api.toggleFeaturePost(postId);
      if (data.success) {
        addToast({
          title: 'Post Updated',
          message: data.message,
          type: 'success',
        });
        setPosts((prev) =>
          prev.map((p) => (p._id === postId ? { ...p, isFeatured: data.isFeatured } : p))
        );
      }
    } catch (err) {
      addToast({
        title: 'Error',
        message: err.message || 'Failed to toggle feature',
        type: 'error',
      });
    }
  };

  const handleDeletePost = async (postId, title) => {
    if (!window.confirm(`Admin: Permanently delete "${title}"?`)) return;

    try {
      const data = await api.deletePost(postId);
      if (data.success) {
        addToast({
          title: 'Post Deleted',
          message: 'Post removed by administrator.',
          type: 'success',
        });
        setPosts((prev) => prev.filter((p) => p._id !== postId));
      }
    } catch (err) {
      addToast({
        title: 'Error',
        message: err.message || 'Failed to delete post',
        type: 'error',
      });
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase());
    const matchesRole = roleFilter ? u.role === roleFilter : true;
    return matchesSearch && matchesRole;
  });

  if (loading) {
    return (
      <div style={{ maxWidth: '1200px', margin: '80px auto', textAlign: 'center', color: 'var(--text-muted)' }}>
        Loading platform analytics...
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '36px 20px' }}>
      {/* Admin Header */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          marginBottom: '32px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #a855f7 0%, #ec4899 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              boxShadow: '0 8px 16px rgba(168, 85, 247, 0.35)',
            }}
          >
            <ShieldAlert size={24} />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '800' }}>Admin Command Center</h1>
            <p style={{ margin: '4px 0 0 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Platform metrics, user role governance, and content moderation
            </p>
          </div>
        </div>

        {/* Tab selection */}
        <div
          style={{
            display: 'flex',
            background: 'var(--surface-color, #1e293b)',
            padding: '4px',
            borderRadius: '12px',
            border: '1px solid var(--border-color, #334155)',
          }}
        >
          {['overview', 'users', 'posts'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                background: activeTab === tab ? 'var(--primary-color, #6366f1)' : 'transparent',
                color: activeTab === tab ? '#fff' : 'var(--text-muted)',
                border: 'none',
                padding: '8px 18px',
                borderRadius: '8px',
                fontSize: '0.85rem',
                fontWeight: '600',
                cursor: 'pointer',
                textTransform: 'capitalize',
                transition: 'all 0.15s',
              }}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && stats && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          {/* Top 4 Metric Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '20px',
            }}
          >
            <div
              style={{
                background: 'var(--surface-color, #1e293b)',
                border: '1px solid var(--border-color, #334155)',
                borderRadius: '20px',
                padding: '24px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600' }}>Total Users</span>
                <Users size={20} color="#6366f1" />
              </div>
              <div style={{ fontSize: '2rem', fontWeight: '800' }}>{stats.totalUsers}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                {stats.roles.authors} Authors • {stats.roles.readers} Readers • {stats.roles.admins} Admins
              </div>
            </div>

            <div
              style={{
                background: 'var(--surface-color, #1e293b)',
                border: '1px solid var(--border-color, #334155)',
                borderRadius: '20px',
                padding: '24px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600' }}>Total Posts</span>
                <FileText size={20} color="#10b981" />
              </div>
              <div style={{ fontSize: '2rem', fontWeight: '800' }}>{stats.posts.total}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                {stats.posts.published} Published • {stats.posts.drafts} Drafts
              </div>
            </div>

            <div
              style={{
                background: 'var(--surface-color, #1e293b)',
                border: '1px solid var(--border-color, #334155)',
                borderRadius: '20px',
                padding: '24px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600' }}>Comments & Replies</span>
                <MessageCircle size={20} color="#3b82f6" />
              </div>
              <div style={{ fontSize: '2rem', fontWeight: '800' }}>{stats.totalComments}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                Nested threaded discussions
              </div>
            </div>

            <div
              style={{
                background: 'var(--surface-color, #1e293b)',
                border: '1px solid var(--border-color, #334155)',
                borderRadius: '20px',
                padding: '24px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600' }}>Total Likes</span>
                <Heart size={20} color="#f43f5e" fill="#f43f5e" />
              </div>
              <div style={{ fontSize: '2rem', fontWeight: '800' }}>{stats.totalLikes}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                Community appreciations
              </div>
            </div>
          </div>

          {/* Recent Activity Split */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '24px' }}>
            {/* Recent Signups */}
            <div
              style={{
                background: 'var(--surface-color, #1e293b)',
                border: '1px solid var(--border-color, #334155)',
                borderRadius: '20px',
                padding: '24px',
              }}
            >
              <h3 style={{ margin: '0 0 16px 0', fontSize: '1.05rem', fontWeight: '700' }}>Recent Signups</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {stats.recentUsers.map((u) => (
                  <div
                    key={u._id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      background: 'rgba(255, 255, 255, 0.02)',
                      borderRadius: '10px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <img src={getAvatarUrl(u)} alt={u.name} style={{ width: '32px', height: '32px', borderRadius: '50%' }} />
                      <div>
                        <div style={{ fontSize: '0.85rem', fontWeight: '600' }}>{u.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{u.email}</div>
                      </div>
                    </div>
                    <span
                      style={{
                        fontSize: '0.7rem',
                        fontWeight: '600',
                        padding: '2px 8px',
                        borderRadius: '6px',
                        background:
                          u.role === 'Admin'
                            ? 'rgba(168, 85, 247, 0.2)'
                            : u.role === 'Author'
                            ? 'rgba(99, 102, 241, 0.2)'
                            : 'rgba(148, 163, 184, 0.2)',
                        color:
                          u.role === 'Admin'
                            ? '#c084fc'
                            : u.role === 'Author'
                            ? '#818cf8'
                            : '#94a3b8',
                      }}
                    >
                      {u.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Posts */}
            <div
              style={{
                background: 'var(--surface-color, #1e293b)',
                border: '1px solid var(--border-color, #334155)',
                borderRadius: '20px',
                padding: '24px',
              }}
            >
              <h3 style={{ margin: '0 0 16px 0', fontSize: '1.05rem', fontWeight: '700' }}>Recent Stories</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {stats.recentPosts.map((p) => (
                  <div
                    key={p._id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      background: 'rgba(255, 255, 255, 0.02)',
                      borderRadius: '10px',
                    }}
                  >
                    <div style={{ minWidth: 0, paddingRight: '12px' }}>
                      <div style={{ fontSize: '0.85rem', fontWeight: '600', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {p.title}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        By {p.author?.name || 'Author'} • {formatTimeAgo(p.createdAt)}
                      </div>
                    </div>
                    <span
                      style={{
                        fontSize: '0.7rem',
                        fontWeight: '700',
                        padding: '2px 8px',
                        borderRadius: '6px',
                        background: p.status === 'published' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(234, 179, 8, 0.2)',
                        color: p.status === 'published' ? '#10b981' : '#fbbf24',
                      }}
                    >
                      {p.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* USERS TAB: Management & Roles */}
      {activeTab === 'users' && (
        <div
          style={{
            background: 'var(--surface-color, #1e293b)',
            border: '1px solid var(--border-color, #334155)',
            borderRadius: '20px',
            padding: '24px',
          }}
        >
          {/* Search & Filter */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
            <div style={{ flex: 1, minWidth: '240px', position: 'relative' }}>
              <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '12px' }} />
              <input
                type="text"
                placeholder="Search user by name or email..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                style={{
                  width: '100%',
                  background: 'var(--input-bg, #0f172a)',
                  border: '1px solid var(--border-color, #334155)',
                  borderRadius: '10px',
                  padding: '10px 12px 10px 38px',
                  color: 'var(--text-main)',
                  fontSize: '0.85rem',
                  outline: 'none',
                }}
              />
            </div>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              style={{
                background: 'var(--input-bg, #0f172a)',
                border: '1px solid var(--border-color, #334155)',
                color: 'var(--text-main)',
                borderRadius: '10px',
                padding: '10px 14px',
                fontSize: '0.85rem',
                outline: 'none',
              }}
            >
              <option value="">All Roles</option>
              <option value="Reader">Readers Only</option>
              <option value="Author">Authors Only</option>
              <option value="Admin">Admins Only</option>
            </select>
          </div>

          {/* Users Table */}
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color, #334155)', textAlign: 'left', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '12px 16px' }}>User</th>
                  <th style={{ padding: '12px 16px' }}>Email</th>
                  <th style={{ padding: '12px 16px' }}>Role</th>
                  <th style={{ padding: '12px 16px' }}>Change Role</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr
                    key={u._id}
                    style={{
                      borderBottom: '1px solid var(--border-color, #334155)',
                      transition: 'background 0.15s',
                    }}
                  >
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <img src={getAvatarUrl(u)} alt={u.name} style={{ width: '32px', height: '32px', borderRadius: '50%' }} />
                        <span style={{ fontWeight: '600' }}>{u.name}</span>
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>{u.email}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: '700',
                          padding: '3px 8px',
                          borderRadius: '6px',
                          background:
                            u.role === 'Admin'
                              ? 'rgba(168, 85, 247, 0.2)'
                              : u.role === 'Author'
                              ? 'rgba(99, 102, 241, 0.2)'
                              : 'rgba(148, 163, 184, 0.2)',
                          color:
                            u.role === 'Admin'
                              ? '#c084fc'
                              : u.role === 'Author'
                              ? '#818cf8'
                              : '#94a3b8',
                        }}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u._id, e.target.value)}
                        disabled={u._id === user._id}
                        style={{
                          background: 'var(--input-bg, #0f172a)',
                          border: '1px solid var(--border-color, #334155)',
                          color: 'var(--text-main)',
                          borderRadius: '6px',
                          padding: '4px 8px',
                          fontSize: '0.8rem',
                          outline: 'none',
                        }}
                      >
                        <option value="Reader">Reader</option>
                        <option value="Author">Author</option>
                        <option value="Admin">Admin</option>
                      </select>
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                      {u._id !== user._id && (
                        <button
                          onClick={() => handleDeleteUser(u._id, u.name)}
                          style={{
                            background: 'rgba(239, 68, 68, 0.15)',
                            border: 'none',
                            color: '#ef4444',
                            padding: '6px 10px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontSize: '0.75rem',
                          }}
                        >
                          <Trash2 size={13} /> Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* POSTS TAB: Content Moderation & Feature highlight */}
      {activeTab === 'posts' && (
        <div
          style={{
            background: 'var(--surface-color, #1e293b)',
            border: '1px solid var(--border-color, #334155)',
            borderRadius: '20px',
            padding: '24px',
          }}
        >
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color, #334155)', textAlign: 'left', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '12px 16px' }}>Title</th>
                  <th style={{ padding: '12px 16px' }}>Author</th>
                  <th style={{ padding: '12px 16px' }}>Status</th>
                  <th style={{ padding: '12px 16px' }}>Likes / Views</th>
                  <th style={{ padding: '12px 16px' }}>Featured</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((p) => (
                  <tr key={p._id} style={{ borderBottom: '1px solid var(--border-color, #334155)' }}>
                    <td style={{ padding: '12px 16px', maxWidth: '300px' }}>
                      <div style={{ fontWeight: '600', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {p.title}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {p.tags?.map((t) => `#${t}`).join(' ')}
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>{p.author?.name}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: '700',
                          padding: '2px 8px',
                          borderRadius: '6px',
                          background: p.status === 'published' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(234, 179, 8, 0.2)',
                          color: p.status === 'published' ? '#10b981' : '#fbbf24',
                        }}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>
                      ❤️ {p.likesCount || 0} • 👁️ {p.views || 0}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <button
                        onClick={() => handleToggleFeature(p._id)}
                        style={{
                          background: p.isFeatured ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                          border: '1px solid ' + (p.isFeatured ? '#6366f1' : 'var(--border-color, #334155)'),
                          color: p.isFeatured ? '#818cf8' : 'var(--text-muted)',
                          padding: '4px 10px',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '0.75rem',
                          fontWeight: '600',
                        }}
                      >
                        <Star size={12} fill={p.isFeatured ? '#818cf8' : 'none'} />
                        {p.isFeatured ? 'Featured' : 'Feature'}
                      </button>
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                      <button
                        onClick={() => handleDeletePost(p._id, p.title)}
                        style={{
                          background: 'rgba(239, 68, 68, 0.15)',
                          border: 'none',
                          color: '#ef4444',
                          padding: '6px 10px',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '0.75rem',
                        }}
                      >
                        <Trash2 size={13} /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
