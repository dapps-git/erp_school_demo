const express = require('express');
const router = express.Router();
const {
  getSalaries,
  createSalary,
  updateSalary,
  deleteSalary,
} = require('../controllers/salaryController');
const { protect, adminOnly } = require('../middlewares/auth');

router.get('/', protect, getSalaries);
router.post('/', protect, adminOnly, createSalary);
router.put('/:id', protect, adminOnly, updateSalary);
router.delete('/:id', protect, adminOnly, deleteSalary);

module.exports = router;
