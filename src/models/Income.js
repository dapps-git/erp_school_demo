const mongoose = require('mongoose');

const incomeSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  category: { 
    type: String, 
    required: true, 
    enum: [
      'Admission Fee', 
      'Tuition Fee', 
      'Exam Fee', 
      'Transport Fee', 
      'Uniform Fee', 
      'Books', 
      'Event Fee', 
      'Donation', 
      'Other Income'
    ],
    default: 'Tuition Fee' 
  },
  amount: { type: Number, required: true, min: 0 },
  date: { type: Date, required: true, default: Date.now },
  paymentMethod: { type: String, enum: ['Cash', 'Bank', 'Online / UPI', 'Cheque', 'Other'], default: 'Cash' },
  receivedFrom: { type: String, default: '', trim: true }, // e.g. student name, donor
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
  description: { type: String, default: '' },
  receiptNo: { type: String, default: '' },
  notes: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Income', incomeSchema);
