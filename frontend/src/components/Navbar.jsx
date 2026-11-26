import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  PenSquare,
  Search,
  Compass,
  Rss,
  ShieldAlert,
  User,
  LogOut,
  Menu,
  X,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';
import { getAvatarUrl } from '../utils/formatters';

const Navbar = () => {
  const { user, isAuthenticated, isAuthor, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close profile dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMenuOpen(false);
    setProfileDropdownOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header
      className="navbar-header"
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        background: 'rgba(15, 23, 42, 0.85)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid var(--border-color, #334155)',
        transition: 'all 0.2s',
      }}
    >
      <div
        className="navbar-container"
        style={{
          maxWidth: '1280px',
          margin: '0 auto',
          padding: '0 20px',
          height: '70px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* Logo */}
        <Link
          to="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            textDecoration: 'none',
            color: 'inherit',
          }}
        >
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              boxShadow: '0 4px 12px rgba(99, 102, 241, 0.35)',
            }}
          >
            <Sparkles size={20} />
          </div>
          <span
            style={{
              fontSize: '1.35rem',
              fontWeight: '800',
              background: 'linear-gradient(to right, #ffffff, #cbd5e1)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: '-0.5px',
            }}
          >
            Blog<span style={{ color: '#818cf8', WebkitTextFillColor: '#818cf8' }}>Sphere</span>
          </span>
        </Link>

        {/* Center Navigation Links (Desktop) */}
        <nav
          className="desktop-nav"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '24px',
          }}
        >
          <Link
            to="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              textDecoration: 'none',
              fontSize: '0.9rem',
              fontWeight: location.pathname === '/' ? '600' : '500',
              color: location.pathname === '/' ? '#818cf8' : 'var(--text-muted, #94a3b8)',
              transition: 'color 0.15s',
            }}
          >
            <Rss size={16} /> Home
          </Link>

          <Link
            to="/explore"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              textDecoration: 'none',
              fontSize: '0.9rem',
              fontWeight: location.pathname === '/explore' ? '600' : '500',
              color: location.pathname === '/explore' ? '#818cf8' : 'var(--text-muted, #94a3b8)',
              transition: 'color 0.15s',
            }}
          >
            <Compass size={16} /> Explore & Search
          </Link>
        </nav>

        {/* Right Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {/* Quick Search Shortcut */}
          <Link
            to="/explore"
            title="Search posts and tags"
            style={{
              color: 'var(--text-muted, #94a3b8)',
              padding: '8px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              textDecoration: 'none',
            }}
          >
            <Search size={19} />
          </Link>

          {isAuthenticated ? (
            <>
              {/* Write Post Button (for Author / Admin) */}
              {isAuthor && (
                <Link
                  to="/create-post"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    textDecoration: 'none',
                    background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                    color: '#ffffff',
                    padding: '8px 16px',
                    borderRadius: '10px',
                    fontSize: '0.85rem',
                    fontWeight: '600',
                    boxShadow: '0 4px 10px rgba(99, 102, 241, 0.25)',
                    transition: 'all 0.15s',
                  }}
                  className="btn-write"
                >
                  <PenSquare size={16} />
                  <span>Write</span>
                </Link>
              )}

              {/* Real-time Notifications Bell */}
              <NotificationBell />

              {/* User Avatar & Dropdown */}
              <div ref={dropdownRef} style={{ position: 'relative' }}>
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  style={{
                    background: 'none',
                    border: '2px solid transparent',
                    cursor: 'pointer',
                    padding: 0,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    outline: 'none',
                    transition: 'border-color 0.2s',
                  }}
                >
                  <img
                    src={getAvatarUrl(user)}
                    alt={user?.name || 'User'}
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: '2px solid var(--border-color, #334155)',
                    }}
                  />
                </button>

                {profileDropdownOpen && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 12px)',
                      right: 0,
                      width: '230px',
                      background: 'var(--surface-color, #1e293b)',
                      border: '1px solid var(--border-color, #334155)',
                      borderRadius: '14px',
                      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
                      zIndex: 1000,
                      padding: '8px',
                      animation: 'fadeInScale 0.15s ease',
                    }}
                  >
                    <div
                      style={{
                        padding: '10px 12px',
                        borderBottom: '1px solid var(--border-color, #334155)',
                        marginBottom: '6px',
                      }}
                    >
                      <div
                        style={{
                          fontWeight: '700',
                          fontSize: '0.9rem',
                          color: 'var(--text-main)',
                        }}
                      >
                        {user?.name}
                      </div>
                      <div
                        style={{
                          fontSize: '0.75rem',
                          color: 'var(--text-muted, #94a3b8)',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {user?.email}
                      </div>
                      <div style={{ marginTop: '6px' }}>
                        <span
                          style={{
                            fontSize: '0.7rem',
                            fontWeight: '600',
                            padding: '2px 8px',
                            borderRadius: '9999px',
                            background:
                              user?.role === 'Admin'
                                ? 'rgba(168, 85, 247, 0.2)'
                                : user?.role === 'Author'
                                ? 'rgba(99, 102, 241, 0.2)'
                                : 'rgba(148, 163, 184, 0.2)',
                            color:
                              user?.role === 'Admin'
                                ? '#c084fc'
                                : user?.role === 'Author'
                                ? '#818cf8'
                                : '#94a3b8',
                          }}
                        >
                          Role: {user?.role}
                        </span>
                      </div>
                    </div>

                    <Link
                      to={`/author/${user?._id}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        color: 'var(--text-main)',
                        textDecoration: 'none',
                        fontSize: '0.85rem',
                        transition: 'background 0.15s',
                      }}
                      className="dropdown-item"
                    >
                      <User size={16} /> My Profile
                    </Link>

                    {isAdmin && (
                      <Link
                        to="/admin"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '8px 12px',
                          borderRadius: '8px',
                          color: '#c084fc',
                          textDecoration: 'none',
                          fontSize: '0.85rem',
                          transition: 'background 0.15s',
                        }}
                        className="dropdown-item"
                      >
                        <ShieldAlert size={16} /> Admin Dashboard
                      </Link>
                    )}

                    <button
                      onClick={handleLogout}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        color: '#ef4444',
                        background: 'none',
                        border: 'none',
                        fontSize: '0.85rem',
                        cursor: 'pointer',
                        textAlign: 'left',
                        transition: 'background 0.15s',
                      }}
                      className="dropdown-item"
                    >
                      <LogOut size={16} /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Link
                to="/login"
                style={{
                  color: 'var(--text-main)',
                  textDecoration: 'none',
                  fontSize: '0.85rem',
                  fontWeight: '600',
                  padding: '8px 14px',
                  borderRadius: '10px',
                }}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                style={{
                  background: 'var(--primary-color, #6366f1)',
                  color: '#ffffff',
                  textDecoration: 'none',
                  fontSize: '0.85rem',
                  fontWeight: '600',
                  padding: '8px 16px',
                  borderRadius: '10px',
                  boxShadow: '0 4px 10px rgba(99, 102, 241, 0.25)',
                }}
              >
                Get Started
              </Link>
            </div>
          )}

          {/* Mobile hamburger button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="mobile-menu-btn"
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-main)',
              cursor: 'pointer',
              display: 'none', // Handled via CSS media query
              padding: '6px',
            }}
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div
          className="mobile-nav-drawer"
          style={{
            padding: '16px 20px',
            borderTop: '1px solid var(--border-color, #334155)',
            background: 'var(--surface-color, #1e293b)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          <Link
            to="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              color: 'var(--text-main)',
              textDecoration: 'none',
              padding: '8px 0',
            }}
          >
            <Rss size={18} /> Home Feed
          </Link>
          <Link
            to="/explore"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              color: 'var(--text-main)',
              textDecoration: 'none',
              padding: '8px 0',
            }}
          >
            <Compass size={18} /> Explore & Search
          </Link>
          {isAuthor && (
            <Link
              to="/create-post"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                color: '#818cf8',
                textDecoration: 'none',
                padding: '8px 0',
              }}
            >
              <PenSquare size={18} /> Write Post
            </Link>
          )}
          {isAdmin && (
            <Link
              to="/admin"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                color: '#c084fc',
                textDecoration: 'none',
                padding: '8px 0',
              }}
            >
              <ShieldAlert size={18} /> Admin Dashboard
            </Link>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
