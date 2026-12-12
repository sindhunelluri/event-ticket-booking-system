import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api/api';

const ICONS = {
  dashboard: (
    <>
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </>
  ),
  heart: (
  <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8z" />
),
  compass: (
    <>
      <circle cx="12" cy="12" r="10" />
      <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
    </>
  ),
  ticket: (
    <>
      <path d="M3 9a2 2 0 0 0 0 6v3a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-3a2 2 0 0 1 0-6V6a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1z" />
      <line x1="14" y1="5" x2="14" y2="19" strokeDasharray="2 3" />
    </>
  ),
  logout: (
    <>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </>
  ),
  moon: (
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  ),
  bell: (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </>
  ),
  chevsL: (
    <>
      <polyline points="11 17 6 12 11 7" />
      <polyline points="18 17 13 12 18 7" />
    </>
  ),
};

function Icon({ name, size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: 'dashboard', end: true },
  { to: '/events', label: 'Explore Events', icon: 'compass' },
  { to: '/saved-events', label: 'Saved Events', icon: 'heart' },
  { to: '/bookings', label: 'My Bookings', icon: 'ticket' },
  { to: '/profile', label: 'My Profile', icon: 'dashboard' },
];

function getInitialTheme() {
  try {
    return localStorage.getItem('theme') === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [theme, setTheme] = useState(getInitialTheme);
  const [collapsed, setCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationLoading, setNotificationLoading] = useState(false);
  const [notificationError, setNotificationError] = useState('');

  const notificationRef = useRef(null);

  const firstName = user?.name?.trim().split(/\s+/)[0] || 'there';
  const initial = firstName.charAt(0).toUpperCase();

  // Apply and save the selected theme.
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);

    try {
      localStorage.setItem('theme', theme);
    } catch {
      // Theme remains active for the current session.
    }
  }, [theme]);

  // Load notifications from the backend.
  const loadNotifications = async () => {
    try {
      setNotificationLoading(true);
      setNotificationError('');

      const data = await apiRequest('/api/notifications');

      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (error) {
      setNotificationError(error.message);
    } finally {
      setNotificationLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  // Close notifications when clicking outside or pressing Escape.
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setNotificationsOpen(false);
      }
    };

    const handleEscapeKey = (event) => {
      if (event.key === 'Escape') {
        setNotificationsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscapeKey);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscapeKey);
    };
  }, []);

  // Mark an individual notification as read.
  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      try {
        await apiRequest(
          `/api/notifications/${notification._id}/read`,
          { method: 'PATCH' }
        );

        setNotifications((current) =>
          current.map((item) =>
            item._id === notification._id
              ? { ...item, isRead: true }
              : item
          )
        );

        setUnreadCount((count) => Math.max(0, count - 1));
      } catch (error) {
        setNotificationError(error.message);
      }
    }
  };

  // Mark all notifications as read.
  const handleMarkAllRead = async () => {
    try {
      await apiRequest('/api/notifications/read-all', {
        method: 'PATCH',
      });

      setNotifications((current) =>
        current.map((item) => ({ ...item, isRead: true }))
      );

      setUnreadCount(0);
    } catch (error) {
      setNotificationError(error.message);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className={`dash${collapsed ? ' sidebar-collapsed' : ''}`}>
      <header className="dash-topbar">
        <Link to="/dashboard" className="dash-brand">
          <span className="dash-logo">E</span>
          <span className="dash-brand-text">
            <strong>
              <span className="brand-event">Event</span>{' '}
              <span className="brand-name">Ticket Booking System</span>
            </strong>
          </span>
        </Link>

        <div className="dash-actions">
          <button
            type="button"
            className="dash-icon-btn"
            onClick={() =>
              setTheme((current) =>
                current === 'dark' ? 'light' : 'dark'
              )
            }
            aria-label="Toggle theme"
            title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
          >
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          </button>

          {/* Notification dropdown */}
          <div
            className="dash-notification-wrapper"
            ref={notificationRef}
          >
            <button
              type="button"
              className="dash-icon-btn dash-notification-btn"
              aria-label={`Notifications, ${unreadCount} unread`}
              aria-expanded={notificationsOpen}
              title="Notifications"
              onClick={() =>
                setNotificationsOpen((open) => !open)
              }
            >
              <Icon name="bell" />

              {unreadCount > 0 && (
                <span className="dash-notification-count">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>

            {notificationsOpen && (
              <div className="dash-notification-dropdown">
                <div className="dash-notification-header">
                  <div>
                    <strong>Notifications</strong>
                    <small>{unreadCount} unread</small>
                  </div>

                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllRead}
                    >
                      Mark all as read
                    </button>
                  )}
                </div>

                <div className="dash-notification-list">
                  {notificationLoading ? (
                    <p>Loading notifications...</p>
                  ) : notificationError ? (
                    <p>{notificationError}</p>
                  ) : notifications.length === 0 ? (
                    <p>No notifications yet.</p>
                  ) : (
                    notifications.map((notification) => (
                      <button
                        type="button"
                        key={notification._id}
                        className={`dash-notification-item${
                          notification.isRead ? '' : ' unread'
                        }`}
                        onClick={() =>
                          handleNotificationClick(notification)
                        }
                      >
                        <span className="dash-notification-item-content">
                          <strong>{notification.title}</strong>
                          <span>{notification.message}</span>
                          <small>
                            {new Date(
                              notification.createdAt
                            ).toLocaleString()}
                          </small>
                        </span>

                        {!notification.isRead && (
                          <span className="dash-notification-dot" />
                        )}
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Profile dropdown */}
          <div className="dash-profile-wrapper">
            <button
              type="button"
              className="dash-user"
              onClick={() => setProfileOpen((open) => !open)}
              aria-expanded={profileOpen}
            >
              <span className="dash-avatar">{initial}</span>
              <span className="dash-user-text">
                <strong>{firstName}</strong>
                <small>Customer</small>
              </span>
            </button>

            {profileOpen && (
              <div className="dash-profile-menu">
                <div className="dash-profile-info">
                  <strong>{user?.name}</strong>
                  <small>{user?.email}</small>
                </div>
                <button
                type="button"
                onClick={() => {
                    setProfileOpen(false);
                    navigate('/profile');
                }}
                className="dash-profile-logout"
                >
                    My Profile
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="dash-profile-logout"
                >
                  <Icon name="logout" size={17} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="dash-body">
        <aside className={`dash-sidebar${collapsed ? ' collapsed' : ''}`}>
          <div className="dash-side-head">
            {!collapsed && <h2>MENU</h2>}

            <button
              type="button"
              className="dash-collapse"
              onClick={() => setCollapsed((current) => !current)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!collapsed}
            >
              <Icon name="chevsL" size={18} />
            </button>
          </div>

          <nav className="dash-nav" aria-label="Dashboard navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                title={item.label}
                className={({ isActive }) =>
                  `dash-nav-link${isActive ? ' active' : ''}`
                }
              >
                <span className="dash-nav-icon">
                  <Icon name={item.icon} size={20} />
                </span>
                <span className="dash-nav-text">{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <button
            type="button"
            className="dash-nav-link logout"
            onClick={handleLogout}
            title="Logout"
          >
            <span className="dash-nav-icon">
              <Icon name="logout" size={20} />
            </span>
            <span className="dash-nav-text">Logout</span>
          </button>
        </aside>

        <div className="dash-main">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default DashboardLayout;
