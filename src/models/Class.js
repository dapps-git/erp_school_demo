const mongoose = require('mongoose');

const classSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true }, // e.g. 'LKG', 'UKG', '1st', '2nd', ..., '10th'
  order: { type: Number, required: true, default: 0 },
  description: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Class', classSchema);
