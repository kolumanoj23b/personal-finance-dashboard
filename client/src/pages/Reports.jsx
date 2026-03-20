import { useState, useEffect } from 'react';
import { generateReport } from '../services/api';
import { formatCurrency, getMonthName, getCategoryIcon, getCategoryLabel } from '../utils/formatCurrency';
import { HiOutlineDocumentDownload, HiOutlineDownload } from 'react-icons/hi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const CHART_COLORS = ['#6c5ce7', '#a29bfe', '#74b9ff', '#00e676', '#ffab40', '#ff5252', '#18ffff', '#ff6e40'];

const Reports = () => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());

  const fetchReport = async () => {
    setLoading(true);
    try {
      const { data } = await generateReport({ month, year });
      setReport(data);
    } catch (err) {
      console.error('Failed to generate report:', err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchReport();
  }, [month, year]);

  // Export CSV
  const exportCSV = () => {
    if (!report?.transactions) return;
    const headers = 'Type,Category,Amount,Description,Date,Payment Method\n';
    const rows = report.transactions.map(t =>
      `${t.type},${t.category},${t.amount},"${t.description || ''}",${new Date(t.date).toLocaleDateString()},${t.paymentMethod || ''}`
    ).join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `FinanceFlow_Report_${getMonthName(month)}_${year}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Export PDF (using jsPDF)
  const exportPDF = async () => {
    try {
      const { jsPDF } = await import('jspdf');
      const { default: autoTable } = await import('jspdf-autotable');

      const doc = new jsPDF();

      // Title
      doc.setFontSize(22);
      doc.setTextColor(108, 92, 231);
      doc.text('FinanceFlow', 105, 25, { align: 'center' });

      doc.setFontSize(14);
      doc.setTextColor(60);
      doc.text(report?.title || 'Financial Report', 105, 35, { align: 'center' });

      // Summary
      doc.setFontSize(12);
      doc.setTextColor(40);
      const summaryY = 50;
      doc.text(`Total Income: Rs. ${report?.summary?.totalIncome?.toLocaleString() || 0}`, 20, summaryY);
      doc.text(`Total Expenses: Rs. ${report?.summary?.totalExpenses?.toLocaleString() || 0}`, 20, summaryY + 10);
      doc.text(`Net Savings: Rs. ${report?.summary?.savings?.toLocaleString() || 0}`, 20, summaryY + 20);
      doc.text(`Savings Rate: ${report?.summary?.savingsRate || 0}%`, 20, summaryY + 30);

      // Category breakdown
      if (report?.categoryBreakdown) {
        doc.setFontSize(14);
        doc.text('Category Breakdown', 20, summaryY + 48);

        const categoryData = Object.entries(report.categoryBreakdown).map(([cat, amount]) => [
          getCategoryLabel(cat), `Rs. ${amount.toLocaleString()}`
        ]);

        autoTable(doc, {
          startY: summaryY + 55,
          head: [['Category', 'Amount']],
          body: categoryData,
          theme: 'striped',
          headStyles: { fillColor: [108, 92, 231] },
        });
      }

      // Transactions table
      if (report?.transactions?.length > 0) {
        const txnData = report.transactions.map(t => [
          t.type,
          getCategoryLabel(t.category),
          `Rs. ${t.amount.toLocaleString()}`,
          t.description || '-',
          new Date(t.date).toLocaleDateString(),
        ]);

        autoTable(doc, {
          head: [['Type', 'Category', 'Amount', 'Description', 'Date']],
          body: txnData,
          theme: 'striped',
          headStyles: { fillColor: [108, 92, 231] },
        });
      }

      doc.save(`FinanceFlow_Report_${getMonthName(month)}_${year}.pdf`);
    } catch (err) {
      console.error('PDF export failed:', err);
      alert('PDF export failed. Please try again.');
    }
  };

  const categoryChartData = report?.categoryBreakdown
    ? Object.entries(report.categoryBreakdown).map(([cat, amount]) => ({
      name: getCategoryLabel(cat),
      amount,
    }))
    : [];

  if (loading) {
    return <div className="loading-spinner"><div className="spinner" /></div>;
  }

  return (
    <div className="page-enter">
      <div className="section-header" style={{ marginBottom: 20 }}>
        <h2>📋 Financial Reports</h2>
        <div className="export-buttons">
          <button className="btn btn-success btn-sm" onClick={exportCSV}>
            <HiOutlineDownload /> Export CSV
          </button>
          <button className="btn btn-primary btn-sm" onClick={exportPDF}>
            <HiOutlineDocumentDownload /> Export PDF
          </button>
        </div>
      </div>

      {/* Month/Year Selector */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
        <select
          className="form-select"
          value={month}
          onChange={e => setMonth(parseInt(e.target.value))}
          style={{ maxWidth: 160 }}
        >
          {Array.from({ length: 12 }, (_, i) => (
            <option key={i + 1} value={i + 1}>{getMonthName(i + 1)}</option>
          ))}
        </select>
        <select
          className="form-select"
          value={year}
          onChange={e => setYear(parseInt(e.target.value))}
          style={{ maxWidth: 120 }}
        >
          {[2024, 2025, 2026, 2027].map(y => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </div>

      {/* Report Preview */}
      <div className="report-preview animate-in">
        <div className="report-header">
          <h2>{report?.title || 'Financial Report'}</h2>
          <p>{report?.transactionCount || 0} transactions</p>
        </div>

        <div className="report-summary">
          <div className="report-stat">
            <h3>Income</h3>
            <div className="value income">{formatCurrency(report?.summary?.totalIncome || 0)}</div>
          </div>
          <div className="report-stat">
            <h3>Expenses</h3>
            <div className="value expense">{formatCurrency(report?.summary?.totalExpenses || 0)}</div>
          </div>
          <div className="report-stat">
            <h3>Savings</h3>
            <div className="value savings">{formatCurrency(report?.summary?.savings || 0)}</div>
          </div>
        </div>

        {report?.summary?.savingsRate !== undefined && (
          <div className="card" style={{ marginBottom: 24, textAlign: 'center', padding: 20 }}>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>
              Savings Rate
            </div>
            <div style={{
              fontSize: 48,
              fontWeight: 800,
              fontFamily: 'var(--font-mono)',
              color: report.summary.savingsRate >= 20 ? 'var(--green)' : report.summary.savingsRate >= 10 ? 'var(--yellow)' : 'var(--red)',
            }}>
              {report.summary.savingsRate}%
            </div>
          </div>
        )}

        {/* Category Breakdown Chart */}
        {categoryChartData.length > 0 && (
          <div className="card" style={{ marginBottom: 24 }}>
            <div className="card-title" style={{ marginBottom: 16 }}>Category Breakdown</div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categoryChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(108,92,231,0.1)" />
                <XAxis dataKey="name" stroke="#5e5e80" fontSize={11} angle={-30} textAnchor="end" height={60} />
                <YAxis stroke="#5e5e80" fontSize={12} tickFormatter={v => formatCurrency(v)} />
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                  }}
                  formatter={(value) => [formatCurrency(value), 'Amount']}
                />
                <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                  {categoryChartData.map((entry, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Category breakdown list */}
        {report?.categoryBreakdown && Object.keys(report.categoryBreakdown).length > 0 && (
          <div className="card">
            <div className="card-title" style={{ marginBottom: 16 }}>Spending Details</div>
            {Object.entries(report.categoryBreakdown)
              .sort((a, b) => b[1] - a[1])
              .map(([cat, amount], i) => {
                const total = Object.values(report.categoryBreakdown).reduce((s, v) => s + v, 0);
                const pct = Math.round((amount / total) * 100);
                return (
                  <div key={cat} style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '12px 0',
                    borderBottom: '1px solid rgba(108,92,231,0.06)',
                  }}>
                    <span style={{ fontSize: 20 }}>{getCategoryIcon(cat)}</span>
                    <span style={{ flex: 1, fontWeight: 600 }}>{getCategoryLabel(cat)}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--red)' }}>
                      {formatCurrency(amount)}
                    </span>
                    <span style={{
                      background: 'rgba(108,92,231,0.1)',
                      padding: '2px 10px',
                      borderRadius: 'var(--radius-full)',
                      fontSize: 12,
                      fontWeight: 600,
                      color: 'var(--accent-secondary)',
                      minWidth: 45,
                      textAlign: 'center',
                    }}>
                      {pct}%
                    </span>
                  </div>
                );
              })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;
