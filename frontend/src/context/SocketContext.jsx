import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { getSocket } from '../services/socket';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import api from '../services/api';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const { addToast } = useToast();
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationsLoading, setNotificationsLoading] = useState(false);

  // Fetch notifications and unread count
  const fetchNotifications = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      setNotificationsLoading(true);
      const data = await api.getNotifications('?limit=15');
      if (data.success) {
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);
      }
    } catch (err) {
      console.warn('[Notifications] Failed to fetch:', err.message);
    } finally {
      setNotificationsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated || !user?._id) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    const s = getSocket();
    setSocket(s);

    // Join user's personal room for targeted notifications
    s.emit('join_user_room', user._id);

    // Fetch initial notifications
    fetchNotifications();

    // Listen for live notifications from server
    const handleNewNotification = (notification) => {
      setNotifications((prev) => [notification, ...prev]);
      setUnreadCount((prev) => prev + 1);

      // Determine toast icon/type based on action
      const icon = notification.type === 'like' ? '💖' : notification.type === 'comment' ? '💬' : '👤';
      addToast({
        title: `${icon} Live Notification`,
        message: notification.message || 'You have a new interaction!',
        type: 'info',
        duration: 5000,
      });
    };

    s.on('new_notification', handleNewNotification);

    return () => {
      s.off('new_notification', handleNewNotification);
    };
  }, [isAuthenticated, user?._id, addToast, fetchNotifications]);

  const markAsRead = async (id) => {
    try {
      const data = await api.markAsRead(id);
      if (data.success) {
        setNotifications((prev) =>
          prev.map((n) => (n._id === id ? { ...n, read: true } : n))
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    } catch (err) {
      console.error('Failed to mark notification as read', err);
    }
  };

  const markAllAsRead = async () => {
    try {
      const data = await api.markAllAsRead();
      if (data.success) {
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
        setUnreadCount(0);
      }
    } catch (err) {
      console.error('Failed to mark all as read', err);
    }
  };

  const joinPostRoom = (postId) => {
    if (socket && postId) {
      socket.emit('join_post_room', postId);
    }
  };

  const leavePostRoom = (postId) => {
    if (socket && postId) {
      socket.emit('leave_post_room', postId);
    }
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        notifications,
        unreadCount,
        notificationsLoading,
        fetchNotifications,
        markAsRead,
        markAllAsRead,
        joinPostRoom,
        leavePostRoom,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
