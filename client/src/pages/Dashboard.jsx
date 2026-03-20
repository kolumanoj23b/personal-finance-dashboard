import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import SummaryCard from '../components/SummaryCard';
import { MonthlyChart, CategoryChart, SavingsChart, ExpenseBarChart } from '../components/Charts';
import TransactionTable from '../components/TransactionTable';
import TransactionModal from '../components/TransactionModal';
import { getSummary, addTransaction, deleteTransaction, updateTransaction } from '../services/api';
import { HiOutlinePlus } from 'react-icons/hi';

const Dashboard = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editTxn, setEditTxn] = useState(null);

  const fetchSummary = async () => {
    try {
      const { data } = await getSummary();
      setSummary(data);
    } catch (err) {
      console.error('Failed to fetch summary:', err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  const handleAddTransaction = async (formData) => {
    try {
      if (editTxn) {
        await updateTransaction(editTxn._id, formData);
      } else {
        await addTransaction(formData);
      }
      setEditTxn(null);
      fetchSummary();
    } catch (err) {
      console.error('Failed to save transaction:', err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    try {
      await deleteTransaction(id);
      fetchSummary();
    } catch (err) {
      console.error('Failed to delete:', err);
    }
  };

  const handleEdit = (txn) => {
    setEditTxn(txn);
    setShowModal(true);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="page-enter">
      {/* Welcome */}
      <div className="dashboard-welcome">
        <h1>{getGreeting()}, <span>{user?.name?.split(' ')[0] || 'User'}</span> 👋</h1>
        <p>Here's your financial overview for this month.</p>
      </div>

      {/* Summary Cards */}
      <div className="summary-grid">
        <SummaryCard
          title="Total Income"
          amount={summary?.totalIncome || 0}
          icon="💰"
          type="income"
          delay={0}
        />
        <SummaryCard
          title="Total Expenses"
          amount={summary?.totalExpense || 0}
          icon="💸"
          type="expense"
          delay={0.1}
        />
        <SummaryCard
          title="Balance"
          amount={summary?.balance || 0}
          icon="💎"
          type="balance"
          delay={0.2}
        />
        <SummaryCard
          title="Monthly Savings"
          amount={summary?.monthlySavings || 0}
          icon="🏦"
          type="savings"
          delay={0.3}
        />
      </div>

      {/* Charts */}
      <div className="charts-grid">
        <MonthlyChart data={summary?.monthlyTrend || []} />
        <CategoryChart data={summary?.categoryBreakdown || []} />
        <SavingsChart data={summary?.monthlyTrend || []} />
        <ExpenseBarChart data={summary?.categoryBreakdown || []} />
      </div>

      {/* Recent Transactions */}
      <div className="card animate-in animate-in-delay-4">
        <div className="card-header">
          <span className="card-title">Recent Transactions</span>
          <button className="btn btn-sm btn-secondary" onClick={() => { setEditTxn(null); setShowModal(true); }}>
            <HiOutlinePlus /> Add New
          </button>
        </div>
        <TransactionTable
          transactions={summary?.recentTransactions || []}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>

      {/* FAB */}
      <button className="fab" onClick={() => { setEditTxn(null); setShowModal(true); }} title="Add Transaction">
        <HiOutlinePlus size={28} />
      </button>

      {/* Modal */}
      <TransactionModal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setEditTxn(null); }}
        onSubmit={handleAddTransaction}
        editData={editTxn}
      />
    </div>
  );
};

export default Dashboard;
