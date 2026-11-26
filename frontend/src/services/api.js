const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

/**
 * Universal Fetch API wrapper with authentication token attachment
 */
const request = async (endpoint, options = {}) => {
  const token = localStorage.getItem('blogsphere_token');

  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const config = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const error = new Error(data.message || `Request failed with status ${response.status}`);
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (err) {
    throw err;
  }
};

export const api = {
  // Auth
  register: (userData) => request('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
  login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  getMe: () => request('/auth/me'),
  updateProfile: (data) => request('/auth/profile', { method: 'PUT', body: JSON.stringify(data) }),

  // Posts
  getPosts: (params = '') => request(`/posts${params}`),
  getPersonalizedFeed: (params = '') => request(`/posts/feed${params}`),
  getPostById: (id) => request(`/posts/${id}`),
  createPost: (postData) => request('/posts', { method: 'POST', body: JSON.stringify(postData) }),
  updatePost: (id, postData) => request(`/posts/${id}`, { method: 'PUT', body: JSON.stringify(postData) }),
  deletePost: (id) => request(`/posts/${id}`, { method: 'DELETE' }),
  toggleLikePost: (id) => request(`/posts/${id}/like`, { method: 'POST' }),
  getAllTags: () => request('/posts/tags/all'),

  // Comments
  getPostComments: (postId) => request(`/comments/post/${postId}`),
  addComment: (postId, commentData) => request(`/comments/post/${postId}`, { method: 'POST', body: JSON.stringify(commentData) }),
  toggleLikeComment: (commentId) => request(`/comments/${commentId}/like`, { method: 'POST' }),
  deleteComment: (commentId) => request(`/comments/${commentId}`, { method: 'DELETE' }),

  // Follow
  toggleFollow: (authorId) => request(`/follow/${authorId}`, { method: 'POST' }),
  getFollowers: (authorId) => request(`/follow/${authorId}/followers`),
  getFollowing: (authorId) => request(`/follow/${authorId}/following`),

  // Users
  getUserProfile: (id) => request(`/users/${id}`),
  getUserPosts: (id, params = '') => request(`/users/${id}/posts${params}`),
  getFeaturedAuthors: () => request('/users/authors/featured'),

  // Notifications
  getNotifications: (params = '') => request(`/notifications${params}`),
  getUnreadCount: () => request('/notifications/unread-count'),
  markAsRead: (id) => request(`/notifications/${id}/read`, { method: 'PUT' }),
  markAllAsRead: () => request('/notifications/read-all', { method: 'PUT' }),

  // Admin
  getAdminStats: () => request('/admin/stats'),
  getAllUsers: (params = '') => request(`/admin/users${params}`),
  updateUserRole: (id, role) => request(`/admin/users/${id}/role`, { method: 'PUT', body: JSON.stringify({ role }) }),
  deleteUser: (id) => request(`/admin/users/${id}`, { method: 'DELETE' }),
  toggleFeaturePost: (id) => request(`/admin/posts/${id}/feature`, { method: 'PUT' }),
};

export default api;
