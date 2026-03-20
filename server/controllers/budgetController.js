const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');

// @desc    Get budgets for current month
// @route   GET /api/budgets
exports.getBudgets = async (req, res) => {
  try {
    const now = new Date();
    const month = req.query.month || now.getMonth() + 1;
    const year = req.query.year || now.getFullYear();

    const budgets = await Budget.find({
      user: req.user._id,
      month: parseInt(month),
      year: parseInt(year),
    });

    // Get spending for each budget category
    const startOfMonth = new Date(year, month - 1, 1);
    const endOfMonth = new Date(year, month, 0, 23, 59, 59);

    const spending = await Transaction.aggregate([
      {
        $match: {
          user: req.user._id,
          type: 'expense',
          date: { $gte: startOfMonth, $lte: endOfMonth },
        },
      },
      {
        $group: {
          _id: '$category',
          spent: { $sum: '$amount' },
        },
      },
    ]);

    const budgetsWithSpending = budgets.map(budget => {
      const categorySpending = spending.find(s => s._id === budget.category);
      const spent = categorySpending ? categorySpending.spent : 0;
      return {
        ...budget.toObject(),
        spent,
        remaining: budget.limit - spent,
        percentage: Math.round((spent / budget.limit) * 100),
        isOverBudget: spent > budget.limit,
      };
    });

    res.json(budgetsWithSpending);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create or update budget
// @route   POST /api/budgets
exports.setBudget = async (req, res) => {
  try {
    const { category, limit, month, year } = req.body;
    const now = new Date();

    const budgetData = {
      user: req.user._id,
      category,
      limit,
      month: month || now.getMonth() + 1,
      year: year || now.getFullYear(),
    };

    // Upsert: update if exists, create if not
    const budget = await Budget.findOneAndUpdate(
      {
        user: req.user._id,
        category,
        month: budgetData.month,
        year: budgetData.year,
      },
      budgetData,
      { upsert: true, new: true, runValidators: true }
    );

    res.status(201).json(budget);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete budget
// @route   DELETE /api/budgets/:id
exports.deleteBudget = async (req, res) => {
  try {
    const budget = await Budget.findById(req.params.id);

    if (!budget) {
      return res.status(404).json({ message: 'Budget not found' });
    }

    if (budget.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await Budget.findByIdAndDelete(req.params.id);
    res.json({ message: 'Budget removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get budget alerts
// @route   GET /api/budgets/alerts
exports.getAlerts = async (req, res) => {
  try {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    const budgets = await Budget.find({
      user: req.user._id,
      month,
      year,
    });

    const startOfMonth = new Date(year, month - 1, 1);
    const endOfMonth = new Date(year, month, 0, 23, 59, 59);

    const spending = await Transaction.aggregate([
      {
        $match: {
          user: req.user._id,
          type: 'expense',
          date: { $gte: startOfMonth, $lte: endOfMonth },
        },
      },
      {
        $group: {
          _id: '$category',
          spent: { $sum: '$amount' },
        },
      },
    ]);

    const alerts = [];

    budgets.forEach(budget => {
      const categorySpending = spending.find(s => s._id === budget.category);
      const spent = categorySpending ? categorySpending.spent : 0;
      const percentage = Math.round((spent / budget.limit) * 100);

      if (percentage >= 100) {
        alerts.push({
          type: 'danger',
          category: budget.category,
          message: `You've exceeded your ${budget.category} budget by ₹${(spent - budget.limit).toLocaleString()}!`,
          percentage,
          spent,
          limit: budget.limit,
        });
      } else if (percentage >= 80) {
        alerts.push({
          type: 'warning',
          category: budget.category,
          message: `You've used ${percentage}% of your ${budget.category} budget. ₹${(budget.limit - spent).toLocaleString()} remaining.`,
          percentage,
          spent,
          limit: budget.limit,
        });
      }
    });

    res.json(alerts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
