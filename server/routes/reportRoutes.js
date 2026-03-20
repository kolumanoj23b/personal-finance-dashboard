const express = require('express');
const router = express.Router();
const { getInsights, generateReport } = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/insights', getInsights);
router.get('/generate', generateReport);

module.exports = router;
