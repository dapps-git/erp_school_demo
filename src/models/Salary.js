const mongoose = require('mongoose');

const salarySchema = new mongoose.Schema({
  staffId: { type: mongoose.Schema.Types.ObjectId, ref: 'Staff', required: true },
  salaryMonth: { type: String, required: true }, // Format: YYYY-MM
  basicSalary: { type: Number, required: true, default: 0 },
  bonus: { type: Number, default: 0 },
  deduction: { type: Number, default: 0 },
  otherAmount: { type: Number, default: 0 },
  netSalary: { type: Number, required: true, default: 0 },
  paymentDate: { type: Date, default: Date.now },
  paymentMethod: { type: String, enum: ['Cash', 'Bank', 'Other'], default: 'Bank' },
  paymentStatus: { type: String, enum: ['Paid', 'Pending'], default: 'Paid' },
  transactionRef: { type: String, default: '' },
  notes: { type: String, default: '' }
}, { timestamps: true });

salarySchema.index({ staffId: 1, salaryMonth: 1 });

module.exports = mongoose.model('Salary', salarySchema);
