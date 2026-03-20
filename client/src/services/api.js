import {
  DEMO_USER,
  getDemoSummary,
  getDemoTransactions,
  getDemoBudgets,
  getDemoBudgetAlerts,
  getDemoInsights,
  getDemoReport,
} from '../utils/demoData';

/**
 * Local-first API layer.
 * All data lives in-memory and localStorage — no backend needed.
 * Swap this out for real Axios calls when you deploy with MongoDB.
 */

// ---------- Persistence helpers (localStorage) ----------
const STORAGE_KEYS = {
  user: 'financeUser',
  users: 'financeUsers',
  transactions: 'financeTransactions',
  budgets: 'financeBudgets',
};

const loadJSON = (key, fallback = null) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
};

const saveJSON = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

// Initialize demo transactions on first load
const initTransactions = () => {
  let txns = loadJSON(STORAGE_KEYS.transactions);
  if (!txns || txns.length === 0) {
    const demo = getDemoTransactions(1, 9999);
    txns = demo.transactions;
    saveJSON(STORAGE_KEYS.transactions, txns);
  }
  return txns;
};

// Initialize demo budgets
const initBudgets = () => {
  let budgets = loadJSON(STORAGE_KEYS.budgets);
  if (!budgets || budgets.length === 0) {
    budgets = getDemoBudgets().map(b => ({
      _id: b._id,
      category: b.category,
      limit: b.limit,
      month: b.month,
      year: b.year,
    }));
    saveJSON(STORAGE_KEYS.budgets, budgets);
  }
  return budgets;
};

// Run init
initTransactions();
initBudgets();

// ---------- Helpers ----------
let idCounter = Date.now();
const genId = () => `local_${idCounter++}`;

const delay = (ms = 150) => new Promise(r => setTimeout(r, ms)); // simulate network

// ---------- Auth ----------
export const registerUser = async ({ name, email, password }) => {
  await delay();
  const users = loadJSON(STORAGE_KEYS.users, []);
  if (users.find(u => u.email === email)) {
    throw { response: { data: { message: 'User already exists' } } };
  }
  const user = {
    _id: genId(),
    name,
    email,
    currency: '₹',
    token: 'local_token_' + genId(),
    password, // In real app this would be hashed
  };
  users.push(user);
  saveJSON(STORAGE_KEYS.users, users);
  const { password: _, ...safe } = user;
  return { data: safe };
};

export const loginUser = async ({ email, password }) => {
  await delay();
  const users = loadJSON(STORAGE_KEYS.users, []);
  const user = users.find(u => u.email === email);
  if (!user || user.password !== password) {
    throw { response: { data: { message: 'Invalid email or password' } } };
  }
  const { password: _, ...safe } = user;
  return { data: safe };
};

export const getProfile = async () => {
  await delay();
  const user = loadJSON(STORAGE_KEYS.user);
  if (!user) throw { response: { status: 401 } };
  return { data: user };
};

export const updateProfile = async (data) => {
  await delay();
  const user = loadJSON(STORAGE_KEYS.user);
  const updated = { ...user, ...data };
  saveJSON(STORAGE_KEYS.user, updated);
  return { data: updated };
};

// ---------- Transactions ----------
const getAllTransactions = () => loadJSON(STORAGE_KEYS.transactions, []);
const saveAllTransactions = (txns) => saveJSON(STORAGE_KEYS.transactions, txns);

export const getTransactions = async ({ params } = {}) => {
  await delay();
  let txns = getAllTransactions().sort((a, b) => new Date(b.date) - new Date(a.date));
  const p = params || {};

  if (p.type) txns = txns.filter(t => t.type === p.type);
  if (p.category) txns = txns.filter(t => t.category === p.category);
  if (p.startDate) txns = txns.filter(t => new Date(t.date) >= new Date(p.startDate));
  if (p.endDate) txns = txns.filter(t => new Date(t.date) <= new Date(p.endDate));

  const page = parseInt(p.page) || 1;
  const limit = parseInt(p.limit) || 20;
  const total = txns.length;
  const start = (page - 1) * limit;

  return {
    data: {
      transactions: txns.slice(start, start + limit),
      page,
      pages: Math.ceil(total / limit),
      total,
    },
  };
};

export const addTransaction = async (data) => {
  await delay();
  const txn = {
    _id: genId(),
    user: 'local_user',
    ...data,
    date: data.date || new Date().toISOString(),
    createdAt: new Date().toISOString(),
  };
  const txns = getAllTransactions();
  txns.unshift(txn);
  saveAllTransactions(txns);
  return { data: txn };
};

export const updateTransaction = async (id, data) => {
  await delay();
  const txns = getAllTransactions();
  const idx = txns.findIndex(t => t._id === id);
  if (idx === -1) throw { response: { data: { message: 'Transaction not found' } } };
  txns[idx] = { ...txns[idx], ...data };
  saveAllTransactions(txns);
  return { data: txns[idx] };
};

