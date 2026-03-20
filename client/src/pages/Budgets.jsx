import { useState, useEffect } from 'react';
import { getBudgets, setBudget, deleteBudget } from '../services/api';
import { EXPENSE_CATEGORIES, getCategoryIcon, getCategoryLabel, formatCurrency } from '../utils/formatCurrency';
import { HiOutlinePlus, HiOutlineTrash, HiX } from 'react-icons/hi';

const Budgets = () => {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ category: 'food', limit: '' });

  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());

  const fetchBudgets = async () => {
    setLoading(true);
    try {
      const { data } = await getBudgets({ month, year });
      setBudgets(data);
    } catch (err) {
      console.error('Failed to fetch budgets:', err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchBudgets();
  }, [month, year]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.limit) return;
    try {
      await setBudget({ ...form, limit: parseFloat(form.limit), month, year });
      setShowModal(false);
      setForm({ category: 'food', limit: '' });
      fetchBudgets();
    } catch (err) {
      console.error('Failed to save budget:', err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this budget?')) return;
    try {
      await deleteBudget(id);
      fetchBudgets();
    } catch (err) {
      console.error('Failed to delete budget:', err);
    }
  };

  const getProgressClass = (percentage) => {
    if (percentage >= 100) return 'danger';
    if (percentage >= 80) return 'warning';
    return 'safe';
  };

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const totalBudget = budgets.reduce((sum, b) => sum + b.limit, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);

  return (
    <div className="page-enter">
      <div className="section-header" style={{ marginBottom: 20 }}>
        <h2>Budget Tracking</h2>
        <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
          <HiOutlinePlus /> Set Budget
        </button>
      </div>

      {/* Month selector */}
      <div className="tabs" style={{ maxWidth: 600, marginBottom: 24 }}>
        {months.map((m, i) => (
          <button
            key={i}
            className={`tab ${month === i + 1 ? 'active' : ''}`}
            onClick={() => setMonth(i + 1)}
            style={{ padding: '8px 4px', fontSize: 12 }}
          >
            {m}
          </button>
        ))}
      </div>

      {/* Overall Summary */}
      {budgets.length > 0 && (
        <div className="card animate-in" style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <div className="card-title">Overall Budget</div>
              <div style={{ fontSize: 28, fontWeight: 800, fontFamily: 'var(--font-mono)', marginTop: 4 }}>
                {formatCurrency(totalSpent)} <span style={{ color: 'var(--text-muted)', fontSize: 16, fontWeight: 400 }}>/ {formatCurrency(totalBudget)}</span>
              </div>
            </div>
            <div style={{
              fontSize: 40,
              fontWeight: 800,
              fontFamily: 'var(--font-mono)',
              color: totalSpent > totalBudget ? 'var(--red)' : totalSpent > totalBudget * 0.8 ? 'var(--yellow)' : 'var(--green)',
            }}>
              {totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0}%
            </div>
          </div>
          <div className="budget-progress">
            <div
              className={`budget-progress-bar ${getProgressClass(totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0)}`}
              style={{ width: `${Math.min(100, totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0)}%` }}
            />
          </div>
        </div>
      )}

      {loading ? (
        <div className="loading-spinner"><div className="spinner" /></div>
      ) : budgets.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <h3>No budgets set</h3>
            <p>Set monthly budget limits for your expense categories to track your spending.</p>
            <button className="btn btn-primary" onClick={() => setShowModal(true)} style={{ marginTop: 16 }}>
              <HiOutlinePlus /> Set Your First Budget
            </button>
          </div>
        </div>
      ) : (
        <div className="budget-grid">
          {budgets.map((budget, i) => (
            <div key={budget._id} className="card budget-card" style={{ animationDelay: `${i * 0.05}s` }}>
              <div className="budget-category">
                <span className="budget-category-name">
                  {getCategoryIcon(budget.category)} {getCategoryLabel(budget.category)}
                </span>
                <button className="btn-icon" onClick={() => handleDelete(budget._id)} style={{ width: 32, height: 32 }}>
                  <HiOutlineTrash size={14} />
                </button>
              </div>
              <div className="budget-progress">
                <div
                  className={`budget-progress-bar ${getProgressClass(budget.percentage)}`}
                  style={{ width: `${Math.min(100, budget.percentage)}%` }}
                />
              </div>
              <div className="budget-status">
                <span className="amount">{formatCurrency(budget.spent)} / {formatCurrency(budget.limit)}</span>
                <span className={`remaining ${budget.remaining >= 0 ? 'positive' : 'negative'}`}>
                  {budget.remaining >= 0 ? `${formatCurrency(budget.remaining)} left` : `${formatCurrency(Math.abs(budget.remaining))} over!`}
                </span>
              </div>
              {budget.isOverBudget && (
                <div style={{
                  marginTop: 10,
                  padding: '6px 12px',
                  background: 'var(--red-dim)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: 12,
                  color: 'var(--red)',
                  fontWeight: 600,
                }}>
                  ⚠ Over budget by {formatCurrency(Math.abs(budget.remaining))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add Budget Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Set Budget</h2>
              <button className="btn-icon" onClick={() => setShowModal(false)}>
                <HiX size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group" style={{ marginBottom: 20 }}>
                  <label>Category</label>
                  <select
                    className="form-select"
                    value={form.category}
                    onChange={e => setForm({ ...form, category: e.target.value })}
                  >
                    {EXPENSE_CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>
                        {getCategoryIcon(cat)} {getCategoryLabel(cat)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Monthly Limit (₹)</label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="e.g. 5000"
                    value={form.limit}
                    onChange={e => setForm({ ...form, limit: e.target.value })}
                    min="1"
                    required
                    style={{ fontSize: 20, fontWeight: 700, fontFamily: 'var(--font-mono)' }}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Set Budget</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Budgets;
