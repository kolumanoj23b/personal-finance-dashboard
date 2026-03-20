// Demo data for when backend is unavailable
export const DEMO_USER = {
  _id: 'demo_user_001',
  name: 'Demo User',
  email: 'demo@financeflow.com',
  currency: '₹',
  token: 'demo_token',
};

const now = new Date();
const currentMonth = now.getMonth();
const currentYear = now.getFullYear();

const randomAmount = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const generateDate = (monthOffset, day) => {
  const d = new Date(currentYear, currentMonth - monthOffset, day);
  return d.toISOString();
};

const expenseCategories = ['food', 'rent', 'utilities', 'transport', 'travel', 'shopping', 'entertainment', 'healthcare', 'education', 'subscriptions'];
const incomeCategories = ['salary', 'freelance', 'investments', 'business'];
const paymentMethods = ['cash', 'credit_card', 'debit_card', 'upi', 'bank_transfer', 'wallet'];

const descriptions = {
  food: ['Lunch at restaurant', 'Grocery shopping', 'Coffee shop', 'Dinner with friends', 'Swiggy order'],
  rent: ['Monthly rent', 'Maintenance charges'],
  utilities: ['Electricity bill', 'Water bill', 'Internet bill', 'Gas bill'],
  transport: ['Uber ride', 'Fuel', 'Metro card recharge', 'Auto fare'],
  travel: ['Weekend trip', 'Hotel booking', 'Flight tickets'],
  shopping: ['Clothes', 'Electronics', 'Home décor', 'Amazon order'],
  entertainment: ['Movie tickets', 'Netflix subscription', 'Concert tickets'],
  healthcare: ['Doctor visit', 'Medicines', 'Lab tests'],
  education: ['Online course', 'Books', 'Exam fees'],
  subscriptions: ['Spotify', 'YouTube Premium', 'Cloud storage'],
  salary: ['Monthly salary'],
  freelance: ['Web development project', 'Design work'],
  investments: ['Dividend income', 'Interest earned'],
  business: ['Business revenue'],
};

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

// Generate realistic transactions
const generateTransactions = () => {
  const transactions = [];
  let id = 1;

  for (let m = 5; m >= 0; m--) {
    // Salary
    transactions.push({
      _id: `txn_${id++}`,
      user: 'demo_user_001',
      type: 'income',
      amount: randomAmount(42000, 55000),
      category: 'salary',
      description: 'Monthly salary',
      date: generateDate(m, randomAmount(1, 5)),
      paymentMethod: 'bank_transfer',
    });

    // Extra income (50% chance)
    if (Math.random() > 0.4) {
      const cat = pick(incomeCategories.slice(1));
      transactions.push({
        _id: `txn_${id++}`,
        user: 'demo_user_001',
        type: 'income',
        amount: randomAmount(5000, 20000),
        category: cat,
        description: pick(descriptions[cat]),
        date: generateDate(m, randomAmount(5, 25)),
        paymentMethod: pick(paymentMethods),
      });
    }

    // Expenses (8-14 per month)
    const numExpenses = randomAmount(8, 14);
    for (let e = 0; e < numExpenses; e++) {
      const cat = pick(expenseCategories);
      const amounts = {
        food: [200, 3000], rent: [8000, 18000], utilities: [500, 2500],
        transport: [100, 1500], travel: [2000, 12000], shopping: [500, 6000],
        entertainment: [200, 2500], healthcare: [300, 5000], education: [500, 4000],
        subscriptions: [99, 1200],
      };
      const [min, max] = amounts[cat];
      transactions.push({
        _id: `txn_${id++}`,
        user: 'demo_user_001',
        type: 'expense',
        amount: randomAmount(min, max),
        category: cat,
        description: pick(descriptions[cat]),
        date: generateDate(m, randomAmount(1, 28)),
        paymentMethod: pick(paymentMethods),
      });
    }
  }

  return transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
};

// Pre-generate data
const ALL_TRANSACTIONS = generateTransactions();

