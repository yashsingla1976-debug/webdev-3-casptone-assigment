import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Sparkles, Save, Eye, ArrowLeft, Image, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

const IMAGE_PRESETS = [
  { label: 'Coding / Tech', url: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200&auto=format&fit=crop&q=80' },
  { label: 'React / Frontend', url: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=1200&auto=format&fit=crop&q=80' },
  { label: 'Servers / Cloud', url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1200&auto=format&fit=crop&q=80' },
  { label: 'AI & Data', url: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200&auto=format&fit=crop&q=80' },
  { label: 'Minimal Workspace', url: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1200&auto=format&fit=crop&q=80' },
];

const CreateEditPost = () => {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToast } = useToast();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [summary, setSummary] = useState('');
  const [coverImage, setCoverImage] = useState(IMAGE_PRESETS[0].url);
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState([]);
  const [status, setStatus] = useState('published');
  const [loading, setLoading] = useState(isEditMode);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('write'); // 'write' or 'preview'

  // Estimate read time
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const estimatedReadTime = Math.max(1, Math.ceil(wordCount / 200));

  useEffect(() => {
    if (isEditMode) {
      const loadPost = async () => {
        try {
          const data = await api.getPostById(id);
          if (data.success && data.post) {
            const p = data.post;
            setTitle(p.title || '');
            setContent(p.content || '');
            setSummary(p.summary || '');
            setCoverImage(p.coverImage || IMAGE_PRESETS[0].url);
            setTags(p.tags || []);
            setStatus(p.status || 'published');
          }
        } catch (err) {
          addToast({
            title: 'Error',
            message: err.message || 'Failed to load post for editing',
            type: 'error',
          });
          navigate('/');
        } finally {
          setLoading(false);
        }
      };
      loadPost();
    }
  }, [id, isEditMode]);

  const handleAddTag = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const cleaned = tagInput.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
      if (cleaned && !tags.includes(cleaned)) {
        setTags([...tags, cleaned]);
        setTagInput('');
      }
    }
  };

  const removeTag = (indexToRemove) => {
    setTags(tags.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSubmit = async (submitStatus = status) => {
    if (!title.trim()) {
      addToast({ title: 'Validation', message: 'Please enter a post title', type: 'error' });
      return;
    }
    if (!content.trim()) {
      addToast({ title: 'Validation', message: 'Post content cannot be empty', type: 'error' });
      return;
    }

    try {
      setSaving(true);
      const postPayload = {
        title: title.trim(),
        content: content.trim(),
        summary: summary.trim() || undefined,
        coverImage,
        tags,
        status: submitStatus,
      };

      if (isEditMode) {
        const data = await api.updatePost(id, postPayload);
        if (data.success) {
          addToast({
            title: 'Success',
            message: 'Post updated successfully!',
            type: 'success',
          });
          navigate(`/posts/${id}`);
        }
      } else {
        const data = await api.createPost(postPayload);
        if (data.success && data.post) {
          addToast({
            title: 'Success',
            message: submitStatus === 'draft' ? 'Draft saved!' : 'Post published!',
            type: 'success',
          });
          navigate(`/posts/${data.post._id}`);
        }
      }
    } catch (err) {
      addToast({
        title: 'Error',
        message: err.message || 'Failed to save post',
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ maxWidth: '860px', margin: '80px auto', textAlign: 'center', color: 'var(--text-muted)' }}>
        Loading post data...
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '32px 20px' }}>
      {/* Header controls */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          marginBottom: '28px',
        }}
      >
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
            fontSize: '0.85rem',
          }}
        >
          <ArrowLeft size={16} /> Back
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              display: 'flex',
              background: 'var(--surface-color, #1e293b)',
              borderRadius: '10px',
              padding: '3px',
              border: '1px solid var(--border-color, #334155)',
            }}
          >
            <button
              type="button"
              onClick={() => setActiveTab('write')}
              style={{
                background: activeTab === 'write' ? 'var(--primary-color, #6366f1)' : 'transparent',
                color: activeTab === 'write' ? '#fff' : 'var(--text-muted)',
                border: 'none',
                padding: '6px 14px',
                borderRadius: '8px',
                fontSize: '0.85rem',
                fontWeight: '600',
                cursor: 'pointer',
              }}
            >
              Write
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('preview')}
              style={{
                background: activeTab === 'preview' ? 'var(--primary-color, #6366f1)' : 'transparent',
                color: activeTab === 'preview' ? '#fff' : 'var(--text-muted)',
                border: 'none',
                padding: '6px 14px',
                borderRadius: '8px',
                fontSize: '0.85rem',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <Eye size={14} /> Preview
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleSubmit('draft')}
            disabled={saving}
            style={{
              background: 'transparent',
              border: '1px solid var(--border-color, #334155)',
              color: 'var(--text-main)',
              padding: '8px 16px',
              borderRadius: '10px',
              fontSize: '0.85rem',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <Save size={15} /> Save Draft
          </button>

          <button
            type="button"
            onClick={() => handleSubmit('published')}
            disabled={saving}
            style={{
              background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
              border: 'none',
              color: '#ffffff',
              padding: '8px 20px',
              borderRadius: '10px',
              fontSize: '0.85rem',
              fontWeight: '600',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)',
            }}
          >
            {saving ? 'Publishing...' : isEditMode ? 'Update Article' : 'Publish Article'}
          </button>
        </div>
      </div>

      {activeTab === 'write' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Post Title */}
          <div>
            <input
              type="text"
              placeholder="Article Title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={{
                width: '100%',
                background: 'transparent',
                border: 'none',
                borderBottom: '2px solid var(--border-color, #334155)',
                color: 'var(--text-main)',
                fontSize: 'clamp(1.5rem, 3.5vw, 2.2rem)',
                fontWeight: '800',
                padding: '10px 0',
                outline: 'none',
                fontFamily: 'inherit',
              }}
            />
          </div>

          {/* Read time and stats badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            <span>Words: <strong>{wordCount}</strong></span>
            <span>•</span>
            <span>Est. Read Time: <strong>{estimatedReadTime} min</strong></span>
          </div>

          {/* Cover Image Selector */}
          <div
            style={{
              background: 'var(--surface-color, #1e293b)',
              border: '1px solid var(--border-color, #334155)',
              borderRadius: '16px',
              padding: '20px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <Image size={18} color="var(--primary-color, #6366f1)" />
              <label style={{ fontWeight: '600', fontSize: '0.9rem' }}>Cover Image</label>
            </div>

            <input
              type="text"
              placeholder="Paste custom image URL or pick a preset below..."
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              style={{
                width: '100%',
                background: 'var(--input-bg, #0f172a)',
                border: '1px solid var(--border-color, #334155)',
                borderRadius: '10px',
                padding: '10px 14px',
                color: 'var(--text-main)',
                fontSize: '0.85rem',
                outline: 'none',
                marginBottom: '12px',
              }}
            />

            {/* Presets */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '14px' }}>
              {IMAGE_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCoverImage(preset.url)}
                  style={{
                    background: coverImage === preset.url ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid ' + (coverImage === preset.url ? '#6366f1' : 'var(--border-color, #334155)'),
                    color: coverImage === preset.url ? '#818cf8' : 'var(--text-muted)',
                    padding: '4px 10px',
                    borderRadius: '8px',
                    fontSize: '0.75rem',
                    cursor: 'pointer',
                  }}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {/* Preview image */}
            {coverImage && (
              <div style={{ height: '180px', borderRadius: '10px', overflow: 'hidden' }}>
                <img
                  src={coverImage}
                  alt="Cover preview"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e) => (e.target.style.display = 'none')}
                />
              </div>
            )}
          </div>

          {/* Tags Manager */}
          <div
            style={{
              background: 'var(--surface-color, #1e293b)',
              border: '1px solid var(--border-color, #334155)',
              borderRadius: '16px',
              padding: '20px',
            }}
          >
            <label style={{ display: 'block', fontWeight: '600', fontSize: '0.9rem', marginBottom: '8px' }}>
              Tags (press Enter or Comma to add)
            </label>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
              {tags.map((tag, idx) => (
                <span
                  key={idx}
                  style={{
                    background: 'rgba(99, 102, 241, 0.15)',
                    color: '#818cf8',
                    border: '1px solid rgba(99, 102, 241, 0.3)',
                    padding: '4px 10px',
                    borderRadius: '9999px',
                    fontSize: '0.8rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  #{tag}
                  <X
                    size={13}
                    style={{ cursor: 'pointer' }}
                    onClick={() => removeTag(idx)}
                  />
                </span>
              ))}
            </div>

            <input
              type="text"
              placeholder="e.g. react, nodejs, webdev, architecture..."
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleAddTag}
              style={{
                width: '100%',
                background: 'var(--input-bg, #0f172a)',
                border: '1px solid var(--border-color, #334155)',
                borderRadius: '10px',
                padding: '10px 14px',
                color: 'var(--text-main)',
                fontSize: '0.85rem',
                outline: 'none',
              }}
            />
          </div>

          {/* Excerpt / Summary (Optional) */}
          <div
            style={{
              background: 'var(--surface-color, #1e293b)',
              border: '1px solid var(--border-color, #334155)',
              borderRadius: '16px',
              padding: '20px',
            }}
          >
            <label style={{ display: 'block', fontWeight: '600', fontSize: '0.9rem', marginBottom: '8px' }}>
              Summary / Excerpt (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="Brief 1-2 sentence description for search engines and post previews..."
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              style={{
                width: '100%',
                background: 'var(--input-bg, #0f172a)',
                border: '1px solid var(--border-color, #334155)',
                borderRadius: '10px',
                padding: '10px 14px',
                color: 'var(--text-main)',
                fontSize: '0.85rem',
                outline: 'none',
                resize: 'vertical',
                fontFamily: 'inherit',
              }}
            />
          </div>

          {/* Content Body Editor */}
          <div
            style={{
              background: 'var(--surface-color, #1e293b)',
              border: '1px solid var(--border-color, #334155)',
              borderRadius: '16px',
              padding: '20px',
            }}
          >
            <label style={{ display: 'block', fontWeight: '600', fontSize: '0.9rem', marginBottom: '12px' }}>
              Story Content (Markdown supported)
            </label>
            <textarea
              rows={16}
              placeholder="Tell your story... You can write Markdown, code snippets, lists, and headings!"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              style={{
                width: '100%',
                background: 'var(--input-bg, #0f172a)',
                border: '1px solid var(--border-color, #334155)',
                borderRadius: '10px',
                padding: '16px',
                color: 'var(--text-main)',
                fontSize: '1rem',
                lineHeight: 1.6,
                outline: 'none',
                resize: 'vertical',
                fontFamily: 'inherit',
              }}
            />
          </div>
        </div>
      ) : (
        /* Live Preview Tab */
        <div
          style={{
            background: 'var(--surface-color, #1e293b)',
            border: '1px solid var(--border-color, #334155)',
            borderRadius: '20px',
            padding: '36px',
          }}
        >
          {coverImage && (
            <div style={{ height: '320px', borderRadius: '16px', overflow: 'hidden', marginBottom: '28px' }}>
              <img src={coverImage} alt="Cover preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          )}

          <h1 style={{ fontSize: '2.4rem', fontWeight: '800', marginBottom: '16px' }}>
            {title || 'Untitled Post'}
          </h1>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px', color: 'var(--text-muted)' }}>
            <span>Author: {user?.name}</span>
            <span>•</span>
            <span>{estimatedReadTime} min read</span>
          </div>

          {tags.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '24px' }}>
              {tags.map((t, i) => (
                <span key={i} style={{ background: 'rgba(99, 102, 241, 0.15)', color: '#818cf8', padding: '3px 10px', borderRadius: '9999px', fontSize: '0.8rem' }}>
                  #{t}
                </span>
              ))}
            </div>
          )}

          <div style={{ fontSize: '1.05rem', lineHeight: 1.8, whiteSpace: 'pre-line' }}>
            {content || 'No content written yet.'}
          </div>
        </div>
      )}
    </div>
  );
};

export default CreateEditPost;
