import { formatCurrency } from '../utils/formatCurrency';
import { HiArrowSmUp, HiArrowSmDown } from 'react-icons/hi';

const SummaryCard = ({ title, amount, icon, type, change, delay = 0 }) => {
  return (
    <div
      className={`card summary-card ${type} animate-in`}
      style={{ animationDelay: `${delay}s` }}
    >
      <div className="card-icon">{icon}</div>
      <div className="card-title">{title}</div>
      <div className="card-value">{formatCurrency(amount)}</div>
      {change !== undefined && change !== null && (
        <div className={`card-change ${change >= 0 ? 'positive' : 'negative'}`}>
          {change >= 0 ? <HiArrowSmUp /> : <HiArrowSmDown />}
          {Math.abs(change)}% from last month
        </div>
      )}
    </div>
  );
};

export default SummaryCard;
