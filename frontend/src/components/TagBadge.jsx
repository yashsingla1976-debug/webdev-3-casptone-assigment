import React from 'react';
import { useNavigate } from 'react-router-dom';

const TagBadge = ({ tag, clickable = true, active = false, onClick }) => {
  const navigate = useNavigate();

  const handleClick = (e) => {
    e.stopPropagation();
    if (onClick) {
      onClick(tag);
    } else if (clickable) {
      navigate(`/explore?tag=${encodeURIComponent(tag)}`);
    }
  };

  return (
    <span
      onClick={clickable ? handleClick : undefined}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        fontSize: '0.75rem',
        fontWeight: '500',
        padding: '3px 10px',
        borderRadius: '9999px',
        background: active
          ? 'var(--primary-color, #6366f1)'
          : 'var(--tag-bg, rgba(99, 102, 241, 0.1))',
        color: active ? '#ffffff' : 'var(--tag-color, #818cf8)',
        cursor: clickable ? 'pointer' : 'default',
        transition: 'all 0.15s ease',
        userSelect: 'none',
        border: '1px solid ' + (active ? 'var(--primary-color, #6366f1)' : 'rgba(99, 102, 241, 0.2)'),
      }}
      className={`tag-badge ${clickable ? 'clickable' : ''}`}
    >
      #{tag}
    </span>
  );
};

export default TagBadge;
