import { useEffect, useState } from 'react';
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ICONS = {
  dashboard: (
    <>
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </>
  ),
  profile: (
  <>
    <circle cx="12" cy="8" r="4" />
    <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
  </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 11h18" />
    </>
  ),
  plus: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v8M8 12h8" />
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
  { to: '/admin', label: 'Overview', icon: 'dashboard', section: 'overview' },
  {
    to: '/admin#manage-events',
    label: 'Manage Events',
    icon: 'calendar',
    section: 'manage-events',
  },
  {
    to: '/admin#create-event',
    label: 'Create Event',
    icon: 'plus',
    section: 'create-event',
  },
  {
    to: '/admin/profile',
    label: 'My Profile',
    icon: 'profile',
    section: 'profile',
  },
];

function getInitialTheme() {
  try {
    return localStorage.getItem('theme') === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [theme, setTheme] = useState(getInitialTheme);
  const [collapsed, setCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const firstName = user?.name?.trim().split(/\s+/)[0] || 'Admin';
  const initial = firstName.charAt(0).toUpperCase();

  const currentSection =
  location.pathname === '/admin/profile'
    ? 'profile'
    : location.hash.replace('#', '') || 'overview';

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);

    try {
      localStorage.setItem('theme', theme);
    } catch {
      // Theme remains active for the current session.
    }
  }, [theme]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className={`dash admin-layout${collapsed ? ' sidebar-collapsed' : ''}`}>
      <header className="dash-topbar">
        <Link to="/admin" className="dash-brand">
          <span className="dash-logo">E</span>
          <span className="dash-brand-text">
            <strong>
              <span className="brand-event">Event</span>{' '}
              <span className="brand-name">Admin Console</span>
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
                <small>Administrator</small>
              </span>
            </button>

            {profileOpen && (
              <div className="dash-profile-menu">
                <div className="dash-profile-info">
                  <strong>{user?.name}</strong>
                  <small>{user?.email}</small>
                </div>

                <Link
                to="/admin/profile"
                className="dash-profile-logout"
                onClick={() => setProfileOpen(false)}
                >
                    <Icon name="profile" size={17} />
                    My Profile
                    </Link>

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
            {!collapsed && <h2>ADMIN MENU</h2>}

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

          <nav className="dash-nav" aria-label="Admin navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.label}
                to={item.to}
                end
                title={item.label}
                className={
                  currentSection === item.section
                    ? 'dash-nav-link active'
                    : 'dash-nav-link'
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

export default AdminLayout;
