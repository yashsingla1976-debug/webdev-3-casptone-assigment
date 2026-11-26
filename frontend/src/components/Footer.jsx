import React from 'react';
import { Sparkles, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer
      style={{
        borderTop: '1px solid var(--border-color, #334155)',
        background: 'rgba(15, 23, 42, 0.95)',
        padding: '48px 20px 24px',
        marginTop: '80px',
      }}
    >
      <div
        style={{
          maxWidth: '1280px',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '36px',
          marginBottom: '40px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <div
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
              }}
            >
              <Sparkles size={16} />
            </div>
            <span style={{ fontWeight: '800', fontSize: '1.2rem', color: '#fff' }}>
              Blog<span style={{ color: '#818cf8' }}>Sphere</span>
            </span>
          </div>
          <p style={{ color: 'var(--text-muted, #94a3b8)', fontSize: '0.85rem', lineHeight: 1.6 }}>
            A modern social blogging platform where authors publish insights, readers discover stories, and ideas connect through discussions and real-time interactions.
          </p>
        </div>

        <div>
          <h4 style={{ color: '#fff', fontSize: '0.9rem', marginBottom: '16px', fontWeight: '700' }}>
            Explore
          </h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <li>
              <Link to="/" style={{ color: 'var(--text-muted, #94a3b8)', textDecoration: 'none', fontSize: '0.85rem' }}>
                Latest Posts
              </Link>
            </li>
            <li>
              <Link to="/explore" style={{ color: 'var(--text-muted, #94a3b8)', textDecoration: 'none', fontSize: '0.85rem' }}>
                Search & Tags
              </Link>
            </li>
            <li>
              <Link to="/explore?sort=popular" style={{ color: 'var(--text-muted, #94a3b8)', textDecoration: 'none', fontSize: '0.85rem' }}>
                Trending Stories
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 style={{ color: '#fff', fontSize: '0.9rem', marginBottom: '16px', fontWeight: '700' }}>
            User Roles
          </h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <li style={{ color: 'var(--text-muted, #94a3b8)', fontSize: '0.85rem' }}>
              <strong style={{ color: 'var(--text-main)' }}>Reader:</strong> Read, like, comment & follow
            </li>
            <li style={{ color: 'var(--text-muted, #94a3b8)', fontSize: '0.85rem' }}>
              <strong style={{ color: 'var(--text-main)' }}>Author:</strong> Write, draft & publish articles
            </li>
            <li style={{ color: 'var(--text-muted, #94a3b8)', fontSize: '0.85rem' }}>
              <strong style={{ color: 'var(--text-main)' }}>Admin:</strong> Platform metrics & moderation
            </li>
          </ul>
        </div>

        <div>
          <h4 style={{ color: '#fff', fontSize: '0.9rem', marginBottom: '16px', fontWeight: '700' }}>
            Technologies
          </h4>
          <p style={{ color: 'var(--text-muted, #94a3b8)', fontSize: '0.85rem', lineHeight: 1.6, margin: 0 }}>
            Express, MongoDB (Mongoose), Socket.IO, React, React Router, Context API & Fetch API.
          </p>
        </div>
      </div>

      <div
        style={{
          maxWidth: '1280px',
          margin: '0 auto',
          paddingTop: '20px',
          borderTop: '1px solid var(--border-color, #334155)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '0.8rem',
          color: 'var(--text-muted, #94a3b8)',
          gap: '12px',
        }}
      >
        <div>
          © {new Date().getFullYear()} BlogSphere. Capstone Project.
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          Crafted with <Heart size={14} color="#f43f5e" fill="#f43f5e" /> for Web Development Capstone
        </div>
      </div>
    </footer>
  );
};

export default Footer;
