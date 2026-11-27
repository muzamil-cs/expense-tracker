const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { generateReport } = require('../controllers/reportController');

// GET - Generate PDF Report
router.get('/generate', protect, generateReport);

module.exports = router;