// Compute summary from transactions
export const getDemoSummary = () => {
  const startOfMonth = new Date(currentYear, currentMonth, 1);
  const endOfMonth = new Date(currentYear, currentMonth + 1, 0, 23, 59, 59);
  const sixMonthsAgo = new Date(currentYear, currentMonth - 5, 1);

  const totalIncome = ALL_TRANSACTIONS.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = ALL_TRANSACTIONS.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  const thisMonthTxns = ALL_TRANSACTIONS.filter(t => {
    const d = new Date(t.date);
    return d >= startOfMonth && d <= endOfMonth;
  });

  const monthlyIncome = thisMonthTxns.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const monthlyExpense = thisMonthTxns.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  // Category breakdown (current month expenses)
  const catMap = {};
  thisMonthTxns.filter(t => t.type === 'expense').forEach(t => {
    catMap[t.category] = (catMap[t.category] || 0) + t.amount;
  });
  const categoryBreakdown = Object.entries(catMap)
    .map(([_id, total]) => ({ _id, total, count: 1 }))
    .sort((a, b) => b.total - a.total);

  // Monthly trend
  const monthlyTrend = [];
  for (let m = 5; m >= 0; m--) {
    const s = new Date(currentYear, currentMonth - m, 1);
    const e = new Date(currentYear, currentMonth - m + 1, 0, 23, 59, 59);
    const mTxns = ALL_TRANSACTIONS.filter(t => {
      const d = new Date(t.date);
      return d >= s && d <= e;
    });
    const inc = mTxns.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const exp = mTxns.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    if (inc > 0) monthlyTrend.push({ _id: { month: s.getMonth() + 1, year: s.getFullYear(), type: 'income' }, total: inc });
    if (exp > 0) monthlyTrend.push({ _id: { month: s.getMonth() + 1, year: s.getFullYear(), type: 'expense' }, total: exp });
  }

  return {
    totalIncome,
    totalExpense,
    balance: totalIncome - totalExpense,
    monthlyIncome,
    monthlyExpense,
    monthlySavings: monthlyIncome - monthlyExpense,
    categoryBreakdown,
    monthlyTrend,
    paymentMethods: [],
    recentTransactions: ALL_TRANSACTIONS.slice(0, 5),
  };
};

export const getDemoTransactions = (page = 1, limit = 20, filters = {}) => {
  let filtered = [...ALL_TRANSACTIONS];
  if (filters.type) filtered = filtered.filter(t => t.type === filters.type);
  if (filters.category) filtered = filtered.filter(t => t.category === filters.category);
  if (filters.startDate) filtered = filtered.filter(t => new Date(t.date) >= new Date(filters.startDate));
  if (filters.endDate) filtered = filtered.filter(t => new Date(t.date) <= new Date(filters.endDate));

  const total = filtered.length;
  const start = (page - 1) * limit;
  const transactions = filtered.slice(start, start + limit);

  return {
    transactions,
    page,
    pages: Math.ceil(total / limit),
    total,
  };
};

export const getDemoBudgets = () => {
  const startOfMonth = new Date(currentYear, currentMonth, 1);
  const endOfMonth = new Date(currentYear, currentMonth + 1, 0, 23, 59, 59);
  const thisMonthExpenses = ALL_TRANSACTIONS.filter(t => {
    const d = new Date(t.date);
    return t.type === 'expense' && d >= startOfMonth && d <= endOfMonth;
  });

  const budgetLimits = {
    food: 5000, rent: 20000, utilities: 3000, transport: 3000,
    shopping: 6000, entertainment: 3000, healthcare: 5000,
    subscriptions: 2000,
  };

  return Object.entries(budgetLimits).map(([category, limit], i) => {
    const spent = thisMonthExpenses.filter(t => t.category === category).reduce((s, t) => s + t.amount, 0);
    return {
      _id: `budget_${i}`,
      user: 'demo_user_001',
      category,
      limit,
      month: currentMonth + 1,
      year: currentYear,
      spent,
      remaining: limit - spent,
      percentage: Math.round((spent / limit) * 100),
      isOverBudget: spent > limit,
    };
  });
};

export const getDemoBudgetAlerts = () => {
  const budgets = getDemoBudgets();
  const alerts = [];
  budgets.forEach(b => {
    if (b.percentage >= 100) {
      alerts.push({
        type: 'danger',
        category: b.category,
        message: `You've exceeded your ${b.category} budget by ₹${Math.abs(b.remaining).toLocaleString()}!`,
        percentage: b.percentage,
        spent: b.spent,
        limit: b.limit,
      });
    } else if (b.percentage >= 80) {
      alerts.push({
        type: 'warning',
        category: b.category,
        message: `You've used ${b.percentage}% of your ${b.category} budget. ₹${b.remaining.toLocaleString()} remaining.`,
        percentage: b.percentage,
        spent: b.spent,
        limit: b.limit,
      });
    }
  });
  return alerts;
};

