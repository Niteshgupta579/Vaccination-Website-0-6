const express = require('express');
const router = express.Router();
const VaccineHistory = require('../models/VaccineHistory'); 


// Middleware
function isLoggedIn(req, res, next) {
  if (req.isAuthenticated()) return next();
  req.flash('error', 'Please login first');
  res.redirect('/auth/login');
}

// GET /vaccine-history
router.get('/', isLoggedIn, async (req, res) => {
  try {
    const history = await VaccineHistory.find({ parent: req.user._id }).sort('-date');
    res.render('vaccine_history', { history, title: 'Vaccine History' });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Could not fetch vaccine history');
    res.redirect('/');
  }
});

module.exports = router;
