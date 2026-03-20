import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Budgets from './pages/Budgets';
import Insights from './pages/Insights';
import Reports from './pages/Reports';
import Login from './pages/Login';
import Register from './pages/Register';
import Landing from './pages/Landing';
import { getBudgetAlerts } from './services/api';

// Protected Route wrapper
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-spinner" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="spinner" style={{ margin: '0 auto 16px' }} />
          <p style={{ color: 'var(--text-muted)' }}>Loading...</p>
        </div>
      </div>
    );
  }

  return user ? children : <Navigate to="/login" />;
};

// Page titles mapping
const pageTitles = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Financial Overview' },
  '/transactions': { title: 'Transactions', subtitle: 'Manage your income & expenses' },
  '/budgets': { title: 'Budgets', subtitle: 'Track your spending limits' },
  '/insights': { title: 'Insights', subtitle: 'Smart financial analysis' },
  '/reports': { title: 'Reports', subtitle: 'Generate & export reports' },
};

// Main layout with sidebar and topbar
const AppLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [alerts, setAlerts] = useState([]);
  const location = useLocation();
  const { user } = useAuth();

  const pageInfo = pageTitles[location.pathname] || { title: 'FinanceFlow', subtitle: '' };

  useEffect(() => {
    if (user) {
      getBudgetAlerts()
        .then(({ data }) => setAlerts(data))
        .catch(() => {});
    }
  }, [user, location.pathname]);

  return (
    <div className="app-layout">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        alertCount={alerts.length}
      />
      <Navbar
        title={pageInfo.title}
        subtitle={pageInfo.subtitle}
        onMenuClick={() => setSidebarOpen(!sidebarOpen)}
        alerts={alerts}
      />
      <main className="main-content">
        <Routes>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/budgets" element={<Budgets />} />
          <Route path="/insights" element={<Insights />} />
          <Route path="/reports" element={<Reports />} />
        </Routes>
      </main>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
