const mongoose = require("mongoose");


const AppointmentSchema = new mongoose.Schema({
  childName: { type: String, required: true },
  childDOB: { type: Date, required: true },
  parentName: { type: String, required: true },
  parentPhone: { type: String, required: true },
  scheduledAt: { type: Date, required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
   vaccine: { type: mongoose.Schema.Types.ObjectId, ref: "Vaccine" },
});


const Appointment = mongoose.models.Appointment || mongoose.model("Appointment", AppointmentSchema);
module.exports = Appointment;
