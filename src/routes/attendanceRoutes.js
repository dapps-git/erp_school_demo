const express = require('express');
const router = express.Router();
const {
  getAttendanceSheet,
  saveAttendance,
  getAttendanceHistory,
} = require('../controllers/attendanceController');
const { protect } = require('../middlewares/auth');

router.get('/sheet', protect, getAttendanceSheet);
router.post('/save', protect, saveAttendance);
router.get('/history', protect, getAttendanceHistory);

module.exports = router;
