import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  HiOutlineHome, HiOutlineCurrencyRupee, HiOutlineChartPie,
  HiOutlineDocumentReport, HiOutlineCog, HiOutlineLogout,
  HiOutlineLightBulb, HiOutlineBell, HiOutlineClipboardList
} from 'react-icons/hi';

const Sidebar = ({ isOpen, onClose, alertCount }) => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const navItems = [
    { path: '/dashboard', icon: HiOutlineHome, label: 'Dashboard' },
    { path: '/transactions', icon: HiOutlineCurrencyRupee, label: 'Transactions' },
    { path: '/budgets', icon: HiOutlineClipboardList, label: 'Budgets' },
    { path: '/insights', icon: HiOutlineLightBulb, label: 'Insights' },
    { path: '/reports', icon: HiOutlineDocumentReport, label: 'Reports' },
  ];

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <div className="sidebar-logo-icon">💰</div>
            <div className="sidebar-logo-text">
              <h2>FinanceFlow</h2>
              <span>Dashboard</span>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-title">Main Menu</div>
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `nav-link ${isActive && location.pathname === item.path ? 'active' : ''}`
              }
              end={item.path === '/dashboard'}
              onClick={onClose}
            >
              <item.icon />
              <span>{item.label}</span>
              {item.path === '/insights' && alertCount > 0 && (
                <span className="badge">{alertCount}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user" onClick={logout} title="Logout">
            <div className="sidebar-user-avatar">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="sidebar-user-info">
              <h4>{user?.name || 'User'}</h4>
              <p>{user?.email || ''}</p>
            </div>
            <HiOutlineLogout style={{ marginLeft: 'auto', fontSize: 18, color: 'var(--text-muted)' }} />
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
