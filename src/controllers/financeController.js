const Income = require('../models/Income');
const Expense = require('../models/Expense');
const Salary = require('../models/Salary');

// --- INCOMES ---
exports.getIncomes = async (req, res, next) => {
  try {
    const { category, paymentMethod, startDate, endDate, search } = req.query;
    const query = {};

    if (category) query.category = category;
    if (paymentMethod) query.paymentMethod = paymentMethod;

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate + 'T23:59:59.999Z');
    }

    if (search) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { title: searchRegex },
        { receivedFrom: searchRegex },
        { receiptNo: searchRegex },
        { description: searchRegex },
      ];
    }

    const incomes = await Income.find(query).sort({ date: -1 });
    const totalAmount = incomes.reduce((sum, item) => sum + item.amount, 0);

    res.json({ success: true, data: incomes, totalAmount });
  } catch (error) {
    next(error);
  }
};

exports.createIncome = async (req, res, next) => {
  try {
    const { title, category, amount, date, paymentMethod, receivedFrom, description, receiptNo, notes, studentId } = req.body;

    if (!title || amount === undefined || amount === null) {
      return res.status(400).json({ success: false, message: 'Title and valid amount are required' });
    }

    const income = await Income.create({
      title: title.trim(),
      category: category || 'Tuition Fee',
      amount: Number(amount),
      date: date ? new Date(date) : new Date(),
      paymentMethod: paymentMethod || 'Cash',
      receivedFrom: receivedFrom || '',
      studentId: studentId || undefined,
      description: description || '',
      receiptNo: receiptNo || `REC-${Date.now().toString().slice(-6)}`,
      notes: notes || '',
    });

    res.status(201).json({ success: true, message: 'Income recorded successfully', data: income });
  } catch (error) {
    next(error);
  }
};

exports.updateIncome = async (req, res, next) => {
  try {
    const income = await Income.findById(req.params.id);
    if (!income) return res.status(404).json({ success: false, message: 'Income record not found' });

    ['title', 'category', 'amount', 'date', 'paymentMethod', 'receivedFrom', 'description', 'receiptNo', 'notes'].forEach((k) => {
      if (req.body[k] !== undefined) {
        if (k === 'amount') income.amount = Number(req.body.amount);
        else if (k === 'date') income.date = new Date(req.body.date);
        else income[k] = req.body[k];
      }
    });

    await income.save();
    res.json({ success: true, message: 'Income updated successfully', data: income });
  } catch (error) {
    next(error);
  }
};

exports.deleteIncome = async (req, res, next) => {
  try {
    const income = await Income.findByIdAndDelete(req.params.id);
    if (!income) return res.status(404).json({ success: false, message: 'Income record not found' });
    res.json({ success: true, message: 'Income deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// --- EXPENSES ---
exports.getExpenses = async (req, res, next) => {
  try {
    const { category, paymentMethod, startDate, endDate, search } = req.query;
    const query = {};

    if (category) query.category = category;
    if (paymentMethod) query.paymentMethod = paymentMethod;

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate + 'T23:59:59.999Z');
    }

    if (search) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { title: searchRegex },
        { paidTo: searchRegex },
        { voucherNo: searchRegex },
        { description: searchRegex },
      ];
    }

    const expenses = await Expense.find(query).sort({ date: -1 });
    const totalAmount = expenses.reduce((sum, item) => sum + item.amount, 0);

    res.json({ success: true, data: expenses, totalAmount });
  } catch (error) {
    next(error);
  }
};

exports.createExpense = async (req, res, next) => {
  try {
    const { title, category, amount, date, paymentMethod, paidTo, description, voucherNo, notes } = req.body;

    if (!title || amount === undefined || amount === null) {
      return res.status(400).json({ success: false, message: 'Title and valid amount are required' });
    }

    const expense = await Expense.create({
      title: title.trim(),
      category: category || 'Office Expenses',
      amount: Number(amount),
      date: date ? new Date(date) : new Date(),
      paymentMethod: paymentMethod || 'Cash',
      paidTo: paidTo || '',
      description: description || '',
      voucherNo: voucherNo || `VOU-${Date.now().toString().slice(-6)}`,
      notes: notes || '',
    });

    res.status(201).json({ success: true, message: 'Expense recorded successfully', data: expense });
  } catch (error) {
    next(error);
  }
};

