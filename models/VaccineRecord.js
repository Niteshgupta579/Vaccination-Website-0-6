const mongoose = require('mongoose');

const vaccineRecordSchema = new mongoose.Schema({
  childName: { type: String, required: true },
  childDOB: { type: Date, required: true },
  vaccineName: { type: String, required: true },
  date: { type: Date, required: true },
  parent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  notes: { type: String },
});

module.exports = mongoose.model('VaccineRecord', vaccineRecordSchema);
