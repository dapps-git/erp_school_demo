const Student = require('../models/Student');
const Staff = require('../models/Staff');
const Class = require('../models/Class');
const Division = require('../models/Division');
const Attendance = require('../models/Attendance');
const Income = require('../models/Income');
const Expense = require('../models/Expense');
const Salary = require('../models/Salary');

// @desc    Get aggregated Reports
// @route   GET /api/reports/:type
// @access  Private
exports.getReport = async (req, res, next) => {
  try {
    const { type } = req.params;
    const { academicYear = '2026-2027', month, classId, divisionId, startDate, endDate } = req.query;

    if (type === 'students') {
      const classes = await Class.find().sort({ order: 1 });
      const divisions = await Division.find();
      const students = await Student.find({ academicYear })
        .populate('classId', 'name')
        .populate('divisionId', 'name');

      const classSummary = classes.map((c) => {
        const classStudents = students.filter((s) => s.classId && s.classId._id.toString() === c._id.toString());
        const male = classStudents.filter((s) => s.gender === 'Male').length;
        const female = classStudents.filter((s) => s.gender === 'Female').length;
        const active = classStudents.filter((s) => s.status === 'active').length;
        const inactive = classStudents.filter((s) => s.status !== 'active').length;

        return {
          classId: c._id,
          className: c.name,
          total: classStudents.length,
          male,
          female,
          active,
          inactive,
        };
      });

      return res.json({
        success: true,
        data: {
          totalStudents: students.length,
          activeStudents: students.filter((s) => s.status === 'active').length,
          classSummary,
          studentsList: students,
        },
      });
    }

    if (type === 'attendance') {
      const query = {};
      if (classId) query.classId = classId;
      if (divisionId) query.divisionId = divisionId;
      if (month) query.date = new RegExp(`^${month}`);

      const logs = await Attendance.find(query)
        .populate('classId', 'name')
        .populate('divisionId', 'name')
        .sort({ date: -1 });

      const mapped = logs.map((log) => {
        const total = log.records.length;
        const present = log.records.filter((r) => r.status === 'Present').length;
        const absent = log.records.filter((r) => r.status === 'Absent').length;
        const late = log.records.filter((r) => r.status === 'Late').length;
        const leave = log.records.filter((r) => r.status === 'Leave').length;
        const rate = total > 0 ? Math.round(((present + late * 0.5) / total) * 100) : 0;

        return {
          date: log.date,
          className: log.classId ? log.classId.name : '-',
          divisionName: log.divisionId ? log.divisionId.name : '-',
          total,
          present,
          absent,
          late,
          leave,
          rate,
        };
      });

      return res.json({ success: true, data: mapped });
    }

    if (type === 'staff') {
      const staffList = await Staff.find();
      const departmentSummary = {};
      const designationSummary = {};

      staffList.forEach((s) => {
        departmentSummary[s.department] = (departmentSummary[s.department] || 0) + 1;
        designationSummary[s.designation] = (designationSummary[s.designation] || 0) + 1;
      });

      return res.json({
        success: true,
        data: {
          totalStaff: staffList.length,
          activeStaff: staffList.filter((s) => s.employmentStatus === 'active').length,
          departmentSummary,
          designationSummary,
          staffList,
        },
      });
    }

    if (type === 'salary') {
      const query = {};
      if (month) query.salaryMonth = month;

      const salaries = await Salary.find(query)
        .populate('staffId', 'name staffId designation department basicSalary')
        .sort({ salaryMonth: -1 });

      const totalPaid = salaries.filter((s) => s.paymentStatus === 'Paid').reduce((sum, s) => sum + s.netSalary, 0);
      const totalPending = salaries.filter((s) => s.paymentStatus === 'Pending').reduce((sum, s) => sum + s.netSalary, 0);

      return res.json({
        success: true,
        data: {
          totalRecords: salaries.length,
          totalPaid,
          totalPending,
          salaries,
        },
      });
    }

    if (type === 'finance') {
      const dateQuery = {};
      if (startDate || endDate) {
        dateQuery.date = {};
        if (startDate) dateQuery.date.$gte = new Date(startDate);
        if (endDate) dateQuery.date.$lte = new Date(endDate + 'T23:59:59.999Z');
      }

      const incomes = await Income.find(dateQuery).sort({ date: -1 });
      const expenses = await Expense.find(dateQuery).sort({ date: -1 });

      const totalIncome = incomes.reduce((sum, i) => sum + i.amount, 0);
      const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);
      const netProfit = totalIncome - totalExpense;

      return res.json({
        success: true,
        data: {
          totalIncome,
          totalExpense,
          netProfit,
          incomes,
          expenses,
        },
      });
    }

    res.status(400).json({ success: false, message: 'Invalid report type requested' });
  } catch (error) {
    next(error);
  }
};
