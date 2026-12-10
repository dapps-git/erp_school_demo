const Salary = require('../models/Salary');
const Staff = require('../models/Staff');
const Expense = require('../models/Expense');

// @desc    Get all salary payments with filter
// @route   GET /api/salaries
// @access  Private
exports.getSalaries = async (req, res, next) => {
  try {
    const { month, staffId, paymentStatus } = req.query;
    const query = {};

    if (month) query.salaryMonth = month;
    if (staffId) query.staffId = staffId;
    if (paymentStatus) query.paymentStatus = paymentStatus;

    const salaries = await Salary.find(query)
      .populate('staffId', 'name staffId designation department phone basicSalary')
      .sort({ salaryMonth: -1, paymentDate: -1 });

    res.json({ success: true, data: salaries });
  } catch (error) {
    next(error);
  }
};

// @desc    Add salary payment
// @route   POST /api/salaries
// @access  Private (Admin)
exports.createSalary = async (req, res, next) => {
  try {
    const {
      staffId,
      salaryMonth,
      basicSalary,
      bonus = 0,
      deduction = 0,
      otherAmount = 0,
      paymentDate,
      paymentMethod = 'Bank',
      paymentStatus = 'Paid',
      transactionRef,
      notes,
    } = req.body;

    if (!staffId || !salaryMonth) {
      return res.status(400).json({ success: false, message: 'Staff and Salary Month (YYYY-MM) are required' });
    }

    const staff = await Staff.findById(staffId);
    if (!staff) return res.status(404).json({ success: false, message: 'Staff member not found' });

    // Check if salary already paid for this month
    const existing = await Salary.findOne({ staffId, salaryMonth });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `Salary for ${staff.name} for month ${salaryMonth} has already been recorded`,
      });
    }

    const bSalary = Number(basicSalary) || staff.basicSalary || 0;
    const bBonus = Number(bonus) || 0;
    const bDeduction = Number(deduction) || 0;
    const bOther = Number(otherAmount) || 0;

    // Calculate: Net Salary = Basic Salary + Bonus + Other Amount - Deduction
    const netSalary = Math.max(0, bSalary + bBonus + bOther - bDeduction);

    const salary = await Salary.create({
      staffId,
      salaryMonth,
      basicSalary: bSalary,
      bonus: bBonus,
      deduction: bDeduction,
      otherAmount: bOther,
      netSalary,
      paymentDate: paymentDate ? new Date(paymentDate) : new Date(),
      paymentMethod,
      paymentStatus,
      transactionRef: transactionRef || '',
      notes: notes || '',
    });

    // Also create Expense record automatically if status is Paid for accounting synchrony
    if (paymentStatus === 'Paid') {
      await Expense.create({
        title: `Salary Payment - ${staff.name} (${salaryMonth})`,
        category: 'Staff Salary',
        amount: netSalary,
        date: salary.paymentDate,
        paymentMethod: paymentMethod === 'Online / UPI' ? 'Online / UPI' : paymentMethod,
        paidTo: `${staff.name} (${staff.staffId})`,
        description: `Monthly salary disbursement for ${salaryMonth}. Basic: ${bSalary}, Bonus: ${bBonus}, Deduction: ${bDeduction}`,
      });
    }

    const populated = await Salary.findById(salary._id).populate('staffId', 'name staffId designation department');
    res.status(201).json({ success: true, message: 'Salary recorded successfully', data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Update salary record
// @route   PUT /api/salaries/:id
// @access  Private (Admin)
exports.updateSalary = async (req, res, next) => {
  try {
    const salary = await Salary.findById(req.params.id);
    if (!salary) return res.status(404).json({ success: false, message: 'Salary record not found' });

    const bSalary = req.body.basicSalary !== undefined ? Number(req.body.basicSalary) : salary.basicSalary;
    const bBonus = req.body.bonus !== undefined ? Number(req.body.bonus) : salary.bonus;
    const bDeduction = req.body.deduction !== undefined ? Number(req.body.deduction) : salary.deduction;
    const bOther = req.body.otherAmount !== undefined ? Number(req.body.otherAmount) : salary.otherAmount;

    salary.basicSalary = bSalary;
    salary.bonus = bBonus;
    salary.deduction = bDeduction;
    salary.otherAmount = bOther;
    salary.netSalary = Math.max(0, bSalary + bBonus + bOther - bDeduction);

    if (req.body.paymentDate) salary.paymentDate = new Date(req.body.paymentDate);
    if (req.body.paymentMethod) salary.paymentMethod = req.body.paymentMethod;
    if (req.body.paymentStatus) salary.paymentStatus = req.body.paymentStatus;
    if (req.body.transactionRef !== undefined) salary.transactionRef = req.body.transactionRef;
    if (req.body.notes !== undefined) salary.notes = req.body.notes;

    await salary.save();
    const updated = await Salary.findById(salary._id).populate('staffId', 'name staffId designation department');
    res.json({ success: true, message: 'Salary record updated successfully', data: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete salary record
// @route   DELETE /api/salaries/:id
// @access  Private (Admin)
exports.deleteSalary = async (req, res, next) => {
  try {
    const salary = await Salary.findByIdAndDelete(req.params.id);
    if (!salary) return res.status(404).json({ success: false, message: 'Salary record not found' });
    res.json({ success: true, message: 'Salary record deleted successfully' });
  } catch (error) {
    next(error);
  }
};
