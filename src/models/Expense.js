const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  category: { 
    type: String, 
    required: true, 
    enum: [
      'Staff Salary',
      'Electricity',
      'Water',
      'Internet',
      'Rent',
      'Maintenance',
      'Stationery',
      'Books',
      'Uniform',
      'Transport',
      'Cleaning',
      'Events',
      'Office Expenses',
      'Other Expenses'
    ],
    default: 'Office Expenses' 
  },
  amount: { type: Number, required: true, min: 0 },
  date: { type: Date, required: true, default: Date.now },
  paymentMethod: { type: String, enum: ['Cash', 'Bank', 'Online / UPI', 'Cheque', 'Other'], default: 'Cash' },
  paidTo: { type: String, default: '', trim: true }, // Vendor or Person name
  voucherNo: { type: String, default: '' },
  description: { type: String, default: '' },
  notes: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Expense', expenseSchema);
