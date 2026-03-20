/**
 * Seed script - Run with: node database/seedData.js
 * Seeds the database with sample transactions for testing.
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config({ path: './.env' });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/finance-dashboard';

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  currency: { type: String, default: '₹' },
  createdAt: { type: Date, default: Date.now },
});

const transactionSchema = new mongoose.Schema({
  user: mongoose.Schema.Types.ObjectId,
  type: String,
  amount: Number,
  category: String,
  description: String,
  date: Date,
  paymentMethod: String,
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
const Transaction = mongoose.model('Transaction', transactionSchema);

const categories = {
  income: ['salary', 'freelance', 'investments', 'business'],
  expense: ['food', 'rent', 'utilities', 'transport', 'travel', 'shopping', 'entertainment', 'healthcare', 'education', 'subscriptions'],
};

const paymentMethods = ['cash', 'credit_card', 'debit_card', 'upi', 'bank_transfer', 'wallet'];

const descriptions = {
  food: ['Lunch at restaurant', 'Grocery shopping', 'Coffee', 'Dinner with friends', 'Swiggy order'],
  rent: ['Monthly rent', 'Maintenance charges'],
  utilities: ['Electricity bill', 'Water bill', 'Internet bill', 'Gas bill'],
  transport: ['Uber ride', 'Fuel', 'Metro card recharge', 'Auto fare'],
  travel: ['Weekend trip', 'Hotel booking', 'Flight tickets'],
  shopping: ['Clothes', 'Electronics', 'Home décor', 'Amazon order'],
  entertainment: ['Movie tickets', 'Netflix subscription', 'Concert tickets', 'Gaming'],
  healthcare: ['Doctor visit', 'Medicines', 'Lab tests'],
  education: ['Online course', 'Books', 'Exam fees'],
  subscriptions: ['Spotify', 'YouTube Premium', 'Cloud storage'],
  salary: ['Monthly salary'],
  freelance: ['Web development project', 'Design work', 'Consulting'],
  investments: ['Dividend income', 'Interest earned'],
  business: ['Business revenue'],
};

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Transaction.deleteMany({});

    // Create demo user
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash('demo123', salt);

    const user = await User.create({
      name: 'Demo User',
      email: 'demo@financeflow.com',
      password: hashedPassword,
    });

    console.log('✅ Created demo user: demo@financeflow.com / demo123');

    // Generate transactions for last 6 months
    const transactions = [];
    const now = new Date();

    for (let m = 5; m >= 0; m--) {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - m, 1);

      // Income transactions
      transactions.push({
        user: user._id,
        type: 'income',
        amount: rand(40000, 60000),
        category: 'salary',
        description: 'Monthly salary',
        date: new Date(monthDate.getFullYear(), monthDate.getMonth(), rand(1, 5)),
        paymentMethod: 'bank_transfer',
      });

      if (Math.random() > 0.5) {
        const cat = categories.income[rand(1, 3)];
        transactions.push({
          user: user._id,
          type: 'income',
          amount: rand(5000, 25000),
          category: cat,
          description: descriptions[cat][rand(0, descriptions[cat].length - 1)],
          date: new Date(monthDate.getFullYear(), monthDate.getMonth(), rand(5, 28)),
          paymentMethod: paymentMethods[rand(0, 5)],
        });
      }

      // Expense transactions (8-15 per month)
      const numExpenses = rand(8, 15);
      for (let e = 0; e < numExpenses; e++) {
        const cat = categories.expense[rand(0, categories.expense.length - 1)];
        const amounts = {
          food: [200, 3000], rent: [8000, 20000], utilities: [500, 3000],
          transport: [100, 2000], travel: [2000, 15000], shopping: [500, 8000],
          entertainment: [200, 3000], healthcare: [300, 5000], education: [500, 5000],
          subscriptions: [100, 1500],
        };
        const [min, max] = amounts[cat] || [100, 5000];
        transactions.push({
          user: user._id,
          type: 'expense',
          amount: rand(min, max),
          category: cat,
          description: descriptions[cat][rand(0, descriptions[cat].length - 1)],
          date: new Date(monthDate.getFullYear(), monthDate.getMonth(), rand(1, 28)),
          paymentMethod: paymentMethods[rand(0, 5)],
        });
      }
    }

    await Transaction.insertMany(transactions);
    console.log(`✅ Inserted ${transactions.length} sample transactions`);

    await mongoose.disconnect();
    console.log('✅ Seed complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
}

seed();
