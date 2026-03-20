/**
 * Report generation utilities
 */

const formatCurrency = (amount) => `₹${Number(amount).toLocaleString('en-IN')}`;

const getMonthName = (month) => {
  const months = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  return months[month - 1] || '';
};

exports.formatReportData = (transactions, month, year) => {
  const income = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const expenses = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

  return {
    title: `${getMonthName(month)} ${year} Financial Report`,
    period: { month, year },
    summary: {
      totalIncome: income,
      totalExpenses: expenses,
      savings: income - expenses,
      savingsRate: income > 0 ? Math.round(((income - expenses) / income) * 100) : 0,
    },
    formattedSummary: {
      income: formatCurrency(income),
      expenses: formatCurrency(expenses),
      savings: formatCurrency(income - expenses),
    },
  };
};
