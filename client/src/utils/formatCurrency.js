export const formatCurrency = (amount, currency = '₹') => {
  if (amount === undefined || amount === null) return `${currency}0`;
  const num = Number(amount);
  if (isNaN(num)) return `${currency}0`;
  
  if (Math.abs(num) >= 10000000) {
    return `${currency}${(num / 10000000).toFixed(2)}Cr`;
  }
  if (Math.abs(num) >= 100000) {
    return `${currency}${(num / 100000).toFixed(2)}L`;
  }
  
  return `${currency}${num.toLocaleString('en-IN')}`;
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const formatDateShort = (date) => {
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
};

export const getCategoryIcon = (category) => {
  const icons = {
    salary: '💼',
    freelance: '💻',
    investments: '📈',
    business: '🏢',
    other_income: '💰',
    food: '🍔',
    rent: '🏠',
    utilities: '💡',
    transport: '🚗',
    travel: '✈️',
    shopping: '🛍️',
    entertainment: '🎬',
    healthcare: '🏥',
    education: '📚',
    subscriptions: '📱',
    other_expense: '📋',
  };
  return icons[category] || '📌';
};

export const getCategoryLabel = (category) => {
  return category?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) || category;
};

export const getMonthName = (month) => {
  const months = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  return months[month - 1] || '';
};

export const EXPENSE_CATEGORIES = [
  'food', 'rent', 'utilities', 'transport', 'travel',
  'shopping', 'entertainment', 'healthcare', 'education',
  'subscriptions', 'other_expense',
];

export const INCOME_CATEGORIES = [
  'salary', 'freelance', 'investments', 'business', 'other_income',
];

export const PAYMENT_METHODS = [
  { value: 'cash', label: 'Cash' },
  { value: 'credit_card', label: 'Credit Card' },
  { value: 'debit_card', label: 'Debit Card' },
  { value: 'upi', label: 'UPI' },
  { value: 'bank_transfer', label: 'Bank Transfer' },
  { value: 'wallet', label: 'Wallet' },
];

export const CHART_COLORS = [
  '#6c5ce7', '#a29bfe', '#74b9ff', '#00e676', '#ffab40',
  '#ff5252', '#18ffff', '#ff6e40', '#7c4dff', '#64ffda',
  '#ffd54f', '#e040fb',
];