export const getDemoInsights = () => {
  const startOfCurrentMonth = new Date(currentYear, currentMonth, 1);
  const endOfCurrentMonth = new Date(currentYear, currentMonth + 1, 0, 23, 59, 59);
  const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;
  const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;
  const startOfPrevMonth = new Date(prevYear, prevMonth, 1);
  const endOfPrevMonth = new Date(prevYear, prevMonth + 1, 0, 23, 59, 59);

  const currentTxns = ALL_TRANSACTIONS.filter(t => {
    const d = new Date(t.date);
    return d >= startOfCurrentMonth && d <= endOfCurrentMonth;
  });
  const prevTxns = ALL_TRANSACTIONS.filter(t => {
    const d = new Date(t.date);
    return d >= startOfPrevMonth && d <= endOfPrevMonth;
  });

  const currInc = currentTxns.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const currExp = currentTxns.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const prevInc = prevTxns.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const prevExp = prevTxns.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  const insights = [];

  // Category comparisons
  const currCats = {};
  const prevCats = {};
  currentTxns.filter(t => t.type === 'expense').forEach(t => { currCats[t.category] = (currCats[t.category] || 0) + t.amount; });
  prevTxns.filter(t => t.type === 'expense').forEach(t => { prevCats[t.category] = (prevCats[t.category] || 0) + t.amount; });

  Object.keys(currCats).forEach(cat => {
    if (prevCats[cat]) {
      const change = ((currCats[cat] - prevCats[cat]) / prevCats[cat]) * 100;
      if (change > 20) {
        insights.push({
          type: 'warning', icon: '📈',
          message: `You spent ${Math.round(change)}% more on ${cat.replace('_', ' ')} this month compared to last month.`,
          category: cat, change: Math.round(change),
        });
      } else if (change < -20) {
        insights.push({
          type: 'success', icon: '📉',
          message: `Great job! You reduced ${cat.replace('_', ' ')} spending by ${Math.abs(Math.round(change))}% this month.`,
          category: cat, change: Math.round(change),
        });
      }
    }
  });

  // Top spending
  if (Object.keys(currCats).length > 0) {
    const topCat = Object.entries(currCats).sort((a, b) => b[1] - a[1])[0];
    const pct = Math.round((topCat[1] / currExp) * 100);
    insights.push({
      type: 'info', icon: '🏷️',
      message: `${topCat[0].replace('_', ' ')} is your top expense, accounting for ${pct}% of total spending.`,
    });
  }

  // Savings rate
  if (currInc > 0) {
    const savingsRate = Math.round(((currInc - currExp) / currInc) * 100);
    if (savingsRate < 10) {
      insights.push({ type: 'danger', icon: '⚠️', message: `Your savings rate is only ${savingsRate}%. Experts recommend at least 20%.` });
    } else if (savingsRate >= 30) {
      insights.push({ type: 'success', icon: '🌟', message: `Excellent! You're saving ${savingsRate}% of your income — well above the recommended 20%.` });
    } else {
      insights.push({ type: 'info', icon: '💰', message: `Your savings rate is ${savingsRate}% this month.` });
    }
  }

  return {
    insights,
    summary: {
      currentMonthIncome: currInc,
      currentMonthExpense: currExp,
      currentMonthSavings: currInc - currExp,
      previousMonthIncome: prevInc,
      previousMonthExpense: prevExp,
      previousMonthSavings: prevInc - prevExp,
    },
  };
};

export const getDemoReport = (month, year) => {
  const s = new Date(year, month - 1, 1);
  const e = new Date(year, month, 0, 23, 59, 59);
  const txns = ALL_TRANSACTIONS.filter(t => {
    const d = new Date(t.date);
    return d >= s && d <= e;
  }).sort((a, b) => new Date(b.date) - new Date(a.date));

  const income = txns.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expenses = txns.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  const categoryBreakdown = {};
  txns.filter(t => t.type === 'expense').forEach(t => {
    categoryBreakdown[t.category] = (categoryBreakdown[t.category] || 0) + t.amount;
  });

  const months = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];

  return {
    title: `${months[month - 1]} ${year} Financial Report`,
    period: { month, year },
    summary: {
      totalIncome: income,
      totalExpenses: expenses,
      savings: income - expenses,
      savingsRate: income > 0 ? Math.round(((income - expenses) / income) * 100) : 0,
    },
    categoryBreakdown,
    transactions: txns,
    transactionCount: txns.length,
  };
};
