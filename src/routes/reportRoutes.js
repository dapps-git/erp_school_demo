const express = require('express');
const router = express.Router();
const { getReport } = require('../controllers/reportController');
const { protect } = require('../middlewares/auth');

router.get('/:type', protect, getReport);

module.exports = router;
