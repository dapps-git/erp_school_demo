const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  // Basic Details
  admissionNo: { type: String, required: true, unique: true, trim: true },
  name: { type: String, required: true, trim: true },
  photo: { type: String, default: '' },
  gender: { type: String, enum: ['Male', 'Female', 'Other'], default: 'Male' },
  dob: { type: Date, required: true },
  placeOfBirth: { type: String, default: '' },
  nationality: { type: String, default: 'Indian' },
  dobProof: { type: String, default: '' },
  aadharNumber: { type: String, default: '' },
  religion: { type: String, default: '' },
  caste: { type: String, default: '' },
  category: { type: String, default: '' },
  identificationMarks: { type: String, default: '' },
  bloodGroup: { type: String, default: 'A+' },
  admissionDate: { type: Date, default: Date.now },

  // Academic Details
  academicYear: { type: String, required: true, default: '2026-2027' },
  classId: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
  divisionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Division', required: true },
  rollNo: { type: String, required: true, trim: true },
  previousSchool: { type: String, default: '' },
  lastSchoolPlace: { type: String, default: '' },
  lastClassAttended: { type: String, default: '' },
  lastYearOfStudy: { type: String, default: '' },
  tcNumberAndDate: { type: String, default: '' },
  course: { type: String, default: 'General' },

  // Parent Details
  fatherName: { type: String, default: '' },
  fatherOccupation: { type: String, default: '' },
  fatherMobile: { type: String, default: '' },
  motherName: { type: String, default: '' },
  motherOccupation: { type: String, default: '' },
  motherEmail: { type: String, default: '', lowercase: true, trim: true },
  motherMobile: { type: String, default: '' },
  guardianName: { type: String, default: '' },
  parentPhone: { type: String, required: true, trim: true },
  altPhone: { type: String, default: '' },
  email: { type: String, default: '', lowercase: true, trim: true },

  // Contact / Address Details
  address: { type: String, default: '' },
  permanentAddress: {
    houseName: { type: String, default: '' },
    place: { type: String, default: '' },
    post: { type: String, default: '' },
    pin: { type: String, default: '' },
    country: { type: String, default: 'India' },
    state: { type: String, default: '' },
    district: { type: String, default: '' },
    revenueDistrict: { type: String, default: '' },
    localGovtBody: { type: String, default: '' },
    districtPanchayat: { type: String, default: '' },
    officePhone: { type: String, default: '' },
  },
  sameAsPermanentAddress: { type: Boolean, default: true },
  communicationAddress: {
    houseName: { type: String, default: '' },
    place: { type: String, default: '' },
    post: { type: String, default: '' },
    pin: { type: String, default: '' },
    country: { type: String, default: 'India' },
    state: { type: String, default: '' },
    district: { type: String, default: '' },
    officePhone: { type: String, default: '' },
  },

  // Choose Fees
  selectedFees: [
    {
      name: { type: String, required: true },
      amount: { type: Number, required: true, default: 0 },
      selected: { type: Boolean, default: true },
    },
  ],

  // Additional Details
  status: { type: String, enum: ['active', 'inactive', 'left'], default: 'active' },
  notes: { type: String, default: '' }
}, { timestamps: true });

studentSchema.index({ classId: 1, divisionId: 1, rollNo: 1, academicYear: 1 });

module.exports = mongoose.model('Student', studentSchema);
