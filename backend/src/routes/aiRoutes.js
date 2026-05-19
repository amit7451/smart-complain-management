const express = require('express');
const router = express.Router();
const { analyzeComplaint, batchAnalyze } = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

router.post('/analyze', protect, analyzeComplaint);
router.post('/batch-analyze', protect, batchAnalyze);

module.exports = router;