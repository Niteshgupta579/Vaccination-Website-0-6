const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Appointment = require("../models/Appointment");
const Vaccine = require("../models/VaccineRecord");
const bcrypt = require('bcryptjs');

// Middleware to ensure admin
function isAdmin(req, res, next) {
  if (req.session.user && req.session.user.role === "admin") return next();
  res.redirect("/admin/login");
}

// Admin Dashboard
router.get("/dashboard", isAdmin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: "user" });
    const totalAppointments = await Appointment.countDocuments();
    const totalVaccines = await Vaccine.countDocuments();

    // Appointments per month
    const appointmentsByMonth = await Appointment.aggregate([
      { $group: { _id: { $month: "$date" }, count: { $sum: 1 } } },
      { $sort: { "_id": 1 } }
    ]);

    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const chartLabels = JSON.stringify(appointmentsByMonth.map(a => months[a._id - 1]));
    const chartData = JSON.stringify(appointmentsByMonth.map(a => a.count));

    // Fetch recent appointments to show in admin dashboard (most recent 20)
    const recentAppointments = await Appointment.find({}).sort({ scheduledAt: -1 }).limit(20).populate('user').populate('vaccine');

    res.render("admin_dashboard", {
      adminName: req.session.user.name,
      totalUsers,
      totalAppointments,
      totalVaccines,
      chartLabels,
      chartData,
      recentAppointments
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error loading dashboard");
  }
});

// Admin Login - show form
router.get('/login', (req, res) => {
  res.render('admin_login', { title: 'Admin Login' });
});

// Admin Login - handle submit
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const admin = await User.findOne({ email: email.toLowerCase(), role: 'admin' });
    if (!admin) {
      req.flash('error', 'Invalid credentials');
      return res.redirect('/admin/login');
    }

    const match = await bcrypt.compare(password, admin.password);
    if (!match) {
      req.flash('error', 'Invalid credentials');
      return res.redirect('/admin/login');
    }

    // Save minimal user info in session
    req.session.user = { id: admin._id, name: admin.name, role: 'admin' };
    req.flash('success', 'Logged in as admin');
    res.redirect('/admin/dashboard');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Server error');
    res.redirect('/admin/login');
  }
});

// Vaccine History (total & remaining doses)
router.get("/vaccine-history", isAdmin, async (req, res) => {
  try {
    const vaccines = await Vaccine.find();
    res.render("vaccine_history", { vaccines, adminName: req.session.user.name, title: "Vaccine History" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error loading vaccine history");
  }
});

module.exports = router;
