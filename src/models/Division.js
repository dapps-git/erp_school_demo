const mongoose = require('mongoose');

const divisionSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true }, // e.g. 'A', 'B', 'C'
  classId: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
  roomNumber: { type: String, default: '' },
  capacity: { type: Number, default: 40 },
}, { timestamps: true });

divisionSchema.index({ name: 1, classId: 1 }, { unique: true });

module.exports = mongoose.model('Division', divisionSchema);
