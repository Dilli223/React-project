import React, { useState, useEffect, useRef } from 'react';
import { Bell, Sun, Moon, Menu, Check } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import './Navbar.jsx'; // self ref for imports or structure
import './Navbar.css';

const Navbar = ({ toggleSidebar, title = 'Student Dashboard Pro' }) => {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  
  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  const fetchNotifications = async () => {
    try {
      const res = await axios.get('/api/notifications');
      setNotifications(res.data);
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    // Poll notifications every 30 seconds for live-like experience
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const markAllAsRead = async () => {
    try {
      await axios.put('/api/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  };

  const markAsRead = async (id) => {
    try {
      await axios.put(`/api/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'Assignment': return 'category-assignment';
      case 'Attendance': return 'category-attendance';
      case 'Exam': return 'category-exam';
      default: return 'category-general';
    }
  };

  return (
    <header className="navbar-container glass-panel">
      <div className="navbar-left">
        <button className="mobile-toggle-btn" onClick={toggleSidebar}>
          <Menu size={22} />
        </button>
        <h1 className="navbar-title">{title}</h1>
      </div>

      <div className="navbar-right">
        {/* Theme Toggle */}
        <button className="navbar-action-btn" onClick={toggleTheme} title="Toggle Theme">
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>

        {/* Notifications Panel */}
        <div className="notifications-dropdown-wrapper" ref={dropdownRef}>
          <button 
            className="navbar-action-btn notification-bell-btn" 
            onClick={() => setShowDropdown(!showDropdown)}
            title="Notifications"
          >
            <Bell size={20} />
            {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
          </button>

          {showDropdown && (
            <div className="notifications-dropdown glass-panel anim-slide">
              <div className="dropdown-header">
                <h3>Notifications</h3>
                {unreadCount > 0 && (
                  <button className="mark-all-read-btn" onClick={markAllAsRead}>
                    <Check size={14} />
                    <span>Mark all read</span>
                  </button>
                )}
              </div>

              <div className="dropdown-list">
                {notifications.length === 0 ? (
                  <div className="empty-notifications">
                    <Bell size={28} className="empty-icon" />
                    <p>All caught up!</p>
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div 
                      key={n.id} 
                      className={`notification-item ${n.is_read ? 'read' : 'unread'}`}
                      onClick={() => !n.is_read && markAsRead(n.id)}
                    >
                      <div className="notification-item-header">
                        <span className={`notification-category-dot ${getCategoryColor(n.category)}`} />
                        <span className="notification-category-label">{n.category}</span>
                        <span className="notification-time">
                          {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <h4 className="notification-item-title">{n.title}</h4>
                      <p className="notification-item-msg">{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Summary Widget */}
        <div className="navbar-user-profile">
          <span className="welcome-name">Hi, {user?.profile?.first_name || 'Student'}</span>
          <div className="navbar-avatar">
            {user?.profile?.profile_pic_url ? (
              <img src={user.profile.profile_pic_url} alt="Profile" className="user-avatar" />
            ) : (
              <div className="navbar-avatar-text">
                {user?.profile?.first_name?.[0]}{user?.profile?.last_name?.[0]}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
