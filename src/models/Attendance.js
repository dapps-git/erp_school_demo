const mongoose = require('mongoose');

const attendanceRecordSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  status: { type: String, enum: ['Present', 'Absent', 'Late', 'Leave'], default: 'Present' },
  reason: { type: String, default: '' }
}, { _id: false });

const attendanceSchema = new mongoose.Schema({
  date: { type: String, required: true }, // Format: YYYY-MM-DD
  academicYear: { type: String, required: true, default: '2026-2027' },
  classId: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
  divisionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Division', required: true },
  records: [attendanceRecordSchema],
  markedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

attendanceSchema.index({ date: 1, classId: 1, divisionId: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', attendanceSchema);
