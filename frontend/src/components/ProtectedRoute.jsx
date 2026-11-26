import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, requiredRole }) => {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>
        Loading session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRole === 'Author' && user?.role !== 'Author' && user?.role !== 'Admin') {
    return (
      <div style={{ maxWidth: '600px', margin: '80px auto', padding: '30px', textAlign: 'center', background: 'var(--surface-color)', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
        <h2>Author Access Required</h2>
        <p style={{ color: 'var(--text-muted)' }}>
          Your current account role is <strong>{user?.role}</strong>. You need an Author account to create posts. You can change your role in your profile settings!
        </p>
      </div>
    );
  }

  if (requiredRole === 'Admin' && user?.role !== 'Admin') {
    return (
      <div style={{ maxWidth: '600px', margin: '80px auto', padding: '30px', textAlign: 'center', background: 'var(--surface-color)', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
        <h2>Admin Access Required</h2>
        <p style={{ color: 'var(--text-muted)' }}>
          This page is restricted to platform administrators.
        </p>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
