const mongoose = require('mongoose');

const vaccineHistorySchema = new mongoose.Schema({
  parent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  childName: { type: String, required: true },
  vaccineName: { type: String, required: true },
  date: { type: Date, required: true },
  notes: { type: String },
});

module.exports = mongoose.model('VaccineHistory', vaccineHistorySchema);
