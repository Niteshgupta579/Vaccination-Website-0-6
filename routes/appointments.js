const express = require("express");
const router = express.Router();
const Appointment = require("../models/Appointment");
const Vaccine = require("../models/Vaccine"); // ✅ Vaccine model

// Middleware to check login
function isLoggedIn(req, res, next) {
  if (req.isAuthenticated()) return next();
  req.flash("error", "Please log in first.");
  res.redirect("/login");
}

// GET all appointments
router.get("/", isLoggedIn, async (req, res) => {
  try {
    //  Populate vaccine field
    const appointments = await Appointment.find({ user: req.user._id }).populate("vaccine");
    res.render("appointments/index", { appointments });
  } catch (err) {
    console.error(err);
    req.flash("error", "Error fetching appointments.");
    res.redirect("/");
  }
});

// GET new appointment form
router.get("/new", isLoggedIn, async (req, res) => {
  try {
    const vaccines = await Vaccine.find(); // fetch all vaccines
    res.render("appointments/new", { vaccines });
  } catch (err) {
    console.error(err);
    req.flash("error", "Error loading form.");
    res.redirect("/appointments");
  }
});

// POST create new appointment
router.post("/", isLoggedIn, async (req, res) => {
  try {
    console.log("Form data:", req.body);

    const dateValue = new Date(req.body.scheduledAt);
    if (isNaN(dateValue.getTime())) {
      req.flash("error", "Invalid date selected.");
      return res.redirect("/appointments/new");
    }

    const appointment = new Appointment({
      childName: req.body.childName,
      childDOB: req.body.childDOB,
      parentName: req.body.parentName,
      parentPhone: req.body.parentPhone,
      scheduledAt: dateValue,
      vaccine: req.body.vaccine, // ✅ Save selected vaccine
      user: req.user._id,
    });

    await appointment.save();
      // Also add an entry to VaccineHistory for the user so it appears in their history
      const VaccineHistory = require("../models/VaccineHistory");
      try {
        // Try to resolve vaccine name from the selected vaccine id
        let vaccineName = 'Unknown';
        if (req.body.vaccine) {
          try {
            const vaccineDoc = await Vaccine.findById(req.body.vaccine);
            if (vaccineDoc && vaccineDoc.name) vaccineName = vaccineDoc.name;
          } catch (vErr) {
            console.error('Could not resolve vaccine name:', vErr);
          }
        }

        await VaccineHistory.create({
          parent: req.user._id,
          childName: req.body.childName,
          vaccineName,
          date: dateValue,
          notes: `Booked via appointment ${appointment._id}`,
        });
      } catch (histErr) {
        console.error('Failed to write VaccineHistory:', histErr);
        // don't block the flow; the appointment is considered saved
      }
    req.flash("success", "Appointment booked successfully!");
    res.redirect("/appointments");
  } catch (err) {
    console.error(err);
    req.flash("error", "Error booking appointment.");
    res.redirect("/appointments/new");
  }
});

// GET single appointment
router.get("/:id", isLoggedIn, async (req, res) => {
  try {
    const ap = await Appointment.findById(req.params.id).populate("vaccine");
    if (!ap) {
      req.flash("error", "Appointment not found");
      return res.redirect("/appointments");
    }
    res.render("appointments/show", { ap });
  } catch (err) {
    console.error(err);
    req.flash("error", "Error fetching appointment.");
    res.redirect("/appointments");
  }
});

// DELETE appointment
router.delete("/:id", isLoggedIn, async (req, res) => {
  try {
    await Appointment.findByIdAndDelete(req.params.id);
    req.flash("success", "Appointment deleted successfully!");
    res.redirect("/appointments");
  } catch (err) {
    console.error(err);
    req.flash("error", "Error deleting appointment.");
    res.redirect("/appointments");
  }
});

module.exports = router;