export const deleteTransaction = async (id) => {
  await delay();
  const txns = getAllTransactions().filter(t => t._id !== id);
  saveAllTransactions(txns);
  return { data: { message: 'Deleted' } };
};

export const getSummary = async () => {
  await delay();
  const txns = getAllTransactions();
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const startOfMonth = new Date(currentYear, currentMonth, 1);
  const endOfMonth = new Date(currentYear, currentMonth + 1, 0, 23, 59, 59);

  const totalIncome = txns.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = txns.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  const thisMonth = txns.filter(t => {
    const d = new Date(t.date);
    return d >= startOfMonth && d <= endOfMonth;
  });

  const monthlyIncome = thisMonth.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const monthlyExpense = thisMonth.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  // Category breakdown
  const catMap = {};
  thisMonth.filter(t => t.type === 'expense').forEach(t => {
    catMap[t.category] = (catMap[t.category] || 0) + t.amount;
  });
  const categoryBreakdown = Object.entries(catMap)
    .map(([_id, total]) => ({ _id, total }))
    .sort((a, b) => b.total - a.total);

  // Monthly trend (last 6 months)
  const monthlyTrend = [];
  for (let m = 5; m >= 0; m--) {
    const s = new Date(currentYear, currentMonth - m, 1);
    const e = new Date(currentYear, currentMonth - m + 1, 0, 23, 59, 59);
    const mTxns = txns.filter(t => {
      const d = new Date(t.date);
      return d >= s && d <= e;
    });
    const inc = mTxns.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const exp = mTxns.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    if (inc > 0) monthlyTrend.push({ _id: { month: s.getMonth() + 1, year: s.getFullYear(), type: 'income' }, total: inc });
    if (exp > 0) monthlyTrend.push({ _id: { month: s.getMonth() + 1, year: s.getFullYear(), type: 'expense' }, total: exp });
  }

  return {
    data: {
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
      monthlyIncome,
      monthlyExpense,
      monthlySavings: monthlyIncome - monthlyExpense,
      categoryBreakdown,
      monthlyTrend,
      paymentMethods: [],
      recentTransactions: txns.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5),
    },
  };
};

// ---------- Budgets ----------
const getAllBudgets = () => loadJSON(STORAGE_KEYS.budgets, []);
const saveAllBudgets = (b) => saveJSON(STORAGE_KEYS.budgets, b);

export const getBudgets = async ({ params } = {}) => {
  await delay();
  const p = params || {};
  const now = new Date();
  const month = parseInt(p.month) || now.getMonth() + 1;
  const year = parseInt(p.year) || now.getFullYear();

  const budgets = getAllBudgets().filter(b => b.month === month && b.year === year);
  const txns = getAllTransactions();

  const startOfMonth = new Date(year, month - 1, 1);
  const endOfMonth = new Date(year, month, 0, 23, 59, 59);
  const monthExpenses = txns.filter(t => {
    const d = new Date(t.date);
    return t.type === 'expense' && d >= startOfMonth && d <= endOfMonth;
  });

  const result = budgets.map(budget => {
    const spent = monthExpenses.filter(t => t.category === budget.category).reduce((s, t) => s + t.amount, 0);
    return {
      ...budget,
      spent,
      remaining: budget.limit - spent,
      percentage: Math.round((spent / budget.limit) * 100),
      isOverBudget: spent > budget.limit,
    };
  });

  return { data: result };
};

export const setBudget = async (data) => {
  await delay();
  const now = new Date();
  const budgets = getAllBudgets();
  const month = data.month || now.getMonth() + 1;
  const year = data.year || now.getFullYear();

  const existingIdx = budgets.findIndex(
    b => b.category === data.category && b.month === month && b.year === year
  );

  const budget = {
    _id: existingIdx >= 0 ? budgets[existingIdx]._id : genId(),
    category: data.category,
    limit: data.limit,
    month,
    year,
  };

  if (existingIdx >= 0) {
    budgets[existingIdx] = budget;
  } else {
    budgets.push(budget);
  }

  saveAllBudgets(budgets);
  return { data: budget };
};

export const deleteBudget = async (id) => {
  await delay();
  const budgets = getAllBudgets().filter(b => b._id !== id);
  saveAllBudgets(budgets);
  return { data: { message: 'Deleted' } };
};

export const getBudgetAlerts = async () => {
  await delay();
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();
  const { data: budgets } = await getBudgets({ params: { month, year } });

  const alerts = [];
  budgets.forEach(b => {
    if (b.percentage >= 100) {
      alerts.push({
        type: 'danger',
        category: b.category,
        message: `You've exceeded your ${b.category.replace('_', ' ')} budget by ₹${Math.abs(b.remaining).toLocaleString()}!`,
        percentage: b.percentage, spent: b.spent, limit: b.limit,
      });
    } else if (b.percentage >= 80) {
      alerts.push({
        type: 'warning',
        category: b.category,
        message: `You've used ${b.percentage}% of your ${b.category.replace('_', ' ')} budget. ₹${b.remaining.toLocaleString()} remaining.`,
        percentage: b.percentage, spent: b.spent, limit: b.limit,
      });
    }
  });
  return { data: alerts };
};

