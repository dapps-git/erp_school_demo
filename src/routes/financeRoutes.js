const express = require('express');
const router = express.Router();
const {
  getIncomes,
  createIncome,
  updateIncome,
  deleteIncome,
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
  getFinancialSummary,
} = require('../controllers/financeController');
const { protect, adminOnly } = require('../middlewares/auth');

// Income
router.get('/income', protect, getIncomes);
router.post('/income', protect, adminOnly, createIncome);
router.put('/income/:id', protect, adminOnly, updateIncome);
router.delete('/income/:id', protect, adminOnly, deleteIncome);

// Expense
router.get('/expense', protect, getExpenses);
router.post('/expense', protect, adminOnly, createExpense);
router.put('/expense/:id', protect, adminOnly, updateExpense);
router.delete('/expense/:id', protect, adminOnly, deleteExpense);

// Summary
router.get('/summary', protect, getFinancialSummary);

module.exports = router;