exports.updateExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) return res.status(404).json({ success: false, message: 'Expense record not found' });

    ['title', 'category', 'amount', 'date', 'paymentMethod', 'paidTo', 'description', 'voucherNo', 'notes'].forEach((k) => {
      if (req.body[k] !== undefined) {
        if (k === 'amount') expense.amount = Number(req.body.amount);
        else if (k === 'date') expense.date = new Date(req.body.date);
        else expense[k] = req.body[k];
      }
    });

    await expense.save();
    res.json({ success: true, message: 'Expense updated successfully', data: expense });
  } catch (error) {
    next(error);
  }
};

exports.deleteExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findByIdAndDelete(req.params.id);
    if (!expense) return res.status(404).json({ success: false, message: 'Expense record not found' });
    res.json({ success: true, message: 'Expense deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// --- FINANCIAL SUMMARY ---
exports.getFinancialSummary = async (req, res, next) => {
  try {
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    const currentMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    // All time totals
    const allIncomes = await Income.find();
    const allExpenses = await Expense.find();

    const totalIncome = allIncomes.reduce((acc, curr) => acc + curr.amount, 0);
    const totalExpenses = allExpenses.reduce((acc, curr) => acc + curr.amount, 0);
    const availableBalance = totalIncome - totalExpenses;

    // Current month totals
    const currentMonthIncomes = allIncomes.filter(
      (item) => new Date(item.date) >= currentMonthStart && new Date(item.date) <= currentMonthEnd
    );
    const currentMonthExpenses = allExpenses.filter(
      (item) => new Date(item.date) >= currentMonthStart && new Date(item.date) <= currentMonthEnd
    );

    const monthIncome = currentMonthIncomes.reduce((acc, curr) => acc + curr.amount, 0);
    const monthExpense = currentMonthExpenses.reduce((acc, curr) => acc + curr.amount, 0);

    // Current month salaries paid
    const currentMonthSalaries = await Salary.find({
      salaryMonth: currentMonthStr,
      paymentStatus: 'Paid',
    });
    const monthSalary = currentMonthSalaries.reduce((acc, curr) => acc + curr.netSalary, 0);

    // Category breakdown for Incomes
    const incomeByCategory = {};
    allIncomes.forEach((i) => {
      incomeByCategory[i.category] = (incomeByCategory[i.category] || 0) + i.amount;
    });

    // Category breakdown for Expenses
    const expenseByCategory = {};
    allExpenses.forEach((e) => {
      expenseByCategory[e.category] = (expenseByCategory[e.category] || 0) + e.amount;
    });

    // Monthly trend for last 6 months
    const monthlyTrend = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const mStart = new Date(d.getFullYear(), d.getMonth(), 1);
      const mEnd = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);
      const monthLabel = d.toLocaleString('default', { month: 'short', year: '2-digit' });

      const mInc = allIncomes
        .filter((item) => new Date(item.date) >= mStart && new Date(item.date) <= mEnd)
        .reduce((s, item) => s + item.amount, 0);

      const mExp = allExpenses
        .filter((item) => new Date(item.date) >= mStart && new Date(item.date) <= mEnd)
        .reduce((s, item) => s + item.amount, 0);

      monthlyTrend.push({
        month: monthLabel,
        income: mInc,
        expense: mExp,
        net: mInc - mExp,
      });
    }

    res.json({
      success: true,
      data: {
        totalIncome,
        totalExpenses,
        availableBalance,
        monthIncome,
        monthExpense,
        monthSalary,
        incomeByCategory,
        expenseByCategory,
        monthlyTrend,
      },
    });
  } catch (error) {
    next(error);
  }
};
