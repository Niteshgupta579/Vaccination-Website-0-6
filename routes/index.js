const express = require('express');
const router = express.Router();


router.get('/', (req, res) => {
res.render('index');
});


router.get('/dashboard', (req, res) => {
if (!req.user) return res.redirect('/auth/login');
if (req.user.role === 'admin') return res.redirect('/admin');
res.render('dashboard');
});


module.exports = router;