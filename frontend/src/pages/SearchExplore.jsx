import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, X, Sparkles, Tag, ArrowUpDown } from 'lucide-react';
import PostCard from '../components/PostCard';
import TagBadge from '../components/TagBadge';
import api from '../services/api';

const SearchExplore = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialSearch = searchParams.get('q') || '';
  const initialTag = searchParams.get('tag') || '';
  const initialSort = searchParams.get('sort') || 'newest';

  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedTag, setSelectedTag] = useState(initialTag);
  const [sortBy, setSortBy] = useState(initialSort);

  const [posts, setPosts] = useState([]);
  const [availableTags, setAvailableTags] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Load all available tags once
  useEffect(() => {
    const fetchTags = async () => {
      try {
        const data = await api.getAllTags();
        if (data.success) {
          setAvailableTags(data.tags || []);
        }
      } catch (err) {
        console.error('Failed to load tags:', err);
      }
    };
    fetchTags();
  }, []);

  // Sync state when URL search params change
  useEffect(() => {
    const q = searchParams.get('q') || '';
    const t = searchParams.get('tag') || '';
    const s = searchParams.get('sort') || 'newest';
    setSearchQuery(q);
    setSelectedTag(t);
    setSortBy(s);
    performSearch(q, t, s);
  }, [searchParams]);

  const performSearch = async (queryText, tag, sort) => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (queryText && queryText.trim()) params.append('search', queryText.trim());
      if (tag) params.append('tag', tag);
      if (sort && sort !== 'newest') params.append('sort', sort);
      params.append('limit', '20');

      const data = await api.getPosts(`?${params.toString()}`);
      if (data.success) {
        setPosts(data.posts || []);
        setTotalCount(data.total || 0);
      }
    } catch (err) {
      console.error('Search failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = {};
    if (searchQuery.trim()) params.q = searchQuery.trim();
    if (selectedTag) params.tag = selectedTag;
    if (sortBy && sortBy !== 'newest') params.sort = sortBy;
    setSearchParams(params);
  };

  const handleTagClick = (tag) => {
    const nextTag = selectedTag === tag ? '' : tag;
    setSelectedTag(nextTag);
    const params = {};
    if (searchQuery.trim()) params.q = searchQuery.trim();
    if (nextTag) params.tag = nextTag;
    if (sortBy && sortBy !== 'newest') params.sort = sortBy;
    setSearchParams(params);
  };

  const handleSortChange = (newSort) => {
    setSortBy(newSort);
    const params = {};
    if (searchQuery.trim()) params.q = searchQuery.trim();
    if (selectedTag) params.tag = selectedTag;
    if (newSort !== 'newest') params.sort = newSort;
    setSearchParams(params);
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedTag('');
    setSortBy('newest');
    setSearchParams({});
  };

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '36px 20px' }}>
      {/* Search Header */}
      <div style={{ textAlign: 'center', marginBottom: '36px' }}>
        <h1 style={{ fontSize: '2.2rem', fontWeight: '800', marginBottom: '8px' }}>
          Explore Stories & Ideas
        </h1>
        <p style={{ color: 'var(--text-muted, #94a3b8)', fontSize: '1rem', margin: 0 }}>
          Search across titles, content, and topics using full-text indexing
        </p>
      </div>

      {/* Search Bar Input */}
      <form
        onSubmit={handleSearchSubmit}
        style={{
          display: 'flex',
          alignItems: 'center',
          background: 'var(--surface-color, #1e293b)',
          border: '1px solid var(--border-color, #334155)',
          borderRadius: '16px',
          padding: '6px 12px 6px 18px',
          boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.2)',
          marginBottom: '24px',
        }}
      >
        <Search size={20} color="var(--primary-color, #6366f1)" style={{ marginRight: '12px' }} />
        <input
          type="text"
          placeholder="Search by keywords, title, or concepts (e.g. 'React 19', 'Socket.IO', 'Microservices')..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            color: 'var(--text-main)',
            fontSize: '1rem',
            outline: 'none',
            padding: '10px 0',
          }}
        />

        {searchQuery && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              const params = {};
              if (selectedTag) params.tag = selectedTag;
              if (sortBy !== 'newest') params.sort = sortBy;
              setSearchParams(params);
            }}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: '6px',
              marginRight: '6px',
            }}
          >
            <X size={18} />
          </button>
        )}

        <button
          type="submit"
          style={{
            background: 'var(--primary-color, #6366f1)',
            border: 'none',
            borderRadius: '10px',
            color: '#fff',
            padding: '10px 22px',
            fontSize: '0.9rem',
            fontWeight: '600',
            cursor: 'pointer',
          }}
        >
          Search
        </button>
      </form>

      {/* Filter and Sort Controls */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          padding: '16px 20px',
          background: 'var(--surface-color, #1e293b)',
          border: '1px solid var(--border-color, #334155)',
          borderRadius: '16px',
          marginBottom: '28px',
        }}
      >
        {/* Tag Filters */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '600' }}>
            <Tag size={14} /> Topics:
          </span>
          {availableTags.slice(0, 8).map((tag, idx) => (
            <TagBadge
              key={idx}
              tag={tag}
              active={selectedTag === tag}
              onClick={handleTagClick}
            />
          ))}
          {selectedTag && (
            <button
              onClick={() => handleTagClick(selectedTag)}
              style={{
                background: 'rgba(239, 68, 68, 0.15)',
                border: 'none',
                color: '#ef4444',
                padding: '2px 8px',
                borderRadius: '6px',
                fontSize: '0.75rem',
                cursor: 'pointer',
              }}
            >
              Clear Tag
            </button>
          )}
        </div>

        {/* Sort Dropdown */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ArrowUpDown size={14} color="var(--text-muted)" />
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => handleSortChange(e.target.value)}
            style={{
              background: 'var(--input-bg, #0f172a)',
              border: '1px solid var(--border-color, #334155)',
              color: 'var(--text-main)',
              borderRadius: '8px',
              padding: '6px 10px',
              fontSize: '0.85rem',
              outline: 'none',
              cursor: 'pointer',
            }}
          >
            <option value="newest">Newest First</option>
            <option value="popular">Most Popular (Views & Likes)</option>
            <option value="readTime">Quick Reads</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </div>

      {/* Results Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
        <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '700' }}>
          {loading ? 'Searching...' : `Found ${totalCount} ${totalCount === 1 ? 'result' : 'results'}`}
        </h3>

        {(searchQuery || selectedTag || sortBy !== 'newest') && (
          <button
            onClick={clearAllFilters}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--primary-color, #818cf8)',
              fontSize: '0.85rem',
              cursor: 'pointer',
              fontWeight: '600',
            }}
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Posts List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
          Performing full-text search...
        </div>
      ) : posts.length === 0 ? (
        <div
          style={{
            background: 'var(--surface-color, #1e293b)',
            border: '1px solid var(--border-color, #334155)',
            borderRadius: '20px',
            padding: '60px 24px',
            textAlign: 'center',
          }}
        >
          <Search size={42} color="var(--primary-color)" style={{ opacity: 0.5, marginBottom: '16px' }} />
          <h3 style={{ margin: '0 0 8px 0' }}>No stories matched your criteria</h3>
          <p style={{ color: 'var(--text-muted)', margin: '0 0 20px 0' }}>
            Try using different keywords or clearing tag filters.
          </p>
          <button
            onClick={clearAllFilters}
            style={{
              background: 'var(--primary-color, #6366f1)',
              border: 'none',
              color: '#fff',
              padding: '8px 18px',
              borderRadius: '8px',
              fontWeight: '600',
              cursor: 'pointer',
            }}
          >
            Show All Articles
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {posts.map((post) => (
            <PostCard key={post._id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchExplore;
