const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const passport = require('passport');
const User = require('../models/User');
// register
router.get('/register', (req, res) => res.render('register'));
router.post('/register', async (req, res) => {
try {
const { name, email, password, password2 } = req.body;
if (!name || !email || !password) {
req.flash('error', 'Please fill all fields');
return res.redirect('/auth/register');
}
if (password !== password2) {
req.flash('error', 'Passwords do not match');
return res.redirect('/auth/register');
}
const existing = await User.findOne({ email: email.toLowerCase() });
if (existing) {
req.flash('error', 'Email already registered');
return res.redirect('/auth/register');
}
const hash = await bcrypt.hash(password, 12);
const user = new User({ name, email: email.toLowerCase(), password: hash });
await user.save();
req.login(user, (err) => {
if (err) throw err;
req.flash('success', 'Welcome!');
res.redirect('/dashboard');
});
} catch (err) {
console.error(err);
req.flash('error', 'Something went wrong');
res.redirect('/auth/register');
}
});


// login
router.get('/login', (req, res) => res.render('login'));
router.post('/login', passport.authenticate('local', {
failureRedirect: '/auth/login',
failureFlash: true,
}), (req, res) => {
res.redirect('/dashboard');
});


// logout
router.get('/logout', (req, res) => {
req.logout(() => {
req.flash('success', 'Logged out');
res.redirect('/');
});
});


module.exports = router;