const Attendance = require('../models/Attendance');
const Student = require('../models/Student');

// @desc    Get attendance sheet for Class, Division, and Date
// @route   GET /api/attendance/sheet
// @access  Private
exports.getAttendanceSheet = async (req, res, next) => {
  try {
    const { classId, divisionId, date, academicYear = '2026-2027' } = req.query;

    if (!classId || !divisionId || !date) {
      return res.status(400).json({ success: false, message: 'Class, Division, and Date are required' });
    }

    // Get all active students in class and division
    const students = await Student.find({
      classId,
      divisionId,
      status: 'active',
    }).sort({ rollNo: 1 });

    // Check if attendance is already recorded for this date
    const existingAttendance = await Attendance.findOne({
      classId,
      divisionId,
      date,
    }).populate('records.studentId', 'name admissionNo rollNo photo gender');

    if (existingAttendance) {
      // Map existing records with any newly added students
      const recordMap = new Map();
      existingAttendance.records.forEach((r) => {
        if (r.studentId) {
          recordMap.set(r.studentId._id ? r.studentId._id.toString() : r.studentId.toString(), r);
        }
      });

      const records = students.map((s) => {
        const found = recordMap.get(s._id.toString());
        return {
          studentId: s,
          status: found ? found.status : 'Present',
          reason: found ? found.reason : '',
        };
      });

      // Calculate stats
      const present = records.filter((r) => r.status === 'Present').length;
      const absent = records.filter((r) => r.status === 'Absent').length;
      const late = records.filter((r) => r.status === 'Late').length;
      const leave = records.filter((r) => r.status === 'Leave').length;
      const total = records.length;
      const rate = total > 0 ? Math.round(((present + late * 0.5) / total) * 100) : 100;

      return res.json({
        success: true,
        isRecorded: true,
        attendanceId: existingAttendance._id,
        date,
        records,
        stats: { total, present, absent, late, leave, rate },
      });
    }

    // If not recorded yet, return default "Present" template
    const records = students.map((s) => ({
      studentId: s,
      status: 'Present',
      reason: '',
    }));

    res.json({
      success: true,
      isRecorded: false,
      date,
      records,
      stats: {
        total: students.length,
        present: students.length,
        absent: 0,
        late: 0,
        leave: 0,
        rate: 100,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Save or Update Attendance
// @route   POST /api/attendance/save
// @access  Private
exports.saveAttendance = async (req, res, next) => {
  try {
    const { classId, divisionId, date, academicYear = '2026-2027', records } = req.body;

    if (!classId || !divisionId || !date || !records || !Array.isArray(records)) {
      return res.status(400).json({ success: false, message: 'Invalid attendance submission payload' });
    }

    const cleanRecords = records.map((r) => ({
      studentId: typeof r.studentId === 'object' && r.studentId._id ? r.studentId._id : r.studentId,
      status: r.status || 'Present',
      reason: r.reason || '',
    }));

    const attendance = await Attendance.findOneAndUpdate(
      { classId, divisionId, date },
      {
        classId,
        divisionId,
        date,
        academicYear,
        records: cleanRecords,
        markedBy: req.user._id,
      },
      { new: true, upsert: true }
    );

    res.json({
      success: true,
      message: 'Attendance saved successfully',
      data: attendance,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get attendance history by month or date range
// @route   GET /api/attendance/history
// @access  Private
exports.getAttendanceHistory = async (req, res, next) => {
  try {
    const { classId, divisionId, month, year } = req.query;
    const query = {};

    if (classId) query.classId = classId;
    if (divisionId) query.divisionId = divisionId;

    if (month && year) {
      const monthPrefix = `${year}-${String(month).padStart(2, '0')}`;
      query.date = new RegExp(`^${monthPrefix}`);
    }

    const logs = await Attendance.find(query)
      .populate('classId', 'name')
      .populate('divisionId', 'name')
      .sort({ date: -1 });

    const summary = logs.map((log) => {
      const total = log.records.length;
      const present = log.records.filter((r) => r.status === 'Present').length;
      const absent = log.records.filter((r) => r.status === 'Absent').length;
      const late = log.records.filter((r) => r.status === 'Late').length;
      const leave = log.records.filter((r) => r.status === 'Leave').length;
      const rate = total > 0 ? Math.round(((present + late * 0.5) / total) * 100) : 0;

      return {
        _id: log._id,
        date: log.date,
        class: log.classId ? log.classId.name : '-',
        division: log.divisionId ? log.divisionId.name : '-',
        total,
        present,
        absent,
        late,
        leave,
        rate,
      };
    });

    res.json({ success: true, data: summary });
  } catch (error) {
    next(error);
  }
};
