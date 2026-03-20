const express = require('express');
const router = express.Router();
const { getBudgets, setBudget, deleteBudget, getAlerts } = require('../controllers/budgetController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/alerts', getAlerts);
router.route('/').get(getBudgets).post(setBudget);
router.route('/:id').delete(deleteBudget);

module.exports = router;
