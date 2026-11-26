import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Check, Heart, MessageCircle, UserPlus } from 'lucide-react';
import { useSocket } from '../context/SocketContext';
import { formatTimeAgo, getAvatarUrl } from '../utils/formatters';

const NotificationBell = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { notifications, unreadCount, markAsRead, markAllAsRead, fetchNotifications } = useSocket();
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleToggle = () => {
    if (!isOpen) {
      fetchNotifications();
    }
    setIsOpen(!isOpen);
  };

  const handleNotificationClick = (notification) => {
    if (!notification.read) {
      markAsRead(notification._id);
    }

    setIsOpen(false);

    if (notification.post) {
      const postId = typeof notification.post === 'object' ? notification.post._id : notification.post;
      navigate(`/posts/${postId}`);
    } else if (notification.type === 'follow' && notification.sender) {
      const senderId = typeof notification.sender === 'object' ? notification.sender._id : notification.sender;
      navigate(`/author/${senderId}`);
    }
  };

  return (
    <div className="notification-bell-container" ref={dropdownRef} style={{ position: 'relative' }}>
      <button
        onClick={handleToggle}
        className="icon-btn"
        aria-label="Notifications"
        style={{
          position: 'relative',
          background: isOpen ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
          border: 'none',
          color: isOpen ? '#6366f1' : 'var(--text-main)',
          padding: '8px',
          borderRadius: '50%',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.2s',
        }}
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span
            className="notification-badge"
            style={{
              position: 'absolute',
              top: '2px',
              right: '2px',
              background: '#ef4444',
              color: '#ffffff',
              fontSize: '0.7rem',
              fontWeight: '700',
              borderRadius: '9999px',
              minWidth: '18px',
              height: '18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0 4px',
              animation: 'pulseBadge 2s infinite',
            }}
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          className="notification-dropdown"
          style={{
            position: 'absolute',
            top: 'calc(100% + 12px)',
            right: '0',
            width: '360px',
            maxWidth: '90vw',
            background: 'var(--surface-color, #1e293b)',
            borderRadius: '16px',
            boxShadow: '0 20px 35px -10px rgba(0, 0, 0, 0.5), 0 0 0 1px var(--border-color, #334155)',
            zIndex: 1000,
            overflow: 'hidden',
            animation: 'fadeInScale 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <div
            style={{
              padding: '14px 16px',
              borderBottom: '1px solid var(--border-color, #334155)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontWeight: '700', fontSize: '0.95rem', color: 'var(--text-main)' }}>
                Notifications
              </span>
              {unreadCount > 0 && (
                <span
                  style={{
                    background: 'rgba(99, 102, 241, 0.2)',
                    color: '#818cf8',
                    fontSize: '0.75rem',
                    fontWeight: '600',
                    padding: '2px 8px',
                    borderRadius: '12px',
                  }}
                >
                  {unreadCount} new
                </span>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--primary-color, #6366f1)',
                  fontSize: '0.8rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <Check size={14} /> Mark all read
              </button>
            )}
          </div>

          <div style={{ maxHeight: '380px', overflowY: 'auto' }}>
            {notifications.length === 0 ? (
              <div
                style={{
                  padding: '36px 20px',
                  textAlign: 'center',
                  color: 'var(--text-muted, #94a3b8)',
                  fontSize: '0.9rem',
                }}
              >
                <Bell size={32} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
                <p style={{ margin: 0 }}>No notifications yet</p>
                <span style={{ fontSize: '0.8rem', opacity: 0.7 }}>
                  When someone likes or comments on your posts, you'll see it here live!
                </span>
              </div>
            ) : (
              notifications.map((item) => (
                <div
                  key={item._id}
                  onClick={() => handleNotificationClick(item)}
                  style={{
                    padding: '12px 16px',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '12px',
                    borderBottom: '1px solid var(--border-color, #334155)',
                    background: item.read ? 'transparent' : 'rgba(99, 102, 241, 0.08)',
                    cursor: 'pointer',
                    transition: 'background 0.2s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--hover-bg, rgba(255, 255, 255, 0.04))')}
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = item.read
                      ? 'transparent'
                      : 'rgba(99, 102, 241, 0.08)')
                  }
                >
                  <div style={{ position: 'relative', flexShrink: 0 }}>
                    <img
                      src={getAvatarUrl(item.sender)}
                      alt={item.sender?.name || 'User'}
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '50%',
                        objectFit: 'cover',
                      }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        bottom: '-2px',
                        right: '-2px',
                        width: '18px',
                        height: '18px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background:
                          item.type === 'like'
                            ? '#f43f5e'
                            : item.type === 'comment'
                            ? '#3b82f6'
                            : '#10b981',
                        color: '#fff',
                      }}
                    >
                      {item.type === 'like' && <Heart size={10} fill="#fff" />}
                      {item.type === 'comment' && <MessageCircle size={10} fill="#fff" />}
                      {item.type === 'follow' && <UserPlus size={10} />}
                    </div>
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: '0.85rem',
                        color: 'var(--text-main)',
                        lineHeight: 1.4,
                        marginBottom: '4px',
                      }}
                    >
                      {item.message}
                    </div>
                    <div
                      style={{
                        fontSize: '0.75rem',
                        color: 'var(--text-muted, #94a3b8)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <span>{formatTimeAgo(item.createdAt)}</span>
                      {!item.read && (
                        <span
                          style={{
                            width: '6px',
                            height: '6px',
                            borderRadius: '50%',
                            background: '#6366f1',
                            display: 'inline-block',
                          }}
                        />
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
