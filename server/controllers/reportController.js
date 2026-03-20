const Transaction = require('../models/Transaction');

// @desc    Get insights / smart analysis
// @route   GET /api/reports/insights
exports.getInsights = async (req, res) => {
  try {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;

    const startOfCurrentMonth = new Date(currentYear, currentMonth, 1);
    const endOfCurrentMonth = new Date(currentYear, currentMonth + 1, 0, 23, 59, 59);
    const startOfPrevMonth = new Date(prevYear, prevMonth, 1);
    const endOfPrevMonth = new Date(prevYear, prevMonth + 1, 0, 23, 59, 59);

    // Current month category spending
    const currentSpending = await Transaction.aggregate([
      {
        $match: {
          user: req.user._id,
          type: 'expense',
          date: { $gte: startOfCurrentMonth, $lte: endOfCurrentMonth },
        },
      },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
    ]);

    // Previous month category spending
    const prevSpending = await Transaction.aggregate([
      {
        $match: {
          user: req.user._id,
          type: 'expense',
          date: { $gte: startOfPrevMonth, $lte: endOfPrevMonth },
        },
      },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
    ]);

    // Current & previous month income
    const currentIncome = await Transaction.aggregate([
      {
        $match: {
          user: req.user._id,
          type: 'income',
          date: { $gte: startOfCurrentMonth, $lte: endOfCurrentMonth },
        },
      },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    const prevIncome = await Transaction.aggregate([
      {
        $match: {
          user: req.user._id,
          type: 'income',
          date: { $gte: startOfPrevMonth, $lte: endOfPrevMonth },
        },
      },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    const insights = [];

    // Category comparison insights
    currentSpending.forEach(curr => {
      const prev = prevSpending.find(p => p._id === curr._id);
      if (prev) {
        const change = ((curr.total - prev.total) / prev.total) * 100;
        if (change > 20) {
          insights.push({
            type: 'warning',
            icon: '📈',
            message: `You spent ${Math.round(change)}% more on ${curr._id.replace('_', ' ')} this month compared to last month.`,
            category: curr._id,
            change: Math.round(change),
          });
        } else if (change < -20) {
          insights.push({
            type: 'success',
            icon: '📉',
            message: `Great job! You reduced ${curr._id.replace('_', ' ')} spending by ${Math.abs(Math.round(change))}% this month.`,
            category: curr._id,
            change: Math.round(change),
          });
        }
      }
    });

    // Savings insight
    const currInc = currentIncome[0]?.total || 0;
    const currExp = currentSpending.reduce((sum, cat) => sum + cat.total, 0);
    const prevInc = prevIncome[0]?.total || 0;
    const prevExp = prevSpending.reduce((sum, cat) => sum + cat.total, 0);

    const currentSavings = currInc - currExp;
    const prevSavings = prevInc - prevExp;

    if (prevSavings > 0 && currentSavings < prevSavings) {
      const drop = Math.round(((prevSavings - currentSavings) / prevSavings) * 100);
      insights.push({
        type: 'warning',
        icon: '💰',
        message: `Your savings dropped by ${drop}% compared to last month.`,
        change: -drop,
      });
    } else if (prevSavings > 0 && currentSavings > prevSavings) {
      const increase = Math.round(((currentSavings - prevSavings) / prevSavings) * 100);
      insights.push({
        type: 'success',
        icon: '🎉',
        message: `Your savings increased by ${increase}% compared to last month!`,
        change: increase,
      });
    }

    // Top spending category
    if (currentSpending.length > 0) {
      const topCategory = currentSpending.reduce((max, cat) => cat.total > max.total ? cat : max);
      const totalExp = currentSpending.reduce((sum, cat) => sum + cat.total, 0);
      const percentage = Math.round((topCategory.total / totalExp) * 100);
      insights.push({
        type: 'info',
        icon: '🏷️',
        message: `${topCategory._id.replace('_', ' ')} is your top expense category, accounting for ${percentage}% of total spending.`,
        category: topCategory._id,
      });
    }

    // Savings rate
    if (currInc > 0) {
      const savingsRate = Math.round((currentSavings / currInc) * 100);
      if (savingsRate < 10) {
        insights.push({
          type: 'danger',
          icon: '⚠️',
          message: `Your savings rate is only ${savingsRate}%. Financial experts recommend saving at least 20% of income.`,
        });
      } else if (savingsRate >= 30) {
        insights.push({
          type: 'success',
          icon: '🌟',
          message: `Excellent! You're saving ${savingsRate}% of your income this month — well above the recommended 20%.`,
        });
      }
    }

    res.json({
      insights,
      summary: {
        currentMonthIncome: currInc,
        currentMonthExpense: currExp,
        currentMonthSavings: currentSavings,
        previousMonthIncome: prevInc,
        previousMonthExpense: prevExp,
        previousMonthSavings: prevSavings,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Generate report data
// @route   GET /api/reports/generate
exports.generateReport = async (req, res) => {
  try {
    const { month, year } = req.query;
    const now = new Date();
    const reportMonth = parseInt(month) || now.getMonth() + 1;
    const reportYear = parseInt(year) || now.getFullYear();

    const startOfMonth = new Date(reportYear, reportMonth - 1, 1);
    const endOfMonth = new Date(reportYear, reportMonth, 0, 23, 59, 59);

    const transactions = await Transaction.find({
      user: req.user._id,
      date: { $gte: startOfMonth, $lte: endOfMonth },
    }).sort({ date: -1 });

    const income = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const expenses = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

    const categoryBreakdown = {};
    transactions.filter(t => t.type === 'expense').forEach(t => {
      categoryBreakdown[t.category] = (categoryBreakdown[t.category] || 0) + t.amount;
    });

    const months = ['January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'];

    res.json({
      title: `${months[reportMonth - 1]} ${reportYear} Financial Report`,
      period: { month: reportMonth, year: reportYear },
      summary: {
        totalIncome: income,
        totalExpenses: expenses,
        savings: income - expenses,
        savingsRate: income > 0 ? Math.round(((income - expenses) / income) * 100) : 0,
      },
      categoryBreakdown,
      transactions,
      transactionCount: transactions.length,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
