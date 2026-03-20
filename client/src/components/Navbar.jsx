import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { HiOutlineBell, HiOutlineSearch, HiOutlineMenu, HiOutlineLogout } from 'react-icons/hi';
import { useAuth } from '../context/AuthContext';

const Navbar = ({ title, subtitle, onMenuClick, alerts = [] }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [search, setSearch] = useState('');
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = () => {
    logout();
    navigate('/');
  };
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="mobile-menu-btn" onClick={onMenuClick}>
          <HiOutlineMenu />
        </button>
        <div className="topbar-title">
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
      </div>

      <div className="topbar-right">
        <div className="topbar-search">
          <HiOutlineSearch />
          <input
            type="text"
            placeholder="Search transactions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ position: 'relative' }} ref={dropdownRef}>
          <button
            className="btn-icon notification-btn"
            onClick={() => setShowNotifications(!showNotifications)}
          >
            <HiOutlineBell size={20} />
            {alerts.length > 0 && <span className="dot" />}
          </button>

          {showNotifications && (
            <div className="notifications-dropdown">
              <div className="notifications-header">
                <h3>Notifications</h3>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {alerts.length} alerts
                </span>
              </div>
              {alerts.length === 0 ? (
                <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                  No notifications
                </div>
              ) : (
                alerts.map((alert, i) => (
                  <div key={i} className="notification-item">
                    <span className="icon">
                      {alert.type === 'danger' ? '🔴' : alert.type === 'warning' ? '🟡' : '🟢'}
                    </span>
                    <div className="content">
                      <h4>{alert.category?.replace(/_/g, ' ') || 'Alert'}</h4>
                      <p>{alert.message}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <button
          className="btn btn-sm signout-btn"
          onClick={handleSignOut}
          title="Sign Out"
        >
          <HiOutlineLogout size={18} />
          <span className="signout-text">Sign Out</span>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