// ---------- Reports & Insights ----------
export const getInsights = async () => {
  await delay();
  const txns = getAllTransactions();
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;
  const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;

  const startCurrent = new Date(currentYear, currentMonth, 1);
  const endCurrent = new Date(currentYear, currentMonth + 1, 0, 23, 59, 59);
  const startPrev = new Date(prevYear, prevMonth, 1);
  const endPrev = new Date(prevYear, prevMonth + 1, 0, 23, 59, 59);

  const currentTxns = txns.filter(t => { const d = new Date(t.date); return d >= startCurrent && d <= endCurrent; });
  const prevTxns = txns.filter(t => { const d = new Date(t.date); return d >= startPrev && d <= endPrev; });

  const currInc = currentTxns.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const currExp = currentTxns.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const prevInc = prevTxns.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const prevExp = prevTxns.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  // Category comparisons
  const currCats = {};
  const prevCats = {};
  currentTxns.filter(t => t.type === 'expense').forEach(t => { currCats[t.category] = (currCats[t.category] || 0) + t.amount; });
  prevTxns.filter(t => t.type === 'expense').forEach(t => { prevCats[t.category] = (prevCats[t.category] || 0) + t.amount; });

  const insights = [];

  Object.keys(currCats).forEach(cat => {
    if (prevCats[cat]) {
      const change = ((currCats[cat] - prevCats[cat]) / prevCats[cat]) * 100;
      if (change > 20) {
        insights.push({ type: 'warning', icon: '📈', message: `You spent ${Math.round(change)}% more on ${cat.replace('_', ' ')} this month compared to last month.`, category: cat, change: Math.round(change) });
      } else if (change < -20) {
        insights.push({ type: 'success', icon: '📉', message: `Great job! You reduced ${cat.replace('_', ' ')} spending by ${Math.abs(Math.round(change))}% this month.`, category: cat, change: Math.round(change) });
      }
    }
  });

  if (Object.keys(currCats).length > 0) {
    const topCat = Object.entries(currCats).sort((a, b) => b[1] - a[1])[0];
    const pct = currExp > 0 ? Math.round((topCat[1] / currExp) * 100) : 0;
    insights.push({ type: 'info', icon: '🏷️', message: `${topCat[0].replace('_', ' ')} is your top expense, accounting for ${pct}% of total spending.` });
  }

  if (currInc > 0) {
    const savingsRate = Math.round(((currInc - currExp) / currInc) * 100);
    if (savingsRate < 10) insights.push({ type: 'danger', icon: '⚠️', message: `Your savings rate is only ${savingsRate}%. Experts recommend at least 20%.` });
    else if (savingsRate >= 30) insights.push({ type: 'success', icon: '🌟', message: `Excellent! You're saving ${savingsRate}% of your income — well above the recommended 20%.` });
    else insights.push({ type: 'info', icon: '💰', message: `Your savings rate is ${savingsRate}% this month.` });
  }

  return {
    data: {
      insights,
      summary: {
        currentMonthIncome: currInc, currentMonthExpense: currExp, currentMonthSavings: currInc - currExp,
        previousMonthIncome: prevInc, previousMonthExpense: prevExp, previousMonthSavings: prevInc - prevExp,
      },
    },
  };
};

export const generateReport = async ({ params } = {}) => {
  await delay();
  const p = params || {};
  const now = new Date();
  const month = parseInt(p.month) || now.getMonth() + 1;
  const year = parseInt(p.year) || now.getFullYear();

  const txns = getAllTransactions();
  const s = new Date(year, month - 1, 1);
  const e = new Date(year, month, 0, 23, 59, 59);
  const filtered = txns.filter(t => { const d = new Date(t.date); return d >= s && d <= e; })
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const income = filtered.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expenses = filtered.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  const categoryBreakdown = {};
  filtered.filter(t => t.type === 'expense').forEach(t => {
    categoryBreakdown[t.category] = (categoryBreakdown[t.category] || 0) + t.amount;
  });

  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  return {
    data: {
      title: `${months[month - 1]} ${year} Financial Report`,
      period: { month, year },
      summary: {
        totalIncome: income, totalExpenses: expenses,
        savings: income - expenses,
        savingsRate: income > 0 ? Math.round(((income - expenses) / income) * 100) : 0,
      },
      categoryBreakdown,
      transactions: filtered,
      transactionCount: filtered.length,
    },
  };
};

export default {};
