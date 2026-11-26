import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Rss, Compass, TrendingUp, Sparkles, UserPlus, Tag } from 'lucide-react';
import PostCard from '../components/PostCard';
import AuthorCard from '../components/AuthorCard';
import TagBadge from '../components/TagBadge';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const Home = () => {
  const { isAuthenticated, user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTab = searchParams.get('tab') || (isAuthenticated ? 'foryou' : 'explore');

  const [posts, setPosts] = useState([]);
  const [featuredPost, setFeaturedPost] = useState(null);
  const [featuredAuthors, setFeaturedAuthors] = useState([]);
  const [popularTags, setPopularTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedNotice, setFeedNotice] = useState(null);

  const setTab = (tab) => {
    setSearchParams({ tab });
  };

  const loadHomeData = async () => {
    try {
      setLoading(true);

      // Fetch featured authors and popular tags in parallel
      const [authorsRes, tagsRes] = await Promise.all([
        api.getFeaturedAuthors().catch(() => ({ authors: [] })),
        api.getAllTags().catch(() => ({ tags: [] })),
      ]);

      setFeaturedAuthors(authorsRes.authors || []);
      setPopularTags(tagsRes.tags || []);

      // Fetch posts according to active tab
      if (activeTab === 'foryou' && isAuthenticated) {
        const feedRes = await api.getPersonalizedFeed('?limit=10');
        if (feedRes.success) {
          setPosts(feedRes.posts || []);
          if (feedRes.isFallback) {
            setFeedNotice(
              feedRes.followingCount === 0
                ? 'You are not following any authors yet. Showing top trending posts from the community!'
                : 'The authors you follow have not published any new articles yet. Here are trending posts!'
            );
          } else {
            setFeedNotice(null);
          }
        }
      } else if (activeTab === 'trending') {
        const trendRes = await api.getPosts('?sort=popular&limit=10');
        if (trendRes.success) {
          setPosts(trendRes.posts || []);
          setFeedNotice(null);
        }
      } else {
        // 'explore' tab (latest published posts)
        const exploreRes = await api.getPosts('?limit=10');
        if (exploreRes.success) {
          setPosts(exploreRes.posts || []);
          // Pick the first featured post if available
          const featured = exploreRes.posts.find((p) => p.isFeatured);
          setFeaturedPost(featured || exploreRes.posts[0] || null);
          setFeedNotice(null);
        }
      }
    } catch (err) {
      console.error('Failed to load home data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHomeData();
  }, [activeTab, isAuthenticated]);

  const handlePostDeleted = (deletedId) => {
    setPosts((prev) => prev.filter((p) => p._id !== deletedId));
  };

  return (
    <div className="home-page" style={{ maxWidth: '1280px', margin: '0 auto', padding: '24px 20px' }}>
      {/* Featured Hero Header for Guests & Explore */}
      {featuredPost && activeTab === 'explore' && (
        <div
          onClick={() => (window.location.href = `/posts/${featuredPost._id}`)}
          style={{
            position: 'relative',
            borderRadius: '24px',
            overflow: 'hidden',
            marginBottom: '40px',
            minHeight: '340px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            padding: '36px',
            cursor: 'pointer',
            backgroundImage: `linear-gradient(to top, rgba(15, 23, 42, 0.95) 10%, rgba(15, 23, 42, 0.4) 60%, rgba(15, 23, 42, 0.2) 100%), url(${featuredPost.coverImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
            border: '1px solid var(--border-color, #334155)',
          }}
        >
          <div style={{ maxWidth: '780px' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
                color: '#fff',
                fontSize: '0.75rem',
                fontWeight: '700',
                padding: '4px 12px',
                borderRadius: '9999px',
                marginBottom: '12px',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
              }}
            >
              <Sparkles size={13} /> Featured Story
            </span>
            <h1
              style={{
                fontSize: 'clamp(1.5rem, 3.5vw, 2.4rem)',
                fontWeight: '800',
                color: '#ffffff',
                lineHeight: 1.25,
                margin: '0 0 12px 0',
              }}
            >
              {featuredPost.title}
            </h1>
            <p
              style={{
                color: '#cbd5e1',
                fontSize: '1rem',
                lineHeight: 1.5,
                margin: '0 0 16px 0',
                maxWidth: '650px',
              }}
            >
              {featuredPost.summary}
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#94a3b8', fontSize: '0.85rem' }}>
              <span>By {featuredPost.author?.name}</span>
              <span>•</span>
              <span>{featuredPost.readTime} min read</span>
            </div>
          </div>
        </div>
      )}

      {/* Main Grid: Feed column + Sidebar */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 340px', gap: '36px' }} className="home-grid">
        {/* Main Content Column */}
        <main>
          {/* Navigation Tabs */}
          <div
            style={{
              display: 'flex',
              gap: '12px',
              borderBottom: '1px solid var(--border-color, #334155)',
              paddingBottom: '12px',
              marginBottom: '24px',
            }}
          >
            {isAuthenticated && (
              <button
                onClick={() => setTab('foryou')}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '0.95rem',
                  fontWeight: activeTab === 'foryou' ? '700' : '500',
                  color: activeTab === 'foryou' ? '#818cf8' : 'var(--text-muted, #94a3b8)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 14px',
                  borderRadius: '10px',
                  backgroundColor: activeTab === 'foryou' ? 'rgba(99, 102, 241, 0.12)' : 'transparent',
                  transition: 'all 0.15s',
                }}
              >
                <Rss size={17} /> For You (Followed)
              </button>
            )}

            <button
              onClick={() => setTab('explore')}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '0.95rem',
                fontWeight: activeTab === 'explore' ? '700' : '500',
                color: activeTab === 'explore' ? '#818cf8' : 'var(--text-muted, #94a3b8)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 14px',
                borderRadius: '10px',
                backgroundColor: activeTab === 'explore' ? 'rgba(99, 102, 241, 0.12)' : 'transparent',
                transition: 'all 0.15s',
              }}
            >
              <Compass size={17} /> Latest Posts
            </button>

            <button
              onClick={() => setTab('trending')}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '0.95rem',
                fontWeight: activeTab === 'trending' ? '700' : '500',
                color: activeTab === 'trending' ? '#818cf8' : 'var(--text-muted, #94a3b8)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 14px',
                borderRadius: '10px',
                backgroundColor: activeTab === 'trending' ? 'rgba(99, 102, 241, 0.12)' : 'transparent',
                transition: 'all 0.15s',
              }}
            >
              <TrendingUp size={17} /> Trending
            </button>
          </div>

          {/* Feed Notice (e.g. Fallback if user follows nobody) */}
          {feedNotice && (
            <div
              style={{
                background: 'rgba(99, 102, 241, 0.1)',
                border: '1px solid rgba(99, 102, 241, 0.3)',
                borderRadius: '12px',
                padding: '14px 18px',
                marginBottom: '24px',
                color: '#cbd5e1',
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
              }}
            >
              <Sparkles size={18} color="#818cf8" />
              <span>{feedNotice}</span>
            </div>
          )}

          {/* Post Feed */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
              Loading posts...
            </div>
          ) : posts.length === 0 ? (
            <div
              style={{
                background: 'var(--surface-color, #1e293b)',
                borderRadius: '16px',
                padding: '48px 24px',
                textAlign: 'center',
                border: '1px solid var(--border-color, #334155)',
              }}
            >
              <Compass size={40} color="var(--primary-color)" style={{ margin: '0 auto 16px', opacity: 0.6 }} />
              <h3 style={{ margin: '0 0 8px' }}>No posts found</h3>
              <p style={{ color: 'var(--text-muted)', margin: '0 0 20px' }}>
                {activeTab === 'foryou'
                  ? 'Follow authors from the sidebar to curate your personal feed!'
                  : 'Be the first creator to publish an article on BlogSphere.'}
              </p>
              {isAuthenticated && (
                <Link
                  to="/create-post"
                  style={{
                    background: 'var(--primary-color, #6366f1)',
                    color: '#fff',
                    textDecoration: 'none',
                    padding: '8px 18px',
                    borderRadius: '8px',
                    fontWeight: '600',
                    fontSize: '0.85rem',
                  }}
                >
                  Write Post
                </Link>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {posts.map((post) => (
                <PostCard key={post._id} post={post} onPostDeleted={handlePostDeleted} />
              ))}
            </div>
          )}
        </main>

        {/* Sidebar */}
        <aside className="home-sidebar" style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          {/* Top Authors */}
          <div
            style={{
              background: 'var(--surface-color, #1e293b)',
              border: '1px solid var(--border-color, #334155)',
              borderRadius: '20px',
              padding: '24px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px' }}>
              <UserPlus size={18} color="var(--primary-color, #6366f1)" />
              <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: '700' }}>
                Featured Creators
              </h3>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {featuredAuthors.slice(0, 4).map((author) => (
                <AuthorCard key={author._id} author={author} />
              ))}
            </div>
          </div>

          {/* Popular Tags */}
          <div
            style={{
              background: 'var(--surface-color, #1e293b)',
              border: '1px solid var(--border-color, #334155)',
              borderRadius: '20px',
              padding: '24px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <Tag size={18} color="var(--primary-color, #6366f1)" />
              <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: '700' }}>
                Recommended Topics
              </h3>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {popularTags.length === 0 ? (
                <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No tags yet</span>
              ) : (
                popularTags.map((tag, idx) => (
                  <TagBadge key={idx} tag={tag} />
                ))
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Home;
