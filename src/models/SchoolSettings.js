const mongoose = require('mongoose');

const schoolSettingsSchema = new mongoose.Schema({
  schoolName: { type: String, default: 'Greenwood International Public School' },
  tagline: { type: String, default: 'Excellence in Education, Character & Innovation' },
  schoolLogo: { type: String, default: '' },
  affiliationNumber: { type: String, default: 'CBSE/AFF/2026/8941' },
  address: { type: String, default: '104 Education Enclave, Knowledge Park, City Center' },
  phone: { type: String, default: '+91 98765 43210' },
  altPhone: { type: String, default: '+91 98765 43211' },
  email: { type: String, default: 'office@greenwoodschool.edu' },
  website: { type: String, default: 'www.greenwoodschool.edu' },
  academicYear: { type: String, default: '2026-2027' },
  currencySymbol: { type: String, default: '₹' },
  dateFormat: { type: String, default: 'DD/MM/YYYY' },
}, { timestamps: true });

module.exports = mongoose.model('SchoolSettings', schoolSettingsSchema);
