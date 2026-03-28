const express = require('express');
const router = express.Router();
const { signup, login, getProtected } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

// Public routes
router.post('/signup', signup);
router.post('/login', login);

// Protected route
router.get('/protected', protect, getProtected);

module.exports = router;
