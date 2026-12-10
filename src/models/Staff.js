const mongoose = require('mongoose');

const staffSchema = new mongoose.Schema({
  staffId: { type: String, required: true, unique: true, trim: true },
  name: { type: String, required: true, trim: true },
  photo: { type: String, default: '' },
  gender: { type: String, enum: ['Male', 'Female', 'Other'], default: 'Female' },
  dob: { type: Date },
  phone: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  address: { type: String, default: '' },
  joiningDate: { type: Date, default: Date.now },
  designation: { type: String, required: true, trim: true }, // e.g. 'Mathematics Teacher', 'Principal', 'Accountant'
  department: { type: String, default: 'Teaching' }, // 'Teaching', 'Administration', 'Finance', 'Support'
  qualification: { type: String, default: '' },
  employmentStatus: { type: String, enum: ['active', 'inactive'], default: 'active' },
  basicSalary: { type: Number, required: true, default: 0 },
  notes: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Staff', staffSchema);
