const Transaction = require('../models/Transaction');

/**
 * Analytics Service — Compute advanced financial metrics
 */

exports.getMonthlyStats = async (userId, month, year) => {
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0, 23, 59, 59);

  const stats = await Transaction.aggregate([
    { $match: { user: userId, date: { $gte: start, $lte: end } } },
    { $group: { _id: '$type', total: { $sum: '$amount' }, count: { $sum: 1 } } },
  ]);

  const income = stats.find(s => s._id === 'income')?.total || 0;
  const expense = stats.find(s => s._id === 'expense')?.total || 0;

  return {
    income,
    expense,
    savings: income - expense,
    savingsRate: income > 0 ? Math.round(((income - expense) / income) * 100) : 0,
    transactionCount: stats.reduce((s, st) => s + st.count, 0),
  };
};

exports.getDailySpending = async (userId, month, year) => {
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0, 23, 59, 59);

  return Transaction.aggregate([
    { $match: { user: userId, type: 'expense', date: { $gte: start, $lte: end } } },
    { $group: { _id: { $dayOfMonth: '$date' }, total: { $sum: '$amount' } } },
    { $sort: { '_id': 1 } },
  ]);
};
