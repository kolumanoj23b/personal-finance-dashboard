import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
  BarChart, Bar, LineChart, Line
} from 'recharts';
import { formatCurrency, getMonthName, getCategoryLabel, CHART_COLORS } from '../utils/formatCurrency';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <p className="label">{label}</p>
      {payload.map((entry, i) => (
        <p key={i} className="value" style={{ color: entry.color }}>
          {entry.name}: {formatCurrency(entry.value)}
        </p>
      ))}
    </div>
  );
};

// Monthly Income vs Expense Area Chart
export const MonthlyChart = ({ data = [] }) => {
  const chartData = [];
  const months = {};

  data.forEach(item => {
    const key = `${item._id.year}-${item._id.month}`;
    if (!months[key]) {
      months[key] = { name: getMonthName(item._id.month), income: 0, expense: 0 };
    }
    if (item._id.type === 'income') months[key].income = item.total;
    if (item._id.type === 'expense') months[key].expense = item.total;
  });

  Object.keys(months).sort().forEach(key => chartData.push(months[key]));

  // Add empty months if no data
  if (chartData.length === 0) {
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      chartData.push({ name: getMonthName(d.getMonth() + 1), income: 0, expense: 0 });
    }
  }

  return (
    <div className="card chart-card animate-in animate-in-delay-2">
      <div className="card-header">
        <span className="card-title">📊 Income vs Expenses</span>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00e676" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#00e676" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ff5252" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#ff5252" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(108,92,231,0.1)" />
          <XAxis dataKey="name" stroke="#5e5e80" fontSize={12} />
          <YAxis stroke="#5e5e80" fontSize={12} tickFormatter={v => formatCurrency(v)} />
          <Tooltip content={<CustomTooltip />} />
          <Area type="monotone" dataKey="income" stroke="#00e676" strokeWidth={2.5}
            fill="url(#incomeGrad)" name="Income" />
          <Area type="monotone" dataKey="expense" stroke="#ff5252" strokeWidth={2.5}
            fill="url(#expenseGrad)" name="Expenses" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

// Category Pie Chart
export const CategoryChart = ({ data = [] }) => {
  const chartData = data.map(item => ({
    name: getCategoryLabel(item._id),
    value: item.total,
  }));

  if (chartData.length === 0) {
    return (
      <div className="card chart-card animate-in animate-in-delay-3">
        <div className="card-header">
          <span className="card-title">📊 Category Breakdown</span>
        </div>
        <div className="empty-state">
          <h3>No expense data</h3>
          <p>Start adding transactions to see your spending breakdown.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card chart-card animate-in animate-in-delay-3">
      <div className="card-header">
        <span className="card-title">📊 Category Breakdown</span>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={3}
            dataKey="value"
          >
            {chartData.map((entry, i) => (
              <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ fontSize: 12, color: '#9898b8' }}
            formatter={(value) => <span style={{ color: '#9898b8' }}>{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

// Savings Trend Line Chart
export const SavingsChart = ({ data = [] }) => {
  const chartData = [];
  const months = {};

  data.forEach(item => {
    const key = `${item._id.year}-${item._id.month}`;
    if (!months[key]) {
      months[key] = { name: getMonthName(item._id.month), income: 0, expense: 0 };
    }
    if (item._id.type === 'income') months[key].income = item.total;
    if (item._id.type === 'expense') months[key].expense = item.total;
  });

  Object.keys(months).sort().forEach(key => {
    chartData.push({
      ...months[key],
      savings: months[key].income - months[key].expense,
    });
  });

  if (chartData.length === 0) {
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      chartData.push({ name: getMonthName(d.getMonth() + 1), savings: 0 });
    }
  }

  return (
    <div className="card chart-card animate-in animate-in-delay-4">
      <div className="card-header">
        <span className="card-title">📈 Savings Trend</span>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={chartData}>
          <defs>
            <linearGradient id="savingsGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#18ffff" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#18ffff" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(108,92,231,0.1)" />
          <XAxis dataKey="name" stroke="#5e5e80" fontSize={12} />
          <YAxis stroke="#5e5e80" fontSize={12} tickFormatter={v => formatCurrency(v)} />
          <Tooltip content={<CustomTooltip />} />
          <Line type="monotone" dataKey="savings" stroke="#18ffff" strokeWidth={3}
            dot={{ fill: '#18ffff', r: 5 }} activeDot={{ r: 7 }} name="Savings" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

// Expense Bar Chart
export const ExpenseBarChart = ({ data = [] }) => {
  const chartData = data.map(item => ({
    name: getCategoryLabel(item._id),
    amount: item.total,
  }));

  return (
    <div className="card chart-card animate-in animate-in-delay-3">
      <div className="card-header">
        <span className="card-title">📊 Monthly Expenses by Category</span>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(108,92,231,0.1)" />
          <XAxis dataKey="name" stroke="#5e5e80" fontSize={11} angle={-30} textAnchor="end" height={60} />
          <YAxis stroke="#5e5e80" fontSize={12} tickFormatter={v => formatCurrency(v)} />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="amount" name="Amount" radius={[6, 6, 0, 0]}>
            {chartData.map((entry, i) => (
              <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
