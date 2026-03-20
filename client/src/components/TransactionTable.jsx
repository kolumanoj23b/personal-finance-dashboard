import { formatCurrency, formatDate, getCategoryIcon, getCategoryLabel } from '../utils/formatCurrency';
import { HiOutlinePencil, HiOutlineTrash } from 'react-icons/hi';

const TransactionTable = ({ transactions = [], onEdit, onDelete, showActions = true }) => {
  if (transactions.length === 0) {
    return (
      <div className="empty-state">
        <h3>No transactions found</h3>
        <p>Start tracking your finances by adding your first transaction.</p>
      </div>
    );
  }

  return (
    <div className="table-container">
      <table className="data-table">
        <thead>
          <tr>
            <th>Category</th>
            <th>Description</th>
            <th>Amount</th>
            <th>Type</th>
            <th>Date</th>
            <th>Payment</th>
            {showActions && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {transactions.map((txn, index) => (
            <tr key={txn._id || index} style={{ animationDelay: `${index * 0.05}s` }}>
              <td>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 18 }}>{getCategoryIcon(txn.category)}</span>
                  <span className="category-badge">{getCategoryLabel(txn.category)}</span>
                </span>
              </td>
              <td style={{ color: 'var(--text-secondary)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {txn.description || '—'}
              </td>
              <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: txn.type === 'income' ? 'var(--green)' : 'var(--red)' }}>
                {txn.type === 'income' ? '+' : '-'}{formatCurrency(txn.amount)}
              </td>
              <td>
                <span className={`type-badge ${txn.type}`}>
                  {txn.type === 'income' ? '↑' : '↓'} {txn.type}
                </span>
              </td>
              <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
                {formatDate(txn.date)}
              </td>
              <td style={{ color: 'var(--text-secondary)', fontSize: 13, textTransform: 'capitalize' }}>
                {txn.paymentMethod?.replace('_', ' ') || '—'}
              </td>
              {showActions && (
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn-icon" onClick={() => onEdit?.(txn)} title="Edit">
                      <HiOutlinePencil size={16} />
                    </button>
                    <button className="btn-icon" onClick={() => onDelete?.(txn._id)} title="Delete"
                      style={{ color: 'var(--red)' }}>
                      <HiOutlineTrash size={16} />
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TransactionTable;
