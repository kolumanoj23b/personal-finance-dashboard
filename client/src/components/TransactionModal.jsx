import { useState, useEffect } from 'react';
import { HiX } from 'react-icons/hi';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, PAYMENT_METHODS, getCategoryIcon, getCategoryLabel } from '../utils/formatCurrency';

const TransactionModal = ({ isOpen, onClose, onSubmit, editData = null }) => {
  const [form, setForm] = useState({
    type: 'expense',
    amount: '',
    category: 'food',
    description: '',
    date: new Date().toISOString().split('T')[0],
    paymentMethod: 'upi',
  });

  useEffect(() => {
    if (editData) {
      setForm({
        type: editData.type || 'expense',
        amount: editData.amount || '',
        category: editData.category || 'food',
        description: editData.description || '',
        date: editData.date ? new Date(editData.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        paymentMethod: editData.paymentMethod || 'upi',
      });
    } else {
      setForm({
        type: 'expense',
        amount: '',
        category: 'food',
        description: '',
        date: new Date().toISOString().split('T')[0],
        paymentMethod: 'upi',
      });
    }
  }, [editData, isOpen]);

  const categories = form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.amount || !form.category) return;
    onSubmit({ ...form, amount: parseFloat(form.amount) });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{editData ? 'Edit Transaction' : 'Add Transaction'}</h2>
          <button className="btn-icon" onClick={onClose}>
            <HiX size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {/* Type Toggle */}
            <div className="form-group" style={{ marginBottom: 20 }}>
              <label>Type</label>
              <div className="type-toggle">
                <button
                  type="button"
                  className={form.type === 'income' ? 'active-income' : ''}
                  onClick={() => setForm({ ...form, type: 'income', category: 'salary' })}
                >
                  ↑ Income
                </button>
                <button
                  type="button"
                  className={form.type === 'expense' ? 'active-expense' : ''}
                  onClick={() => setForm({ ...form, type: 'expense', category: 'food' })}
                >
                  ↓ Expense
                </button>
              </div>
            </div>

            {/* Amount */}
            <div className="form-group" style={{ marginBottom: 20 }}>
              <label>Amount (₹)</label>
              <input
                type="number"
                className="form-input"
                placeholder="Enter amount"
                value={form.amount}
                onChange={e => setForm({ ...form, amount: e.target.value })}
                min="0"
                step="0.01"
                required
                style={{ fontSize: 20, fontWeight: 700, fontFamily: 'var(--font-mono)' }}
              />
            </div>

            {/* Category & Date */}
            <div className="form-row" style={{ marginBottom: 20 }}>
              <div className="form-group">
                <label>Category</label>
                <select
                  className="form-select"
                  value={form.category}
                  onChange={e => setForm({ ...form, category: e.target.value })}
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>
                      {getCategoryIcon(cat)} {getCategoryLabel(cat)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={form.date}
                  onChange={e => setForm({ ...form, date: e.target.value })}
                />
              </div>
            </div>

            {/* Payment & Description */}
            <div className="form-group" style={{ marginBottom: 20 }}>
              <label>Payment Method</label>
              <select
                className="form-select"
                value={form.paymentMethod}
                onChange={e => setForm({ ...form, paymentMethod: e.target.value })}
              >
                {PAYMENT_METHODS.map(pm => (
                  <option key={pm.value} value={pm.value}>{pm.label}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Description (optional)</label>
              <textarea
                className="form-textarea"
                placeholder="Add a note..."
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">
              {editData ? 'Update' : 'Add'} Transaction
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TransactionModal;
