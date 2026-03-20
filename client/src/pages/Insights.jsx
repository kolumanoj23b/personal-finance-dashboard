import { useState, useEffect } from 'react';
import { getInsights } from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';

const Insights = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await getInsights();
        setData(data);
      } catch (err) {
        console.error('Failed to fetch insights:', err);
      }
      setLoading(false);
    };
    fetch();
  }, []);

  if (loading) {
    return <div className="loading-spinner"><div className="spinner" /></div>;
  }

  return (
    <div className="page-enter">
      <div className="section-header" style={{ marginBottom: 20 }}>
        <h2>💡 Smart Insights</h2>
        <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>AI-powered financial analysis</span>
      </div>

      {/* Quick Stats */}
      {data?.summary && (
        <div className="summary-grid" style={{ marginBottom: 28 }}>
          <div className="card summary-card income animate-in">
            <div className="card-icon">📈</div>
            <div className="card-title">This Month Income</div>
            <div className="card-value">{formatCurrency(data.summary.currentMonthIncome)}</div>
          </div>
          <div className="card summary-card expense animate-in animate-in-delay-1">
            <div className="card-icon">📉</div>
            <div className="card-title">This Month Expenses</div>
            <div className="card-value">{formatCurrency(data.summary.currentMonthExpense)}</div>
          </div>
          <div className="card summary-card savings animate-in animate-in-delay-2">
            <div className="card-icon">🏦</div>
            <div className="card-title">This Month Savings</div>
            <div className="card-value">{formatCurrency(data.summary.currentMonthSavings)}</div>
          </div>
        </div>
      )}

      {/* Comparison Section */}
      {data?.summary && (
        <div className="card animate-in animate-in-delay-2" style={{ marginBottom: 28 }}>
          <div className="card-title" style={{ marginBottom: 16 }}>📊 Month-over-Month Comparison</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
            {[
              {
                label: 'Income Change',
                current: data.summary.currentMonthIncome,
                previous: data.summary.previousMonthIncome,
              },
              {
                label: 'Expense Change',
                current: data.summary.currentMonthExpense,
                previous: data.summary.previousMonthExpense,
              },
              {
                label: 'Savings Change',
                current: data.summary.currentMonthSavings,
                previous: data.summary.previousMonthSavings,
              },
            ].map((item, i) => {
              const change = item.previous > 0
                ? Math.round(((item.current - item.previous) / item.previous) * 100)
                : 0;
              return (
                <div key={i} style={{
                  padding: 16,
                  background: 'rgba(15,15,45,0.4)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)',
                }}>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                    {item.label}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 22, fontWeight: 700 }}>
                      {formatCurrency(item.current)}
                    </span>
                    {change !== 0 && (
                      <span className={`card-change ${change >= 0 ? 'positive' : 'negative'}`}>
                        {change >= 0 ? '↑' : '↓'} {Math.abs(change)}%
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                    vs {formatCurrency(item.previous)} last month
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Insight Cards */}
      <div className="card-title" style={{ marginBottom: 16 }}>🧠 Personalized Insights</div>
      {data?.insights?.length > 0 ? (
        <div className="insights-grid">
          {data.insights.map((insight, i) => (
            <div
              key={i}
              className={`insight-card ${insight.type}`}
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <div className="insight-icon">{insight.icon}</div>
              <div className="insight-content">
                <h4>
                  {insight.type === 'warning' ? 'Heads Up' :
                    insight.type === 'success' ? 'Great News' :
                      insight.type === 'danger' ? 'Alert' : 'Insight'}
                </h4>
                <p>{insight.message}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card">
          <div className="empty-state">
            <h3>No insights yet</h3>
            <p>Add more transactions across different months to generate personalized financial insights.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Insights;
