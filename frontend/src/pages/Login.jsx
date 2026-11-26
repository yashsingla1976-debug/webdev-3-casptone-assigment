import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Sparkles, Mail, Lock, LogIn, Shield, PenTool, BookOpen } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const DEMO_ACCOUNTS = [
  {
    role: 'Admin',
    name: 'Admin Moderator',
    email: 'admin@blogsphere.com',
    password: 'password123',
    icon: Shield,
    color: '#a855f7',
    badge: 'Platform Admin',
  },
  {
    role: 'Author',
    name: 'Sarah Connor',
    email: 'sarah@blogsphere.com',
    password: 'password123',
    icon: PenTool,
    color: '#6366f1',
    badge: 'Senior Author',
  },
  {
    role: 'Author',
    name: 'Alex Rivera',
    email: 'alex@blogsphere.com',
    password: 'password123',
    icon: PenTool,
    color: '#3b82f6',
    badge: 'Tech Creator',
  },
  {
    role: 'Reader',
    name: 'Elena Vance',
    email: 'reader@blogsphere.com',
    password: 'password123',
    icon: BookOpen,
    color: '#10b981',
    badge: 'Active Reader',
  },
];

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!email || !password) {
      addToast({ title: 'Validation', message: 'Please provide both email and password', type: 'error' });
      return;
    }

    try {
      setLoading(true);
      const loggedInUser = await login(email, password);
      addToast({
        title: 'Welcome Back!',
        message: `Signed in as ${loggedInUser.name} (${loggedInUser.role})`,
        type: 'success',
      });
      navigate(from, { replace: true });
    } catch (err) {
      addToast({
        title: 'Sign In Failed',
        message: err.message || 'Invalid email or password',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (demo) => {
    setEmail(demo.email);
    setPassword(demo.password);
    login(demo.email, demo.password)
      .then((user) => {
        addToast({
          title: 'Welcome Back!',
          message: `1-Click login as ${user.name} (${user.role})`,
          type: 'success',
        });
        navigate(from, { replace: true });
      })
      .catch((err) => {
        addToast({
          title: 'Sign In Failed',
          message: err.message || 'Database may need seeding. Run "npm run seed" in backend.',
          type: 'error',
        });
      });
  };

  return (
    <div style={{ maxWidth: '460px', margin: '40px auto', padding: '0 20px' }}>
      <div
        style={{
          background: 'var(--surface-color, #1e293b)',
          border: '1px solid var(--border-color, #334155)',
          borderRadius: '24px',
          padding: '36px 32px',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.4)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              margin: '0 auto 16px',
              boxShadow: '0 8px 16px rgba(99, 102, 241, 0.35)',
            }}
          >
            <Sparkles size={24} />
          </div>
          <h2 style={{ margin: '0 0 6px 0', fontSize: '1.6rem', fontWeight: '800' }}>
            Welcome to BlogSphere
          </h2>
          <p style={{ margin: 0, color: 'var(--text-muted, #94a3b8)', fontSize: '0.9rem' }}>
            Sign in to write, follow creators, and join discussions
          </p>
        </div>

        {/* 1-Click Demo Accounts Quick Selector */}
        <div
          style={{
            background: 'rgba(15, 23, 42, 0.6)',
            border: '1px solid var(--border-color, #334155)',
            borderRadius: '16px',
            padding: '14px',
            marginBottom: '24px',
          }}
        >
          <div style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#818cf8', marginBottom: '10px', textAlign: 'center' }}>
            ⚡ 1-Click Demo Logins
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            {DEMO_ACCOUNTS.map((demo, idx) => {
              const Icon = demo.icon;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleQuickLogin(demo)}
                  style={{
                    background: 'rgba(255, 255, 255, 0.04)',
                    border: '1px solid var(--border-color, #334155)',
                    borderRadius: '10px',
                    padding: '8px 10px',
                    color: 'var(--text-main)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '0.75rem',
                    textAlign: 'left',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.borderColor = demo.color)}
                  onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--border-color, #334155)')}
                >
                  <Icon size={14} color={demo.color} />
                  <div>
                    <strong style={{ display: 'block', fontSize: '0.8rem' }}>{demo.role}</strong>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>{demo.name.split(' ')[0]}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Traditional Email / Password Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '6px' }}>
              Email Address
            </label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Mail size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '12px' }} />
              <input
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{
                  width: '100%',
                  background: 'var(--input-bg, #0f172a)',
                  border: '1px solid var(--border-color, #334155)',
                  borderRadius: '10px',
                  padding: '10px 12px 10px 38px',
                  color: 'var(--text-main)',
                  fontSize: '0.9rem',
                  outline: 'none',
                }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '6px' }}>
              Password
            </label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Lock size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '12px' }} />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{
                  width: '100%',
                  background: 'var(--input-bg, #0f172a)',
                  border: '1px solid var(--border-color, #334155)',
                  borderRadius: '10px',
                  padding: '10px 12px 10px 38px',
                  color: 'var(--text-main)',
                  fontSize: '0.9rem',
                  outline: 'none',
                }}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
              border: 'none',
              borderRadius: '12px',
              color: '#ffffff',
              padding: '12px',
              fontSize: '0.95rem',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: '0 4px 14px rgba(99, 102, 241, 0.35)',
              marginTop: '6px',
            }}
          >
            <LogIn size={18} />
            <span>{loading ? 'Signing in...' : 'Sign In'}</span>
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: '#818cf8', fontWeight: '600', textDecoration: 'none' }}>
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
