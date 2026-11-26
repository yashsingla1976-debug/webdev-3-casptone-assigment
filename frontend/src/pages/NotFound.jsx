import React from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

const NotFound = () => {
  return (
    <div style={{ maxWidth: '500px', margin: '100px auto', textAlign: 'center', padding: '0 20px' }}>
      <h1 style={{ fontSize: '5rem', fontWeight: '900', color: '#6366f1', margin: 0 }}>404</h1>
      <h2 style={{ fontSize: '1.6rem', marginBottom: '12px' }}>Page Not Found</h2>
      <p style={{ color: 'var(--text-muted, #94a3b8)', marginBottom: '28px' }}>
        The article or author profile you are looking for doesn't exist or has been removed.
      </p>
      <Link
        to="/"
        style={{
          background: 'var(--primary-color, #6366f1)',
          color: '#ffffff',
          textDecoration: 'none',
          padding: '10px 20px',
          borderRadius: '10px',
          fontWeight: '600',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
        }}
      >
        <Home size={18} /> Back to Home
      </Link>
    </div>
  );
};

export default NotFound;
