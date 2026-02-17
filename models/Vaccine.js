const mongoose = require("mongoose");

const VaccineSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  age: { type: String }, // optional, like "0-6 months"
});

const Vaccine = mongoose.models.Vaccine || mongoose.model("Vaccine", VaccineSchema);
module.exports = Vaccine;
