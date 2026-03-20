import { useState, useEffect } from 'react';
import TransactionTable from '../components/TransactionTable';
import TransactionModal from '../components/TransactionModal';
import { getTransactions, addTransaction, updateTransaction, deleteTransaction } from '../services/api';
import { HiOutlinePlus, HiOutlineFilter } from 'react-icons/hi';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, getCategoryLabel } from '../utils/formatCurrency';

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editTxn, setEditTxn] = useState(null);
  const [filters, setFilters] = useState({
    type: '',
    category: '',
    startDate: '',
    endDate: '',
  });

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 20 };
      if (filters.type) params.type = filters.type;
      if (filters.category) params.category = filters.category;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;

      const { data } = await getTransactions(params);
      setTransactions(data.transactions);
      setTotalPages(data.pages);
    } catch (err) {
      console.error('Failed to fetch transactions:', err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchTransactions();
  }, [page, filters]);

  const handleSubmit = async (formData) => {
    try {
      if (editTxn) {
        await updateTransaction(editTxn._id, formData);
      } else {
        await addTransaction(formData);
      }
      setEditTxn(null);
      fetchTransactions();
    } catch (err) {
      console.error('Failed to save transaction:', err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    try {
      await deleteTransaction(id);
      fetchTransactions();
    } catch (err) {
      console.error('Failed to delete:', err);
    }
  };

  const handleEdit = (txn) => {
    setEditTxn(txn);
    setShowModal(true);
  };

  const allCategories = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];

  return (
    <div className="page-enter">
      <div className="section-header" style={{ marginBottom: 20 }}>
        <h2>All Transactions</h2>
        <button className="btn btn-primary btn-sm" onClick={() => { setEditTxn(null); setShowModal(true); }}>
          <HiOutlinePlus /> Add Transaction
        </button>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <HiOutlineFilter size={20} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
        <select
          className="form-select"
          value={filters.type}
          onChange={e => { setFilters({ ...filters, type: e.target.value }); setPage(1); }}
        >
          <option value="">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <select
          className="form-select"
          value={filters.category}
          onChange={e => { setFilters({ ...filters, category: e.target.value }); setPage(1); }}
        >
          <option value="">All Categories</option>
          {allCategories.map(cat => (
            <option key={cat} value={cat}>{getCategoryLabel(cat)}</option>
          ))}
        </select>
        <input
          type="date"
          className="form-input"
          value={filters.startDate}
          onChange={e => { setFilters({ ...filters, startDate: e.target.value }); setPage(1); }}
          placeholder="Start date"
        />
        <input
          type="date"
          className="form-input"
          value={filters.endDate}
          onChange={e => { setFilters({ ...filters, endDate: e.target.value }); setPage(1); }}
          placeholder="End date"
        />
        {(filters.type || filters.category || filters.startDate || filters.endDate) && (
          <button
            className="btn btn-sm btn-secondary"
            onClick={() => { setFilters({ type: '', category: '', startDate: '', endDate: '' }); setPage(1); }}
          >
            Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div className="card">
        {loading ? (
          <div className="loading-spinner">
            <div className="spinner" />
          </div>
        ) : (
          <>
            <TransactionTable
              transactions={transactions}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />

            {totalPages > 1 && (
              <div className="pagination">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
                  ← Prev
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                  <button
                    key={p}
                    className={p === page ? 'active' : ''}
                    onClick={() => setPage(p)}
                  >
                    {p}
                  </button>
                ))}
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <TransactionModal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setEditTxn(null); }}
        onSubmit={handleSubmit}
        editData={editTxn}
      />
    </div>
  );
};

export default Transactions;
